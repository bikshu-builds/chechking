const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

const SubmissionSchema = new mongoose.Schema(
  {
    first: { type: String, required: true, trim: true },
    second: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

const Submission =
  mongoose.models.Submission || mongoose.model("Submission", SubmissionSchema);

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.get("/", (_req, res) => {
  res.type("text").send("OK. Try GET /health or POST /api/submit");
});

app.get("/api/submit", async (_req, res) => {
  // Browsers open URLs with GET, so provide a helpful response here.
  // Saving is still done via POST /api/submit.
  try {
    const recent = await Submission.find({})
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();
    return res.json({ ok: true, method: "GET", recent });
  } catch {
    return res.json({
      ok: true,
      method: "GET",
      message: "Use POST /api/submit to save { first, second }",
    });
  }
});

app.post("/api/submit", async (req, res) => {
  const { first, second } = req.body ?? {};

  if (typeof first !== "string" || typeof second !== "string") {
    return res.status(400).json({
      ok: false,
      error: "Expected JSON body: { first: string, second: string }",
    });
  }

  try {
    const doc = await Submission.create({ first, second });
    return res.json({
      ok: true,
      submission: {
        id: String(doc._id),
        first: doc.first,
        second: doc.second,
        createdAt: doc.createdAt,
      },
    });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: "Failed to save submission to MongoDB",
    });
  }
});

const PORT = Number(process.env.PORT) || 5000;
const MONGO_URI = process.env.MONGO_URI;

async function start() {
  if (!MONGO_URI) {
    throw new Error("Missing MONGO_URI in backend/.env");
  }
  await mongoose.connect(MONGO_URI);
  app.listen(PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`API running on http://localhost:${PORT}`);
  });
}

start().catch((e) => {
  // eslint-disable-next-line no-console
  console.error(e);
  process.exit(1);
});

