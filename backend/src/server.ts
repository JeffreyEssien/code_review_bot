import "dotenv/config";
import express, { type Request } from "express";
import cors from "cors";
import { webhookRouter } from "./routes/webhook.js";
import { reviewsRouter } from "./routes/reviews.js";

const app = express();
app.use(cors());
app.use(
  express.json({
    limit: "1mb",
    verify: (req: Request & { rawBody?: Buffer }, _res, buf) => {
      req.rawBody = Buffer.from(buf);
    },
  }),
);

app.get("/health", (_req, res) => res.json({ ok: true }));
app.use("/", webhookRouter);
app.use("/api", reviewsRouter);

const port = Number(process.env.PORT ?? 3001);
app.listen(port, () => console.log(`backend listening on :${port}`));
