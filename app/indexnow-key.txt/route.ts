export function GET() {
  const key = process.env.INDEXNOW_KEY?.trim();

  if (!key) {
    return new Response(
      "INDEXNOW_KEY is not configured in environment variables.",
      {
        status: 404,
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "X-Robots-Tag": "noindex",
        },
      }
    );
  }

  return new Response(key, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
      "X-Robots-Tag": "noindex",
    },
  });
}
