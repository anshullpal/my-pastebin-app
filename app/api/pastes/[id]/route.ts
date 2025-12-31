import { redis } from "@/lib/redis";
import { Paste } from "@/types/paste";

function getNow(req: Request): number {
  if (process.env.TEST_MODE === "1") {
    const t = req.headers.get("x-test-now-ms");
    if (t) return Number(t);
  }
  return Date.now();
}

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
): Promise<Response> {
  const { id } = await params;

  const key = `paste:${id}`;
  const paste = (await redis.hgetall(key)) as Paste | null;

  if (!paste?.content) {
    return Response.json({}, { status: 404 });
  }

  const now = getNow(req);

  if (paste.expires_at && now > Number(paste.expires_at)) {
    return Response.json({}, { status: 404 });
  }

  const views = await redis.hincrby(key, "views", 1);

  if (paste.max_views && views > Number(paste.max_views)) {
    return Response.json({}, { status: 404 });
  }

  return Response.json({
    content: paste.content,
    remaining_views: paste.max_views
      ? Number(paste.max_views) - views
      : null,
    expires_at: paste.expires_at
      ? new Date(Number(paste.expires_at)).toISOString()
      : null,
  });
}
