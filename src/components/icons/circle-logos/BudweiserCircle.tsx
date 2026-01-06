export const BudweiserCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="24" fill="#C8102E" />
    <text x="10" y="29" fontFamily="Arial, sans-serif" fontWeight="bold" fontSize="9" fill="#FFFFFF">BUD</text>
  </svg>
);

export default BudweiserCircle;
