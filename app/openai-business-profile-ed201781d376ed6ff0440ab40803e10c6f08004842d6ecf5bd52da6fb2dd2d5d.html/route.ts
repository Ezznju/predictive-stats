export const runtime = 'edge';

const VERIFICATION_HTML =
  '<!doctype html>\n<html><head><meta charset="utf-8"><title>Business profile verification</title></head><body>openai-business-profile-html-file-v1:ed201781d376ed6ff0440ab40803e10c6f08004842d6ecf5bd52da6fb2dd2d5d:j-aZ7nt4hbD9dLQ816m_DGyUBteY4BDX1OruQaDAwuQ</body></html>\n';

export async function GET() {
  return new Response(VERIFICATION_HTML, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store, no-transform',
    },
  });
}
