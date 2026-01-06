export const CasinoCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="24" fill="#1A1A2E" />
    <path
      fill="#FFD700"
      d="M24 14l2.5 5 5.5.8-4 3.9.9 5.3-4.9-2.6-4.9 2.6.9-5.3-4-3.9 5.5-.8 2.5-5z"
    />
    <circle cx="18" cy="32" r="3" fill="#FF0000" />
    <circle cx="30" cy="32" r="3" fill="#000000" />
  </svg>
);

export default CasinoCircle;
