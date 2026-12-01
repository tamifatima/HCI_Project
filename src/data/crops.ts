import type { Crop, CropId } from '../types';

export const CROPS: Crop[] = [
  {
    id: 'wheat',
    name: 'Wheat',
    localizedName: { en: 'Wheat', ur: 'گندم' },
    image: './images/crops/wheat.svg',
    description: { en: 'Rabi crop · sown Oct–Dec', ur: 'ربیع کی فصل · کاشت اکتوبر تا دسمبر' },
  },
  {
    id: 'rice',
    name: 'Rice',
    localizedName: { en: 'Rice', ur: 'چاول' },
    image: './images/crops/rice.svg',
    description: { en: 'Kharif crop · transplanted Jun–Jul', ur: 'خریف کی فصل · منتقلی جون تا جولائی' },
  },
  {
    id: 'cotton',
    name: 'Cotton',
    localizedName: { en: 'Cotton', ur: 'کپاس' },
    image: './images/crops/cotton.svg',
    description: { en: 'Kharif crop · sown Apr–May', ur: 'خریف کی فصل · کاشت اپریل تا مئی' },
  },
  {
    id: 'sugarcane',
    name: 'Sugarcane',
    localizedName: { en: 'Sugarcane', ur: 'گنا' },
    image: './images/crops/sugarcane.svg',
    description: { en: 'Planted spring or autumn', ur: 'بہار یا خزاں میں کاشت' },
  },
];

export const CROP_IDS: CropId[] = CROPS.map((c) => c.id);

export function getCrop(id: string | undefined | null): Crop | undefined {
  return CROPS.find((c) => c.id === id);
}

export function isCropId(id: unknown): id is CropId {
  return typeof id === 'string' && (CROP_IDS as string[]).includes(id);
}
