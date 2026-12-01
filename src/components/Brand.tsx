import { LuSprout } from 'react-icons/lu';

/** FasalDoc leaf/sprout brand mark. */
export function LogoMark({ size = 40 }: { size?: number }) {
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size, fontSize: size * 0.58 }}
      className="inline-flex shrink-0 items-center justify-center rounded-[28%] bg-brand-800 text-white"
    >
      <LuSprout />
    </span>
  );
}

export function Logo({ name }: { name: string }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark size={40} />
      <span className="text-[1.4rem] font-bold tracking-tight text-brand-800">{name}</span>
    </span>
  );
}
