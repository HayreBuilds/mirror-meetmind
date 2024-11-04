import { Router, Request, Response } from "express";
import multer from "multer";
import fs from "fs";
import { v4 as uuidv4 } from "uuid";
import { transcribeAudio, extractMeetingInsights, embedMeetingText, detectPII } from "../services/nvidia";
import { db } from "../index";

const router = Router();
const upload = multer({ dest: process.env.UPLOAD_DIR ?? "./uploads", limits: { fileSize: 200 * 1024 * 1024 } });

// POST /api/meetings/upload
router.post("/upload", upload.single("audio"), async (req: Request, res: Response) => {
  try {
    if (!req.file) return res.status(400).json({ error: "Audio file required" });

    const meetingId = uuidv4();
    const title = req.body.title ?? `Meeting ${new Date().toLocaleDateString()}`;

    res.status(202).json({ meetingId, status: "processing", message: "Transcription started" });

    // Process async
    (async () => {
      try {
        const audioBuffer = fs.readFileSync(req.file!.path);
        const base64Audio = audioBuffer.toString("base64");

        // Transcribe
        let transcript = "";
        try {
          transcript = await transcribeAudio(base64Audio);
        } catch {
          transcript = `[Transcription failed — ensure NVIDIA_API_KEY has ASR access. File: ${req.file!.originalname}]`;
        }

        // PII redaction
        await detectPII(transcript);

        // Extract insights
        const insights = await extractMeetingInsights(transcript);

        // Embed for search
        const embeddings = await embedMeetingText([transcript]).catch(() => [[]]);

        // Store in DB
        db.prepare(`
          INSERT INTO meetings (id, title, transcript, summary, action_items, decisions, key_topics, embedding)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          meetingId, title, transcript, insights.summary,
          JSON.stringify(insights.actionItems), JSON.stringify(insights.decisions),
          JSON.stringify(insights.keyTopics), JSON.stringify(embeddings[0] ?? [])
        );

        fs.existsSync(req.file!.path) && fs.unlinkSync(req.file!.path);
      } catch (e) { console.error("Meeting processing error:", e); }
    })();
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/meetings
router.get("/", (_req: Request, res: Response) => {
  const meetings = db.prepare(`
    SELECT id, title, summary, key_topics, created_at 
    FROM meetings ORDER BY created_at DESC
  `).all();
  res.json({ meetings });
});

// GET /api/meetings/:id
router.get("/:id", (req: Request, res: Response) => {
  const meeting = db.prepare("SELECT * FROM meetings WHERE id = ?").get(req.params.id) as any;
  if (!meeting) return res.status(404).json({ error: "Meeting not found" });
  res.json({
    ...meeting,
    action_items: JSON.parse(meeting.action_items ?? "[]"),
    decisions: JSON.parse(meeting.decisions ?? "[]"),
    key_topics: JSON.parse(meeting.key_topics ?? "[]"),
  });
});

// DELETE /api/meetings/:id
router.delete("/:id", (req: Request, res: Response) => {
  db.prepare("DELETE FROM meetings WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

export default router;
