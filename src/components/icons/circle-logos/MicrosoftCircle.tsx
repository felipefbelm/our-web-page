export const MicrosoftCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="24" fill="#FFFFFF" />
    <rect x="14" y="14" width="9" height="9" fill="#F25022" />
    <rect x="25" y="14" width="9" height="9" fill="#7FBA00" />
    <rect x="14" y="25" width="9" height="9" fill="#00A4EF" />
    <rect x="25" y="25" width="9" height="9" fill="#FFB900" />
  </svg>
);

export default MicrosoftCircle;
