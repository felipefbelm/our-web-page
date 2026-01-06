export const MeSeemsCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="24" fill="#00BCD4" />
    <circle cx="24" cy="24" r="8" fill="#FFFFFF" />
    <circle cx="24" cy="24" r="4" fill="#00BCD4" />
  </svg>
);

export default MeSeemsCircle;
