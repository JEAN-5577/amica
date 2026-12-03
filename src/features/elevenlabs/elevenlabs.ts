import { TalkStyle } from "@/features/chat/messages";
import { config } from '@/utils/config';

export async function elevenlabs(
  message: string,
  voiceId: string,
  style: TalkStyle,
) {
  const rawKey = config("elevenlabs_apikey") || "";
  const apiKey = rawKey.trim();
  const cleanVoiceId = (voiceId || "").trim();

  if (!apiKey || !cleanVoiceId) {
    console.warn("Falta API Key o Voice ID de ElevenLabs");
    return { audio: new ArrayBuffer(0) };
  }

  const body = {
    text: message,
    model_id: "eleven_v3",
    voice_settings: {
      stability: 0.5,
      similarity_boost: 0.8
    }
  };

  const endpoint = `https://elevenlabs.io{encodeURIComponent(cleanVoiceId)}`;

  const elevenlabsRes = await fetch(endpoint, {
    method: "POST",
    body: JSON.stringify(body),
    headers: {
      "Content-Type": "application/json",
      "xi-api-key": apiKey,
    },
  });

  if (!elevenlabsRes.ok) {
    const errDetail = await elevenlabsRes.text();
    throw new Error(`ElevenLabs (${elevenlabsRes.status}): ${errDetail}`);
  }

  const data = (await elevenlabsRes.arrayBuffer()) as any;
  return { audio: data };
}

