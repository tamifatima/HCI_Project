import { useState } from 'react';
import { LuArrowRight } from 'react-icons/lu';
import type { CropId } from '../types';
import { useApp } from '../context/AppContext';
import { useRouter } from '../utils/router';
import { CROPS, isCropId } from '../data/crops';
import { CropCard } from '../components/CropCard';
import { PageHeader } from '../components/PageHeader';
import { Button } from '../components/ui/Button';

export const SCAN_CROP_KEY = 'fasaldoc.scanCrop';

export function CropSelectPage() {
  const { t } = useApp();
  const { navigate } = useRouter();
  const [crop, setCrop] = useState<CropId | null>(() => {
    const saved = sessionStorage.getItem(SCAN_CROP_KEY);
    return isCropId(saved) ? saved : null;
  });

  const select = (id: CropId) => {
    setCrop(id);
    sessionStorage.setItem(SCAN_CROP_KEY, id);
  };

  return (
    <div>
      <PageHeader title={t('crops.title')} backTo="/home" />
      <fieldset>
        <legend className="mb-4 text-lg text-muted">{t('crops.subtitle')}</legend>
        <div className="grid grid-cols-2 gap-3">
          {CROPS.map((c) => (
            <CropCard key={c.id} crop={c} name="scan-crop" selected={crop === c.id} onSelect={() => select(c.id)} />
          ))}
        </div>
      </fieldset>
      <div className="sticky bottom-20 mt-6 bg-gradient-to-t from-cream via-cream pt-3">
        <Button block size="lg" disabled={!crop} onClick={() => crop && navigate(`/capture?crop=${crop}`)} icon={<LuArrowRight className="rtl:-scale-x-100" />}>
          {t('crops.continue')}
        </Button>
        {!crop && <p className="mt-2 text-center text-sm text-muted">{t('crops.chooseFirst')}</p>}
      </div>
    </div>
  );
}
