import { NextResponse } from 'next/server';
import { readJson } from '@/lib/githubDb';
import JSZip from 'jszip';

export async function GET() {
  try {
    const [workers, leads, projects, activity] = await Promise.all([
      readJson('workers.json'),
      readJson('leads.json'),
      readJson('projects.json'),
      readJson('activity-log.json'),
    ]);

    const zip = new JSZip();
    zip.file('workers.json', JSON.stringify(workers, null, 2));
    zip.file('leads.json', JSON.stringify(leads, null, 2));
    zip.file('projects.json', JSON.stringify(projects, null, 2));
    zip.file('activity-log.json', JSON.stringify(activity, null, 2));

    const buffer = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });

    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        'Content-Type': 'application/zip',
        'Content-Disposition': `attachment; filename="hazvar-backup-${new Date().toISOString().split('T')[0]}.zip"`,
      },
    });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
