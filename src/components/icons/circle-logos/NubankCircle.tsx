export const NubankCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="24" fill="#820AD1" />
    <path
      fill="#FFFFFF"
      d="M18 16v9.5c0 3.31 2.69 6 6 6s6-2.69 6-6V16h-3v9.5c0 1.66-1.34 3-3 3s-3-1.34-3-3V16h-3z"
    />
    <path
      fill="#FFFFFF"
      d="M24 13c-6.07 0-11 4.93-11 11s4.93 11 11 11 11-4.93 11-11-4.93-11-11-11zm0 19.5c-4.69 0-8.5-3.81-8.5-8.5s3.81-8.5 8.5-8.5 8.5 3.81 8.5 8.5-3.81 8.5-8.5 8.5z"
    />
  </svg>
);

export default NubankCircle;
