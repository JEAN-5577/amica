import { TalkStyle } from "@/features/chat/messages";
import { config } from '@/utils/config';

export async function elevenlabs(
  message: string,
  voiceId: string,
  style: TalkStyle,
) {
  const apiKey = (config("elevenlabs_apikey") || "").trim();
  const cleanVoiceId = (voiceId || "").trim();

  if (!apiKey || !cleanVoiceId) {
    return { audio: new ArrayBuffer(0) };
  }

  const res = await fetch("/api/tts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message,
      voiceId: cleanVoiceId,
      apiKey,
    }),
  });

  if (!res.ok) {
    const errDetail = await res.text();
    throw new Error(`ElevenLabs (${res.status}): ${errDetail}`);
  }

  const data = (await res.arrayBuffer()) as any;
  return { audio: data };
}
