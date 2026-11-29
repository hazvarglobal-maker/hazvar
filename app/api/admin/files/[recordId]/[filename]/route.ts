import { NextRequest, NextResponse } from 'next/server';
import { retrieveFile } from '@/lib/githubDb';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ recordId: string; filename: string }> },
) {
  const { recordId, filename } = await params;

  // Sanitize to prevent path traversal
  const safeRecordId = recordId.replace(/[^a-zA-Z0-9-]/g, '');
  const safeFilename = filename.replace(/[^a-zA-Z0-9._-]/g, '_');

  const storedPath = `data/uploads/${safeRecordId}/${safeFilename}`;
  const buffer = await retrieveFile(storedPath);

  if (!buffer) {
    return NextResponse.json({ error: 'File not found' }, { status: 404 });
  }

  // Determine content type
  const ext = safeFilename.split('.').pop()?.toLowerCase();
  const contentTypeMap: Record<string, string> = {
    pdf: 'application/pdf',
    doc: 'application/msword',
    docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    png: 'image/png',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
  };
  const contentType = contentTypeMap[ext ?? ''] ?? 'application/octet-stream';

  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      'Content-Type': contentType,
      'Content-Disposition': `attachment; filename="${safeFilename}"`,
      'Cache-Control': 'private, max-age=3600',
    },
  });
}
