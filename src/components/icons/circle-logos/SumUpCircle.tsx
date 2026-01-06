export const SumUpCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="24" fill="#1A1F71" />
    <text x="5" y="30" fontFamily="Arial, sans-serif" fontWeight="bold" fontSize="11" fill="#FFFFFF">SumUp</text>
  </svg>
);

export default SumUpCircle;
