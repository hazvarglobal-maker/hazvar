/**
 * githubDb.ts — HAZVAR Projects Data Layer
 *
 * All data lives in JSON files committed to a private GitHub repository.
 * This module provides a typed interface for reading and writing those files.
 *
 * Key design decisions:
 * - SHA-based conflict detection: GitHub requires the current file SHA on
 *   every write. If two requests race, the second gets a 409/422. We handle
 *   this with an exponential backoff retry (up to 5 attempts).
 * - Local fallback: If GITHUB_TOKEN is not set (local dev), we read/write
 *   the actual /data files on disk instead.
 * - Every record gets id (uuid), createdAt, updatedAt.
 * - Soft delete: deletedAt timestamp instead of physical removal.
 *
 * To swap this out for a real database, implement the same exported
 * functions using your DB client and no other changes are needed.
 */

import { v4 as uuidv4 } from 'uuid';
import crypto from 'crypto';
import path from 'path';
import fs from 'fs/promises';

// ============================================================
// Config
// ============================================================

const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const GITHUB_OWNER = process.env.GITHUB_OWNER;
const GITHUB_REPO = process.env.GITHUB_REPO;
const GITHUB_BRANCH = process.env.GITHUB_BRANCH ?? 'main';
const USE_LOCAL = !GITHUB_TOKEN; // Fall back to local FS in dev

const DATA_DIR = path.join(process.cwd(), 'data');
const MAX_RETRIES = 5;

// ============================================================
// Types
// ============================================================

export interface BaseRecord {
  id: string;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
  [key: string]: any;
}

interface GithubFileResponse {
  content: string;
  sha: string;
  encoding: string;
}

// ============================================================
// Helpers
// ============================================================

export function generateId(): string {
  return uuidv4();
}

export function generateEditToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function now(): string {
  return new Date().toISOString();
}

function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

// ============================================================
// Local FS operations (dev fallback)
// ============================================================

async function localRead<T>(filePath: string): Promise<T> {
  const absPath = path.join(DATA_DIR, filePath);
  try {
    const raw = await fs.readFile(absPath, 'utf-8');
    return JSON.parse(raw) as T;
  } catch {
    return [] as unknown as T;
  }
}

async function localWrite<T>(filePath: string, data: T): Promise<void> {
  const absPath = path.join(DATA_DIR, filePath);
  await fs.mkdir(path.dirname(absPath), { recursive: true });
  await fs.writeFile(absPath, JSON.stringify(data, null, 2), 'utf-8');
}

async function localReadFile(filePath: string): Promise<string | null> {
  const absPath = path.join(DATA_DIR, filePath);
  try {
    return await fs.readFile(absPath, 'base64');
  } catch {
    return null;
  }
}

async function localWriteFile(filePath: string, content: Buffer): Promise<void> {
  const absPath = path.join(DATA_DIR, filePath);
  await fs.mkdir(path.dirname(absPath), { recursive: true });
  await fs.writeFile(absPath, content);
}

// ============================================================
// GitHub API operations
// ============================================================

function ghHeaders(): Record<string, string> {
  return {
    Authorization: `Bearer ${GITHUB_TOKEN}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'Content-Type': 'application/json',
  };
}

function ghUrl(filePath: string): string {
  return `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/${filePath}`;
}

async function ghGetFile(filePath: string): Promise<{ data: GithubFileResponse; sha: string }> {
  const res = await fetch(`${ghUrl(filePath)}?ref=${GITHUB_BRANCH}`, {
    headers: ghHeaders(),
    cache: 'no-store',
  });
  if (!res.ok) {
    if (res.status === 404) throw new Error(`FILE_NOT_FOUND:${filePath}`);
    throw new Error(`GitHub GET failed: ${res.status} ${await res.text()}`);
  }
  const data = (await res.json()) as GithubFileResponse;
  return { data, sha: data.sha };
}

async function ghPutFile(
  filePath: string,
  content: string, // base64
  message: string,
  sha: string,
): Promise<void> {
  const res = await fetch(ghUrl(filePath), {
    method: 'PUT',
    headers: ghHeaders(),
    body: JSON.stringify({
      message,
      content,
      sha,
      branch: GITHUB_BRANCH,
    }),
  });
  if (!res.ok) {
    const body = await res.text();
    if (res.status === 409 || res.status === 422) {
      throw new Error(`SHA_CONFLICT:${body}`);
    }
    throw new Error(`GitHub PUT failed: ${res.status} ${body}`);
  }
}

async function ghCreateFile(
  filePath: string,
  content: string, // base64
  message: string,
): Promise<void> {
  const res = await fetch(ghUrl(filePath), {
    method: 'PUT',
    headers: ghHeaders(),
    body: JSON.stringify({
      message,
      content,
      branch: GITHUB_BRANCH,
    }),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`GitHub CREATE failed: ${res.status} ${body}`);
  }
}

// ============================================================
// Public API — JSON record operations
// ============================================================

/**
 * Read a JSON file. Returns the parsed data.
 * Falls back to local FS if GITHUB_TOKEN is not set.
 */
export async function readJson<T>(filePath: string): Promise<T> {
  if (USE_LOCAL) return localRead<T>(filePath);

  try {
    const { data } = await ghGetFile(filePath);
    const decoded = Buffer.from(data.content, 'base64').toString('utf-8');
    return JSON.parse(decoded) as T;
  } catch (err) {
    if (String(err).includes('FILE_NOT_FOUND')) return [] as unknown as T;
    throw err;
  }
}

/**
 * Write a JSON file (full overwrite). Retries on SHA conflict.
 */
export async function writeJson<T>(
  filePath: string,
  data: T,
  message: string = 'chore(data): update',
): Promise<void> {
  if (USE_LOCAL) return localWrite(filePath, data);

  const content = Buffer.from(JSON.stringify(data, null, 2)).toString('base64');

  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    try {
      let sha: string;
      try {
        const file = await ghGetFile(filePath);
        sha = file.sha;
      } catch {
        // File doesn't exist yet — create it
        await ghCreateFile(filePath, content, message);
        return;
      }
      await ghPutFile(filePath, content, message, sha);
      return;
    } catch (err) {
      if (String(err).includes('SHA_CONFLICT') && attempt < MAX_RETRIES - 1) {
        await sleep(100 * Math.pow(2, attempt)); // exponential backoff
        continue;
      }
      throw err;
    }
  }
}

/**
 * Append a record to a JSON array file. Thread-safe with conflict retry.
 */
export async function appendRecord<T extends Record<string, any> = BaseRecord>(
  filePath: string,
  record: Omit<T, 'id' | 'createdAt' | 'updatedAt'> & Partial<Pick<T, 'id' | 'createdAt' | 'updatedAt'>> | Record<string, any>,
  message?: string,
): Promise<T> {
  const full: T = {
    id: generateId(),
    createdAt: now(),
    updatedAt: now(),
    ...record,
  } as unknown as T;

  if (USE_LOCAL) {
    const arr = await localRead<T[]>(filePath);
    arr.push(full);
    await localWrite(filePath, arr);
    return full;
  }

  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    try {
      let sha: string;
      let arr: T[];

      try {
        const file = await ghGetFile(filePath);
        sha = file.sha;
        arr = JSON.parse(Buffer.from(file.data.content, 'base64').toString('utf-8')) as T[];
      } catch {
        sha = '';
        arr = [];
      }

      arr.push(full);
      const content = Buffer.from(JSON.stringify(arr, null, 2)).toString('base64');

      if (sha) {
        await ghPutFile(filePath, content, message ?? `data: add record ${full.id}`, sha);
      } else {
        await ghCreateFile(filePath, content, message ?? `data: create ${filePath}`);
      }
      return full;
    } catch (err) {
      if (String(err).includes('SHA_CONFLICT') && attempt < MAX_RETRIES - 1) {
        await sleep(150 * Math.pow(2, attempt));
        continue;
      }
      throw err;
    }
  }
  throw new Error('appendRecord: max retries exceeded');
}

/**
 * Update a record by ID. Applies a partial patch. Thread-safe.
 */
export async function updateRecord<T extends BaseRecord>(
  filePath: string,
  id: string,
  patch: Partial<T>,
  message?: string,
): Promise<T | null> {
  if (USE_LOCAL) {
    const arr = await localRead<T[]>(filePath);
    const idx = arr.findIndex((r) => r.id === id);
    if (idx === -1) return null;
    arr[idx] = { ...arr[idx], ...patch, id, updatedAt: now() };
    await localWrite(filePath, arr);
    return arr[idx];
  }

  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    try {
      const file = await ghGetFile(filePath);
      const arr = JSON.parse(Buffer.from(file.data.content, 'base64').toString('utf-8')) as T[];
      const idx = arr.findIndex((r) => r.id === id);
      if (idx === -1) return null;
      arr[idx] = { ...arr[idx], ...patch, id, updatedAt: now() };
      const content = Buffer.from(JSON.stringify(arr, null, 2)).toString('base64');
      await ghPutFile(filePath, content, message ?? `data: update ${id}`, file.sha);
      return arr[idx];
    } catch (err) {
      if (String(err).includes('SHA_CONFLICT') && attempt < MAX_RETRIES - 1) {
        await sleep(150 * Math.pow(2, attempt));
        continue;
      }
      throw err;
    }
  }
  throw new Error('updateRecord: max retries exceeded');
}

/**
 * Soft-delete a record by ID (sets deletedAt). Thread-safe.
 */
export async function deleteRecord<T extends BaseRecord>(
  filePath: string,
  id: string,
  message?: string,
): Promise<boolean> {
  const result = await updateRecord<T>(filePath, id, {
    deletedAt: now(),
  } as Partial<T>, message ?? `data: delete ${id}`);
  return result !== null;
}

/**
 * Find a record by ID (excludes soft-deleted).
 */
export async function findRecord<T extends BaseRecord>(
  filePath: string,
  id: string,
): Promise<T | null> {
  const arr = await readJson<T[]>(filePath);
  return arr.find((r) => r.id === id && !r.deletedAt) ?? null;
}

/**
 * Find all records (excludes soft-deleted).
 */
export async function findAll<T extends BaseRecord>(filePath: string): Promise<T[]> {
  const arr = await readJson<T[]>(filePath);
  return arr.filter((r) => !r.deletedAt);
}

// ============================================================
// File upload operations
// ============================================================

/**
 * Store a binary file at /data/uploads/<recordId>/<filename> via GitHub API.
 * Returns the stored path.
 */
export async function storeFile(
  recordId: string,
  filename: string,
  buffer: Buffer,
  message?: string,
): Promise<string> {
  const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, '_');
  const filePath = `data/uploads/${recordId}/${safeName}`;

  if (USE_LOCAL) {
    await localWriteFile(filePath.replace('data/', ''), buffer);
    return filePath;
  }

  const content = buffer.toString('base64');

  // Check if file exists (need SHA for update)
  try {
    const existing = await ghGetFile(filePath);
    await ghPutFile(filePath, content, message ?? `data: upload ${safeName}`, existing.sha);
  } catch {
    await ghCreateFile(filePath, content, message ?? `data: upload ${safeName}`);
  }

  return filePath;
}

/**
 * Retrieve a file's binary content by its stored path.
 */
export async function retrieveFile(storedPath: string): Promise<Buffer | null> {
  if (USE_LOCAL) {
    const content = await localReadFile(storedPath.replace('data/', ''));
    return content ? Buffer.from(content, 'base64') : null;
  }

  try {
    const { data } = await ghGetFile(storedPath);
    return Buffer.from(data.content, 'base64');
  } catch {
    return null;
  }
}
