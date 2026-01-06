export const WinmastersCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="24" fill="#1A237E" />
    <text x="11" y="29" fontFamily="Arial, sans-serif" fontWeight="bold" fontSize="8" fill="#FFD700">WIN</text>
  </svg>
);

export default WinmastersCircle;
