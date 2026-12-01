import { getAdSenseClient } from "@/config/adsense";

export const dynamic = "force-dynamic";

export function GET() {
  const client = getAdSenseClient();

  if (!client) return new Response(null, { status: 404 });

  const publisher = client.slice(3);

  return new Response(`google.com, ${publisher}, DIRECT, f08c47fec0942fa0\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
