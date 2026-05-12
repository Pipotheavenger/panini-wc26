import Redis from "ioredis";

const REDIS_KEY = "wc26:album-state";

// Global client — Vercel Fluid Compute reuses function instances,
// so we keep the TCP connection alive across invocations.
let client: Redis | null = null;
function getClient(): Redis {
  if (!client) {
    const url = process.env.REDIS_URL;
    if (!url) throw new Error("REDIS_URL is not set");
    client = new Redis(url, {
      lazyConnect: true,
      maxRetriesPerRequest: 3,
      enableReadyCheck: true,
      connectTimeout: 8000,
    });
    client.on("error", (err) => {
      console.error("[redis] client error:", err?.message ?? err);
    });
  }
  return client;
}

function setCors(res: any) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, PUT, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
}

export default async function handler(req: any, res: any): Promise<any> {
  setCors(res);

  try {
    if (req.method === "OPTIONS") return res.status(200).end();

    const redis = getClient();

    if (req.method === "GET") {
      const raw = await redis.get(REDIS_KEY);
      if (raw === null) return res.status(404).json(null);
      return res.status(200).json(JSON.parse(raw));
    }

    if (req.method === "PUT") {
      const body =
        typeof req.body === "string" ? JSON.parse(req.body) : req.body;
      await redis.set(REDIS_KEY, JSON.stringify(body));
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: "method not allowed" });
  } catch (err: any) {
    console.error("[api/state] error:", err?.message ?? err, err?.stack);
    return res.status(500).json({
      error: err?.message ?? String(err),
      cause: err?.cause?.message ?? err?.cause?.code ?? undefined,
    });
  }
}
