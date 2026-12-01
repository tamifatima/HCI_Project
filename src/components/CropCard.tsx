import { LuCircleCheck } from 'react-icons/lu';
import type { Crop } from '../types';
import { useApp } from '../context/AppContext';

/** Large selectable crop card used as a radio option. */
export function CropCard({ crop, selected, onSelect, name }: { crop: Crop; selected: boolean; onSelect: () => void; name: string }) {
  const { l } = useApp();
  return (
    <label
      className={`card relative flex cursor-pointer flex-col items-center p-3 text-center transition-colors has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-amber-500 ${
        selected ? 'border-2 border-brand-800 bg-brand-50' : 'border-2 border-transparent'
      }`}
    >
      <input type="radio" name={name} value={crop.id} checked={selected} onChange={onSelect} className="sr-only" />
      <img src={crop.image} alt="" className="h-24 w-24 object-contain" />
      <span className="mt-2 text-lg font-bold">{l(crop.localizedName)}</span>
      <span className="text-sm text-muted">{l(crop.description)}</span>
      {selected && (
        <span className="absolute end-2.5 top-2.5 text-2xl text-brand-800">
          <LuCircleCheck aria-hidden="true" />
        </span>
      )}
    </label>
  );
}
