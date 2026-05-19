import { Router, type Request } from "express";
import { createHmac, timingSafeEqual } from "node:crypto";
import { runReview } from "../services/review.js";

export const webhookRouter = Router();

function verifySignature(req: Request): boolean {
  const secret = process.env.WEBHOOK_SECRET;
  if (!secret) return false;

  const provided = req.header("x-hub-signature-256");
  const raw = (req as Request & { rawBody?: Buffer }).rawBody;
  if (!provided || !raw) {
    // Fall back to shared-secret header if signature not supplied
    const headerSecret = req.header("x-webhook-secret");
    return !!headerSecret && headerSecret === secret;
  }
  const expected = "sha256=" + createHmac("sha256", secret).update(raw).digest("hex");
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

webhookRouter.post("/webhook", async (req, res) => {
  if (!verifySignature(req)) return res.status(401).json({ error: "unauthorized" });

  const { repo, pr_number, pr_title, pr_url, author } = req.body ?? {};
  if (!repo || !pr_number) {
    return res.status(400).json({ error: "repo and pr_number required" });
  }

  try {
    const out = await runReview({
      repo,
      pr_number: Number(pr_number),
      pr_title,
      pr_url,
      author,
    });
    res.json({ id: out.id, score: out.score, issues: out.issues.length });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    console.error("webhook error:", msg);
    res.status(500).json({ error: msg });
  }
});
