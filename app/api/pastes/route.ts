import { redis } from "@/lib/redis";
import { nanoid } from "nanoid";

interface CreatePasteBody {
  content: string;
  ttl_seconds?: number;
  max_views?: number;
}

export async function POST(req: Request): Promise<Response> {
  const body: CreatePasteBody = await req.json();

  const { content, ttl_seconds, max_views } = body;

  if (!content || typeof content !== "string") {
    return Response.json({ error: "Invalid content" }, { status: 400 });
  }

  if (ttl_seconds !== undefined && ttl_seconds < 1) {
    return Response.json({ error: "Invalid ttl_seconds" }, { status: 400 });
  }

  if (max_views !== undefined && max_views < 1) {
    return Response.json({ error: "Invalid max_views" }, { status: 400 });
  }

  const id = nanoid(8);
  const now = Date.now();

  const expires_at =
    ttl_seconds !== undefined ? now + ttl_seconds * 1000 : null;

  await redis.hset(`paste:${id}`, {
    content,
    created_at: now,
    expires_at,
    max_views: max_views ?? null,
    views: 0,
  });

  return Response.json({
    id,
    url: `${process.env.NEXT_PUBLIC_BASE_URL}/p/${id}`,
  });
}
