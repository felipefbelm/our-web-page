export const OLXCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="24" fill="#6E0AD6" />
    <text x="10" y="31" fontFamily="Arial, sans-serif" fontWeight="bold" fontSize="16" fill="#FFFFFF">OLX</text>
  </svg>
);

export default OLXCircle;
