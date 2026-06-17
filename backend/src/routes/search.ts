import { Router, Request, Response } from "express";
import { searchMeetings } from "../services/nvidia";
import { db } from "../index";

const router = Router();

// POST /api/search
router.post("/", async (req: Request, res: Response) => {
  try {
    const { query } = req.body;
    if (!query) return res.status(400).json({ error: "query required" });

    // Get recent meeting summaries for context
    const meetings = db.prepare("SELECT title, summary, transcript, created_at FROM meetings ORDER BY created_at DESC LIMIT 20").all() as any[];
    const context = meetings.map(m => `[${m.created_at}] ${m.title}:\n${m.summary}\n${m.transcript?.slice(0, 500) ?? ""}`).join("\n\n---\n\n");

    if (!context) return res.json({ answer: "No meetings found in database yet. Upload a meeting first.", meetings: [] });

    const answer = await searchMeetings(query, context);
    res.json({ success: true, query, answer, meetingsSearched: meetings.length });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
