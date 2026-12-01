import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  LuArrowRight, LuCamera, LuFlaskConical, LuFocus, LuHand, LuImage, LuImagePlus, LuRefreshCw, LuScanLine, LuSun, LuTrash2, LuX, LuEye,
} from 'react-icons/lu';
import { useApp } from '../context/AppContext';
import { useRouter } from '../utils/router';
import { getCrop, isCropId } from '../data/crops';
import { PageHeader } from '../components/PageHeader';
import { Button } from '../components/ui/Button';
import { Notice, Spinner } from '../components/ui/Feedback';
import { MAX_INPUT_MB, prepareImage, validateImageFile, type ImageError } from '../utils/image';
import { newId } from '../services/db';
import { submitPhoto } from '../services/assessments';
import { useObjectUrl } from '../hooks/useObjectUrl';
import { SCAN_CROP_KEY } from './CropSelectPage';

type Phase = 'idle' | 'capturing' | 'preview' | 'submitting' | 'processing';
type CamError = 'denied' | 'unavailable' | null;

export function CapturePage() {
  const { t, l, online } = useApp();
  const { query, navigate } = useRouter();
  const cropParam = query.get('crop') ?? sessionStorage.getItem(SCAN_CROP_KEY);
  const crop = isCropId(cropParam) ? getCrop(cropParam)! : undefined;

  const [phase, setPhase] = useState<Phase>('idle');
  const [photo, setPhoto] = useState<{ id: string; image: Blob; thumbnail: Blob } | null>(null);
  const [fileError, setFileError] = useState<ImageError | null>(null);
  const [camError, setCamError] = useState<CamError>(null);
  const [message, setMessage] = useState<string | null>(null);

  const galleryRef = useRef<HTMLInputElement>(null);
  const nativeCamRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const previewUrl = useObjectUrl(photo?.image);

  const stopStream = () => {
    streamRef.current?.getTracks().forEach((tr) => tr.stop());
    streamRef.current = null;
  };
  useEffect(() => stopStream, []);

  useEffect(() => {
    if (!crop) navigate('/crops', { replace: true });
  }, [crop, navigate]);
  if (!crop) return null;

  const accept = async (file: Blob & { name?: string }) => {
    setFileError(null);
    setMessage(null);
    const err = validateImageFile({ type: file.type, size: file.size, name: file.name });
    if (err) return setFileError(err);
    try {
      const prepared = await prepareImage(file);
      setPhoto({ id: newId('scan'), ...prepared }); // id fixed now → no duplicate records on double submit
      setPhase('preview');
    } catch {
      setFileError('unreadable');
    }
  };

  const onFileInput = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // allow choosing the same file again
    if (file) accept(file);
  };

  const openCamera = async () => {
    setCamError(null);
    setFileError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      nativeCamRef.current?.click(); // fall back to the phone's own camera app
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
      streamRef.current = stream;
      setPhase('capturing');
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      });
    } catch (e) {
      const name = (e as DOMException).name;
      setCamError(name === 'NotAllowedError' || name === 'SecurityError' ? 'denied' : 'unavailable');
      setPhase('idle');
    }
  };

  const captureFrame = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d')?.drawImage(video, 0, 0);
    canvas.toBlob((b) => {
      stopStream();
      if (b) accept(Object.assign(b, { name: 'camera.jpg' }));
      else setPhase('idle');
    }, 'image/jpeg', 0.9);
  };

  const cancelCamera = () => {
    stopStream();
    setPhase(photo ? 'preview' : 'idle');
  };

  const removePhoto = () => {
    setPhoto(null);
    setPhase('idle');
  };

  const submit = async () => {
    if (!photo || phase === 'submitting' || phase === 'processing') return;
    setPhase('submitting');
    try {
      const { record, duplicate } = await submitPhoto({ id: photo.id, cropId: crop.id, image: photo.image, thumbnail: photo.thumbnail });
      if (duplicate) setMessage(t('analysis.duplicate'));
      setPhase('processing');
      navigate(`/result/${record.id}`, { replace: true });
    } catch {
      setPhase('preview');
      setMessage(t('analysis.failedBody'));
    }
  };

  const busy = phase === 'submitting' || phase === 'processing';
  const tips = [
    { icon: <LuFocus />, text: t('capture.tipFocus') },
    { icon: <LuSun />, text: t('capture.tipLight') },
    { icon: <LuHand />, text: t('capture.tipSteady') },
    { icon: <LuEye />, text: t('capture.tipBlur') },
    { icon: <LuScanLine />, text: t('capture.tipArea') },
  ];

  return (
    <div className="space-y-4">
      <PageHeader title={t('capture.title')} backTo="/crops" onBack={phase === 'capturing' ? cancelCamera : undefined} />

      <div className="flex items-center gap-3 rounded-2xl bg-white p-2.5 pe-4 shadow-[var(--shadow-card)]">
        <img src={crop.image} alt="" className="h-12 w-12 rounded-xl bg-brand-50 object-contain p-1" />
        <p className="flex-1 font-semibold">{t('capture.cropLabel', { crop: l(crop.localizedName) })}</p>
        <button type="button" onClick={() => navigate('/crops')} className="min-h-11 rounded-lg px-2 text-brand-800 underline underline-offset-2">
          {t('common.back')}
        </button>
      </div>

      {/* hidden inputs: gallery, and native camera fallback */}
      <input ref={galleryRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={onFileInput} data-testid="gallery-input" />
      <input ref={nativeCamRef} type="file" accept="image/*" capture="environment" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={onFileInput} />

      {camError && (
        <Notice tone="warning" role="alert"
          action={<Button variant="primary" icon={<LuImagePlus />} onClick={() => galleryRef.current?.click()}>{t('capture.upload')}</Button>}>
          {camError === 'denied' ? t('capture.cameraDenied') : t('capture.cameraUnavailable')}
        </Notice>
      )}
      {fileError && (
        <Notice tone="error" role="alert">
          {fileError === 'invalidType' ? t('capture.invalidType') : fileError === 'tooLarge' ? t('capture.tooLarge', { mb: MAX_INPUT_MB }) : t('capture.unreadable')}
        </Notice>
      )}
      {message && <Notice tone="info" role="status">{message}</Notice>}

      {phase === 'capturing' && (
        <section aria-label={t('capture.takePhoto')} className="overflow-hidden rounded-3xl bg-ink">
          <video ref={videoRef} playsInline muted className="aspect-[3/4] w-full object-cover" aria-label={t('capture.cameraStarting')} />
          <div className="grid grid-cols-2 gap-3 p-3">
            <Button variant="light" icon={<LuX />} onClick={cancelCamera}>{t('common.cancel')}</Button>
            <Button variant="primary" className="bg-brand-500 hover:bg-brand-600" icon={<LuCamera />} onClick={captureFrame}>{t('capture.capture')}</Button>
          </div>
        </section>
      )}

      {(phase === 'preview' || busy) && photo && previewUrl && (
        <section aria-labelledby="preview-title" className="card overflow-hidden">
          <h2 id="preview-title" className="sr-only">{t('capture.preview')}</h2>
          <div className="relative">
            <img src={previewUrl} alt={t('capture.preview')} className="max-h-[52vh] w-full bg-ink/5 object-contain" />
            {busy && (
              <div role="status" aria-live="polite" className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-white/85 p-6 text-center">
                <Spinner className="text-4xl text-brand-800" />
                <p className="text-lg font-semibold">{phase === 'submitting' ? t('capture.submitting') : t('analysis.processingTitle')}</p>
                <p className="text-muted">{t('analysis.processingBody')}</p>
              </div>
            )}
          </div>
          <div className="space-y-3 p-4">
            <div className="grid grid-cols-3 gap-2">
              <Button variant="outline" icon={<LuRefreshCw />} onClick={openCamera} disabled={busy}>{t('capture.retake')}</Button>
              <Button variant="outline" icon={<LuTrash2 />} onClick={removePhoto} disabled={busy}>{t('capture.remove')}</Button>
              <Button variant="outline" icon={<LuX />} onClick={() => navigate('/home')} disabled={busy}>{t('common.cancel')}</Button>
            </div>
            <Button block size="lg" onClick={submit} disabled={busy} icon={<LuArrowRight className="rtl:-scale-x-100" />}>
              {t('capture.submit')}
            </Button>
            {!online && <p className="text-sm text-muted">{t('offline.banner')}</p>}
            <p className="text-sm text-muted">{t('capture.uploadNotice')}</p>
          </div>
        </section>
      )}

      {phase === 'idle' && (
        <>
          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={openCamera} className="card flex min-h-36 flex-col items-center justify-center gap-2 bg-brand-800 p-4 text-center text-white">
              <LuCamera aria-hidden="true" className="text-4xl" />
              <span className="text-lg font-bold">{t('capture.takePhoto')}</span>
              <span className="text-sm text-white/85">{t('capture.takePhotoHint')}</span>
            </button>
            <button type="button" onClick={() => galleryRef.current?.click()} className="card flex min-h-36 flex-col items-center justify-center gap-2 p-4 text-center">
              <LuImage aria-hidden="true" className="text-4xl text-brand-800" />
              <span className="text-lg font-bold">{t('capture.upload')}</span>
              <span className="text-sm text-muted">{t('capture.uploadHint')}</span>
            </button>
          </div>

          <section aria-labelledby="tips-title" className="card p-4">
            <h2 id="tips-title" className="mb-3 text-lg font-bold">{t('capture.tipsTitle')}</h2>
            <ul className="grid gap-2.5">
              {tips.map((tip) => (
                <li key={tip.text} className="flex items-center gap-3">
                  <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-xl text-brand-800">{tip.icon}</span>
                  <span>{tip.text}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl border border-dashed border-[#2F3A8F]/35 bg-[#EEF2FF]/60 p-4">
            <h2 className="flex items-center gap-2 font-bold text-[#2F3A8F]"><LuFlaskConical aria-hidden="true" />{t('capture.demoTitle')}</h2>
            <p className="mt-1 text-[0.95rem]">{t('capture.demoBody')}</p>
            <Button variant="outline" className="mt-3" onClick={() => navigate('/demo')}>{t('capture.demoOpen')}</Button>
          </section>
          <p className="text-sm text-muted">{t('capture.uploadNotice')}</p>
        </>
      )}
    </div>
  );
}
