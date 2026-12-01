import { useId } from 'react';
import { LuSquare, LuVolume2 } from 'react-icons/lu';
import { useApp } from '../context/AppContext';
import { useSpeech } from '../hooks/useSpeech';

/** Play / stop spoken audio for a block of text. Text remains visible as the alternative. */
export function AudioButton({ text, compact = false, label }: { text: string; compact?: boolean; label?: string }) {
  const { t } = useApp();
  const id = useId();
  const { speakingId, play, stop } = useSpeech();
  const speaking = speakingId === id;
  const name = speaking ? t('common.stop') : label ?? t('common.listen');
  return (
    <button
      type="button"
      onClick={() => (speaking ? stop() : play(id, text))}
      aria-pressed={speaking}
      aria-label={compact ? name : undefined}
      title={name}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border font-semibold ${
        speaking ? 'border-brand-800 bg-brand-800 text-white' : 'border-brand-500/40 bg-white text-brand-800 hover:bg-brand-50'
      } ${compact ? 'w-11' : 'px-3.5'}`}
    >
      <span aria-hidden="true" className="text-lg">{speaking ? <LuSquare /> : <LuVolume2 />}</span>
      {!compact && <span>{name}</span>}
    </button>
  );
}
