import { useCallback, useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { speak, stopSpeaking } from '../services/speech';

/** Shared text-to-speech state with user-facing fallback messages. */
export function useSpeech() {
  const { lang, t, showToast } = useApp();
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  useEffect(() => () => stopSpeaking(), []);

  const play = useCallback(
    async (id: string, text: string): Promise<boolean> => {
      const result = await speak(text, lang, {
        onStart: () => setSpeakingId(id),
        onEnd: () => setSpeakingId((cur) => (cur === id ? null : cur)),
      });
      if (result === 'ok') {
        setSpeakingId(id);
        return true;
      }
      showToast(t(result === 'no-voice' && lang === 'ur' ? 'common.urduVoiceMissing' : 'common.audioUnavailable'));
      return false;
    },
    [lang, t, showToast],
  );

  const stop = useCallback(() => {
    stopSpeaking();
    setSpeakingId(null);
  }, []);

  return { speakingId, play, stop };
}
