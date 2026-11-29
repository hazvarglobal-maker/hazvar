/**
 * fileUpload.ts — Server-side file validation and processing
 * Validates MIME type, size, and stores via githubDb.storeFile
 */

export const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/png',
  'image/jpeg',
]);

export const ALLOWED_EXTENSIONS = new Set(['.pdf', '.doc', '.docx', '.png', '.jpg', '.jpeg']);
export const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2 MB

export interface FileValidationResult {
  valid: boolean;
  error?: string;
}

export function validateFile(file: File): FileValidationResult {
  if (file.size > MAX_FILE_SIZE) {
    return { valid: false, error: `File too large (max 2 MB, got ${(file.size / 1024 / 1024).toFixed(2)} MB)` };
  }

  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    return { valid: false, error: `Invalid file type: ${file.type}. Allowed: PDF, DOC, DOCX, PNG, JPG` };
  }

  const ext = '.' + file.name.split('.').pop()?.toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    return { valid: false, error: `Invalid file extension: ${ext}` };
  }

  return { valid: true };
}

export async function processUploadedFile(
  file: File,
  recordId: string,
  fieldName: string,
): Promise<{ path: string; error?: string }> {
  const validation = validateFile(file);
  if (!validation.valid) {
    return { path: '', error: validation.error };
  }

  const { storeFile } = await import('./githubDb');
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const ext = '.' + file.name.split('.').pop()?.toLowerCase();
  const filename = `${fieldName}${ext}`;

  try {
    const storedPath = await storeFile(recordId, filename, buffer, `data: upload ${fieldName} for ${recordId}`);
    return { path: storedPath };
  } catch (err) {
    return { path: '', error: `Upload failed: ${String(err)}` };
  }
}
