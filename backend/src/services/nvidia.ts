import fetch from "node-fetch";

const BASE_URL = "https://integrate.api.nvidia.com/v1";

function getKey(): string {
  const k = process.env.NVIDIA_API_KEY;
  if (!k) throw new Error("NVIDIA_API_KEY not set");
  return k;
}

async function chat(model: string, messages: { role: string; content: string }[]): Promise<string> {
  const res = await fetch(`${BASE_URL}/chat/completions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${getKey()}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model, messages, max_tokens: 4096 }),
  });
  if (!res.ok) throw new Error(`NVIDIA API ${res.status}: ${await res.text()}`);
  const d = (await res.json()) as any;
  return d.choices?.[0]?.message?.content ?? "";
}

export async function transcribeAudio(base64Audio: string, language = "en"): Promise<string> {
  const res = await fetch(`${BASE_URL}/nvidia/parakeet-ctc-1.1b-asr`, {
    method: "POST",
    headers: { Authorization: `Bearer ${getKey()}`, "Content-Type": "application/json" },
    body: JSON.stringify({ audio: base64Audio, language }),
  });
  if (!res.ok) {
    // Fallback: use LLM to acknowledge unavailability
    throw new Error(`ASR service error ${res.status}. Ensure audio is valid base64 WAV/MP3.`);
  }
  const d = (await res.json()) as any;
  return d.text ?? d.transcript ?? d.results?.[0]?.transcript ?? "";
}

export async function extractMeetingInsights(transcript: string): Promise<{
  summary: string;
  actionItems: Array<{ task: string; owner: string; deadline: string }>;
  decisions: string[];
  keyTopics: string[];
}> {
  const raw = await chat("nvidia/nemotron-3-nano-30b-a3b", [
    {
      role: "system",
      content: "You are an expert meeting analyst. Extract structured insights from meeting transcripts. Always respond with valid JSON.",
    },
    {
      role: "user",
      content: `Analyze this meeting transcript and return JSON with:
- summary: concise 2-3 sentence summary
- actionItems: [{task, owner, deadline}] — concrete tasks with assigned owner and deadline
- decisions: string[] — key decisions made
- keyTopics: string[] — main topics discussed

Transcript:
${transcript}

Return only valid JSON, no markdown.`,
    },
  ]);

  try {
    return JSON.parse(raw);
  } catch {
    return {
      summary: raw.slice(0, 300),
      actionItems: [],
      decisions: [],
      keyTopics: [],
    };
  }
}

export async function embedMeetingText(texts: string[]): Promise<number[][]> {
  const res = await fetch(`${BASE_URL}/embeddings`, {
    method: "POST",
    headers: { Authorization: `Bearer ${getKey()}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: "nvidia/nv-embedqa-e5-v5", input: texts, input_type: "passage" }),
  });
  if (!res.ok) throw new Error(`Embedding ${res.status}`);
  const d = (await res.json()) as any;
  return d.data.map((x: any) => x.embedding);
}

export async function searchMeetings(query: string, context: string): Promise<string> {
  return chat("nvidia/llama-3.1-nemotron-nano-8b-v1", [
    { role: "system", content: "Answer questions about past meetings based on the provided meeting transcripts and summaries." },
    { role: "user", content: `Meeting history:\n${context}\n\nQuestion: ${query}` },
  ]);
}

export async function detectPII(text: string): Promise<Record<string, unknown>> {
  const res = await fetch(`${BASE_URL}/nvidia/gliner-pii`, {
    method: "POST",
    headers: { Authorization: `Bearer ${getKey()}`, "Content-Type": "application/json" },
    body: JSON.stringify({ input: text }),
  });
  if (!res.ok) return { error: "PII detection unavailable", text };
  return (await res.json()) as Record<string, unknown>;
}
