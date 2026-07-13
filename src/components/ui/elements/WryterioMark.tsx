interface WryterioMarkProps {
  size?: number;
  color?: string;
}

export function WryterioMark({ size = 18, color = 'currentColor' }: WryterioMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
      style={{ flexShrink: 0 }}
    >
      <rect x="7.25" y="2.75" width="9.5" height="2.75" rx="0.75" fill={color} />
      <path
        d="M7.25 5.5H16.75L20.35 10.65L14.55 16.95L12 20.25L9.45 16.95L3.65 10.65L7.25 5.5Z"
        fill={color}
      />
    </svg>
  );
}
