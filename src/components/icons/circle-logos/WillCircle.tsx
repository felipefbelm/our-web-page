export const WillCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="24" fill="#000000" />
    <text x="11" y="31" fontFamily="Arial, sans-serif" fontWeight="bold" fontSize="12" fill="#FFFFFF">will</text>
  </svg>
);

export default WillCircle;
