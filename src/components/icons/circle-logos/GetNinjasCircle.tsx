export const GetNinjasCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="24" fill="#00B057" />
    <circle cx="24" cy="20" r="6" fill="#FFFFFF" />
    <rect x="18" y="26" width="12" height="8" rx="2" fill="#FFFFFF" />
  </svg>
);

export default GetNinjasCircle;
