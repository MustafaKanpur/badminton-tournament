// Shared logic for /api/state. `store` needs: getAll(), apply(ops).
const PATH_RE = /^(scores\/(r1[AB][0-6]|b[1-5]|f[0-2])|check\/p[0-9a-f]{2,400}|meta\/main)$/;
const MAX_OPS = 200;
const MAX_VALUE_BYTES = 20000;

function sameSecret(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export function makeHandler(store, getPassword) {
  return async function handler(req, res) {
    try {
      if (req.method === "GET") {
        const data = await store.getAll();
        // Short edge cache so many viewers polling at once share one database read.
        res.setHeader("Cache-Control", "public, max-age=0, s-maxage=2");
        return res.status(200).json({ data });
      }
      if (req.method === "POST") {
        const password = getPassword();
        if (!password) return res.status(500).json({ error: "ADMIN_PASSWORD is not set on the server." });
        const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
        if (!sameSecret(body.pw, password)) return res.status(401).json({ error: "Wrong password." });
        const ops = Array.isArray(body.ops) ? body.ops : [];
        if (ops.length > MAX_OPS) return res.status(400).json({ error: "Too many changes at once." });
        for (const op of ops) {
          if (!Array.isArray(op) || op.length !== 2 || !PATH_RE.test(op[0])) return res.status(400).json({ error: "Bad change." });
          if (op[1] !== null && (typeof op[1] !== "object" || Array.isArray(op[1]))) return res.status(400).json({ error: "Bad value." });
          if (op[1] !== null && JSON.stringify(op[1]).length > MAX_VALUE_BYTES) return res.status(400).json({ error: "Value too large." });
        }
        if (ops.length) await store.apply(ops);
        const data = await store.getAll();
        res.setHeader("Cache-Control", "no-store");
        return res.status(200).json({ ok: true, data });
      }
      res.setHeader("Allow", "GET, POST");
      return res.status(405).json({ error: "Method not allowed." });
    } catch (e) {
      console.error(e);
      return res.status(500).json({ error: "Server error." });
    }
  };
}
