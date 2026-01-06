export const ItauCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="24" fill="#EC7000" />
    <text x="11" y="31" fontFamily="Arial, sans-serif" fontWeight="bold" fontSize="14" fill="#003087">itaú</text>
  </svg>
);

export default ItauCircle;
