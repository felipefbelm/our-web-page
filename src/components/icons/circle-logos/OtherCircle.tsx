export const OtherCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="24" fill="#607D8B" />
    <circle cx="18" cy="24" r="3" fill="#FFFFFF" />
    <circle cx="30" cy="24" r="3" fill="#FFFFFF" />
    <circle cx="24" cy="24" r="3" fill="#FFFFFF" />
  </svg>
);

export default OtherCircle;
