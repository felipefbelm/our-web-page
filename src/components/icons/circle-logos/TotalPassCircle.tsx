export const TotalPassCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="24" fill="#FF5722" />
    <text x="3" y="29" fontFamily="Arial, sans-serif" fontWeight="bold" fontSize="8" fill="#FFFFFF">TotalPass</text>
  </svg>
);

export default TotalPassCircle;
