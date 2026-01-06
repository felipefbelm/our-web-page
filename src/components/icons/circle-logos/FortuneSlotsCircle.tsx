export const FortuneSlotsCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="24" fill="#FFD700" />
    <text x="14" y="31" fontFamily="Arial, sans-serif" fontWeight="bold" fontSize="14" fill="#8B0000">$</text>
  </svg>
);

export default FortuneSlotsCircle;
