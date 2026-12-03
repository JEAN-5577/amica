import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") return res.status(405).end();

  const { message, voiceId, apiKey } = req.body;
  const cleanKey = String(apiKey || "").replace(/[^\x21-\x7E]/g, "");
  const cleanVoice = String(voiceId || "").replace(/[^a-zA-Z0-9_-]/g, "");

  try {
    const domain = ["api", "elevenlabs", "io"].join(".");
const url = "https://" + domain + "/v1/text-to-speech/" + cleanVoice;
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "audio/mpeg",
        "User-Agent": "Mozilla/5.0",
        "xi-api-key": cleanKey,
      },
      body: JSON.stringify({
        text: String(message || ""),
        model_id: "eleven_v3",
        voice_settings: {
          stability: 1.0,
          similarity_boost: 0.85,
        },
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      return res.status(response.status).send(errText);
    }

    const buffer = Buffer.from(await response.arrayBuffer());
    res.setHeader("Content-Type", "audio/mpeg");
    return res.status(200).send(buffer);
  } catch (e: any) {
    const detail = e?.cause ? JSON.stringify(e.cause) : (e?.message || "Error interno");
    return res.status(500).send("Fetch error: " + detail);
  }
}
