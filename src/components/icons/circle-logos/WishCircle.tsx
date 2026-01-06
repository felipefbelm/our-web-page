export const WishCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="24" fill="#2FB7EC" />
    <text x="9" y="30" fontFamily="Arial, sans-serif" fontWeight="bold" fontSize="12" fill="#FFFFFF">Wish</text>
  </svg>
);

export default WishCircle;
