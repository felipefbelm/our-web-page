export const NaoMePerturbeCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="24" fill="#F44336" />
    <circle cx="24" cy="24" r="8" fill="#FFFFFF" />
    <rect x="18" y="22" width="12" height="4" fill="#F44336" />
  </svg>
);

export default NaoMePerturbeCircle;
