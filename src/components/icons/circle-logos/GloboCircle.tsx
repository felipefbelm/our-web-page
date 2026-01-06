export const GloboCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="24" fill="#FFFFFF" />
    <circle cx="24" cy="24" r="10" fill="none" stroke="#E6001D" strokeWidth="3" />
    <circle cx="24" cy="24" r="5" fill="none" stroke="#0099DD" strokeWidth="2" />
  </svg>
);

export default GloboCircle;
