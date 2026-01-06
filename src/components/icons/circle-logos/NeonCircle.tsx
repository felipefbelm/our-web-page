export const NeonCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="24" fill="#00E6E0" />
    <text x="8" y="30" fontFamily="Arial, sans-serif" fontWeight="bold" fontSize="12" fill="#0046C0">neon</text>
  </svg>
);

export default NeonCircle;
