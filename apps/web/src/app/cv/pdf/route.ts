import { connection } from 'next/server';
import { renderCvPdf } from '@/components/CvDocument';
import { getCv } from '@/lib/cv';

/** The CV as a PDF download, drawn on each request from the current content. */
export async function GET() {
  await connection();
  const pdf = await renderCvPdf(await getCv());
  return new Response(new Uint8Array(pdf), {
    headers: {
      'content-type': 'application/pdf',
      'content-disposition': 'attachment; filename="Md-Iquebal-Hossain-CV.pdf"',
      'cache-control': 'no-store',
    },
  });
}
