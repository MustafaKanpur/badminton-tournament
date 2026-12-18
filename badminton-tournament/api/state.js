import { Redis } from "@upstash/redis";
import { makeHandler } from "./_core.js";

const KEY = "badminton:tournament";

const redis = new Redis({
  url: process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN,
  automaticDeserialization: false,
});

const store = {
  async getAll() {
    const raw = (await redis.hgetall(KEY)) || {};
    const out = {};
    for (const [k, v] of Object.entries(raw)) {
      try { out[k] = typeof v === "string" ? JSON.parse(v) : v; } catch { /* skip bad entry */ }
    }
    return out;
  },
  async apply(ops) {
    const p = redis.pipeline();
    for (const [path, value] of ops) {
      if (value === null) p.hdel(KEY, path);
      else p.hset(KEY, { [path]: JSON.stringify(value) });
    }
    await p.exec();
  },
};

export default makeHandler(store, () => process.env.ADMIN_PASSWORD);
