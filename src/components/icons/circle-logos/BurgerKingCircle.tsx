export const BurgerKingCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="24" fill="#D62300" />
    <ellipse cx="24" cy="20" rx="10" ry="3" fill="#FFB217" />
    <rect x="14" y="22" width="20" height="4" fill="#6B3F1D" />
    <ellipse cx="24" cy="28" rx="10" ry="3" fill="#FFB217" />
  </svg>
);

export default BurgerKingCircle;
