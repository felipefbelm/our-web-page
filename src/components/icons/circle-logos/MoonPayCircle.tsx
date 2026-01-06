export const MoonPayCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="24" fill="#7B61FF" />
    <path
      fill="#FFFFFF"
      d="M24 14c-5.52 0-10 4.48-10 10s4.48 10 10 10c1.35 0 2.64-.27 3.82-.76-1.88-1.41-3.1-3.65-3.1-6.19 0-4.26 3.45-7.71 7.71-7.71.71 0 1.4.1 2.05.28C32.86 16.31 28.73 14 24 14z"
    />
  </svg>
);

export default MoonPayCircle;
