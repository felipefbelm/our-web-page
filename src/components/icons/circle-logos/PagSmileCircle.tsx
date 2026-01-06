export const PagSmileCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="24" fill="#FF6B00" />
    <circle cx="24" cy="24" r="8" fill="#FFFFFF" />
    <circle cx="21" cy="22" r="1.5" fill="#FF6B00" />
    <circle cx="27" cy="22" r="1.5" fill="#FF6B00" />
    <path
      fill="#FF6B00"
      d="M20 26c0 2.21 1.79 4 4 4s4-1.79 4-4h-8z"
    />
  </svg>
);

export default PagSmileCircle;
