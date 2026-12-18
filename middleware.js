// Vercel Routing Middleware: visitors whose IP is in Pakistan get a fully blank
// page, so the contact button's markup never even reaches them.
const BLANK = '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title></title></head><body style="margin:0;background:#fff"></body></html>';

export default function middleware(request) {
  if (request.headers.get("x-vercel-ip-country") === "PK") {
    return new Response(BLANK, {
      headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
    });
  }
}
