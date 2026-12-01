import { useEffect, useRef, useState, type FormEvent } from 'react';
import { LuArrowRight, LuHouse, LuMic, LuMicOff, LuRotateCcw, LuSend, LuSquare, LuVolume2 } from 'react-icons/lu';
import { useApp } from '../context/AppContext';
import { useRouter } from '../utils/router';
import { answerQuestion, type Answer } from '../services/intents';
import { recognitionSupported, startRecognition, speak, stopSpeaking, type RecognitionSession } from '../services/speech';
import { getCachedWeather } from '../services/weather';
import { PageHeader } from '../components/PageHeader';
import { Button } from '../components/ui/Button';
import { Notice, Spinner } from '../components/ui/Feedback';
import { translate } from '../locales';

export type VoiceState =
  | 'idle' | 'listening' | 'recognized' | 'processing' | 'answered' | 'speaking'
  | 'permissionDenied' | 'unsupported' | 'error' | 'cancelled';

export function VoicePage() {
  const { t, l, lang, prefs, showToast } = useApp();
  const { navigate } = useRouter();
  const supported = recognitionSupported();
  const [state, setState] = useState<VoiceState>(supported ? 'idle' : 'unsupported');
  const [errorKey, setErrorKey] = useState<string | null>(null);
  const [heard, setHeard] = useState('');
  const [question, setQuestion] = useState('');
  const [typed, setTyped] = useState('');
  const [answer, setAnswer] = useState<Answer | null>(null);
  const session = useRef<RecognitionSession | null>(null);
  const answerRef = useRef<HTMLDivElement>(null);

  useEffect(() => () => {
    session.current?.abort();
    stopSpeaking();
  }, []);

  const say = async (text: string) => {
    const r = await speak(text, lang, { onStart: () => setState('speaking'), onEnd: () => setState('answered') });
    if (r !== 'ok') {
      setState('answered');
      showToast(t(r === 'no-voice' && lang === 'ur' ? 'common.urduVoiceMissing' : 'common.audioUnavailable'));
    }
  };

  const ask = async (q: string) => {
    const text = q.trim();
    if (!text) return;
    setQuestion(text);
    setState('processing');
    setErrorKey(null);
    const cached = await getCachedWeather(prefs.location);
    const a = answerQuestion(text, {
      weather: cached?.weather,
      cityName: { en: translate('en', `cities.${prefs.location}`), ur: translate('ur', `cities.${prefs.location}`) },
    });
    setAnswer(a);
    setState('answered');
    requestAnimationFrame(() => answerRef.current?.focus());
    if (prefs.audioEnabled) say(l(a.text));
  };

  const startListening = () => {
    stopSpeaking();
    setErrorKey(null);
    setHeard('');
    let gotFinal = false;
    let failed = false;
    const s = startRecognition(lang, {
      onInterim: (txt) => setHeard(txt),
      onFinal: (txt) => {
        gotFinal = true;
        setHeard(txt);
        setState('recognized');
        window.setTimeout(() => ask(txt), 350);
      },
      onError: (err) => {
        failed = true;
        if (err === 'permission') setState('permissionDenied');
        else if (err === 'aborted') setState('cancelled');
        else {
          setErrorKey(err === 'no-speech' ? 'voice.noSpeech' : err === 'language' ? 'voice.urduUnsupported' : 'voice.error');
          setState('error');
        }
      },
      onEnd: () => {
        session.current = null;
        if (!gotFinal && !failed) setState((s0) => (s0 === 'listening' ? 'idle' : s0));
      },
    });
    if (!s) {
      setErrorKey('voice.error');
      setState('error');
      return;
    }
    session.current = s;
    setState('listening');
  };

  const stopListening = () => {
    session.current?.stop();
  };

  const cancel = () => {
    session.current?.abort();
    session.current = null;
    stopSpeaking();
    setState('cancelled');
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    ask(typed);
    setTyped('');
  };

  const suggestions = ['voice.q1', 'voice.q2', 'voice.q3', 'voice.q4', 'voice.q5'].map((k) => t(k));
  const listening = state === 'listening';
  const micDisabled = state === 'unsupported' || state === 'permissionDenied';

  const statusText =
    state === 'listening' ? t('voice.listening')
    : state === 'recognized' ? t('voice.recognized')
    : state === 'processing' ? t('voice.processing')
    : state === 'speaking' ? t('voice.speaking')
    : state === 'cancelled' ? t('voice.cancelled')
    : t('voice.idle');

  return (
    <div className="space-y-5">
      <PageHeader title={t('voice.title')} backTo="/home" />

      <section className="flex flex-col items-center pt-2 text-center">
        <div className="relative flex h-40 w-40 items-center justify-center">
          {listening && <span aria-hidden="true" className="animate-ring absolute inset-4 rounded-full bg-brand-500/40" />}
          <button
            type="button"
            onClick={listening ? stopListening : startListening}
            disabled={micDisabled || state === 'processing'}
            aria-label={listening ? t('voice.micStopLabel') : t('voice.micLabel')}
            aria-pressed={listening}
            className={`relative flex h-32 w-32 items-center justify-center rounded-full text-6xl text-white shadow-lg transition-colors ${
              micDisabled ? 'bg-muted/60' : listening ? 'bg-danger' : 'bg-brand-800 hover:bg-brand-900'
            }`}
          >
            {micDisabled ? <LuMicOff aria-hidden="true" /> : listening ? <LuSquare aria-hidden="true" /> : <LuMic aria-hidden="true" />}
          </button>
        </div>
        <p role="status" aria-live="polite" className="mt-3 min-h-7 text-lg font-semibold">
          {state === 'processing' && <Spinner className="me-2 inline text-brand-600" />}
          {statusText}
        </p>
        {listening && (
          <>
            <p className="mt-1 min-h-6 text-muted">{heard}</p>
            <Button variant="outline" className="mt-2" onClick={cancel}>{t('common.cancel')}</Button>
          </>
        )}
        {state === 'recognized' && <p className="mt-1 text-lg">“{heard}”</p>}
        {lang === 'ur' && supported && state === 'idle' && <p className="mt-2 max-w-xs text-sm text-muted">{t('voice.urduUnsupported')}</p>}
      </section>

      {state === 'unsupported' && <Notice tone="warning" role="alert">{t('voice.unsupported')}</Notice>}
      {state === 'permissionDenied' && <Notice tone="warning" role="alert">{t('voice.permissionDenied')}</Notice>}
      {state === 'error' && errorKey && (
        <Notice tone="error" role="alert" action={<Button variant="outline" icon={<LuRotateCcw />} onClick={startListening}>{t('common.retry')}</Button>}>
          {t(errorKey)}
        </Notice>
      )}

      {answer && (state === 'answered' || state === 'speaking') && (
        <section ref={answerRef} tabIndex={-1} aria-labelledby="answer-title" className="card animate-in p-4 outline-none">
          <p className="text-sm text-muted">{t('voice.recognized')} <span className="font-semibold text-ink">“{question}”</span></p>
          <h2 id="answer-title" className="mt-3 text-lg font-bold text-brand-900">{t('voice.answer')}</h2>
          {answer.isSample && <p className="mt-1 inline-block rounded-full bg-amber-50 px-2.5 py-0.5 text-sm font-semibold text-amber-900">{t('common.sampleBadge')}</p>}
          <p className="mt-1.5 text-[1.05rem]">{l(answer.text)}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {state === 'speaking' ? (
              <Button variant="primary" icon={<LuSquare />} onClick={() => { stopSpeaking(); setState('answered'); }}>{t('common.stop')}</Button>
            ) : (
              <Button variant="secondary" icon={<LuVolume2 />} onClick={() => say(l(answer.text))}>{t('common.replay')}</Button>
            )}
            {answer.link && (
              <Button variant="outline" icon={<LuArrowRight className="rtl:-scale-x-100" />} onClick={() => navigate(answer.link!.to)}>
                {t('voice.openRelated', { screen: l(answer.link.screen) })}
              </Button>
            )}
          </div>
          <p className="mt-3 text-sm text-muted">{t('voice.scope')}</p>
        </section>
      )}

      <form onSubmit={onSubmit} className="card p-4">
        <label htmlFor="voice-text" className="mb-2 block font-semibold">{t('voice.typeInstead')}</label>
        <div className="flex gap-2">
          <input
            id="voice-text"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            placeholder={t('voice.inputPlaceholder')}
            aria-label={t('voice.inputLabel')}
            className="min-h-12 min-w-0 flex-1 rounded-xl border border-line bg-white px-3.5 text-base"
            autoComplete="off"
          />
          <Button type="submit" icon={<LuSend className="rtl:-scale-x-100" />} disabled={!typed.trim()}>{t('voice.send')}</Button>
        </div>
      </form>

      <section aria-labelledby="sugg-title">
        <h2 id="sugg-title" className="mb-2 font-bold">{t('voice.suggestions')}</h2>
        <ul className="flex flex-col gap-2">
          {suggestions.map((q) => (
            <li key={q}>
              <button type="button" onClick={() => ask(q)} className="min-h-12 w-full rounded-2xl border border-line bg-white px-4 py-2.5 text-start font-medium hover:border-brand-500/60 hover:bg-brand-50">
                {q}
              </button>
            </li>
          ))}
        </ul>
      </section>

      {answer && (
        <div className="grid grid-cols-2 gap-3">
          <Button variant="outline" icon={<LuRotateCcw />} onClick={() => { setAnswer(null); setState(supported ? 'idle' : 'unsupported'); }}>{t('voice.newQuestion')}</Button>
          <Button variant="outline" icon={<LuHouse />} onClick={() => navigate('/home')}>{t('common.backHome')}</Button>
        </div>
      )}
    </div>
  );
}
