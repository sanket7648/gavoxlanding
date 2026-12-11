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
        className={`${s.image} object-contain drop-shadow-[0_0_18px_rgba(0,165,165,0.18)]`}
      />
    </span>
  );
}
