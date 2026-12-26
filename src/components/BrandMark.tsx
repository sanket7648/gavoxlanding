interface BrandMarkProps {
  size?: 'sm' | 'md' | 'lg';
}

const sizeMap = {
  sm: { image: 'h-9 w-auto' },
  md: { image: 'h-14 w-auto' },
  lg: { image: 'h-[66px] w-auto' },
};

export function BrandMark({ size = 'md' }: BrandMarkProps) {
  const s = sizeMap[size];

  return (
    <span className="inline-flex items-center">
      <img
        src="/Gavox_Global_Logo_with_Heart_Symbol.png"
        alt="Gavox Global"
        className={`${s.image} brand-mark-image-light object-contain drop-shadow-[0_0_18px_var(--brand-glow)]`}
      />
      <img
        src="/gavox_global_logo_dark.png"
        alt="Gavox Global"
        className={`${s.image} brand-mark-image-dark object-contain drop-shadow-[0_0_18px_var(--brand-glow)]`}
      />
    </span>
  );
}
