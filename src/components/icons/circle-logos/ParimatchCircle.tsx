export const ParimatchCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="24" fill="#FFE600" />
    <text x="12" y="29" fontFamily="Arial, sans-serif" fontWeight="bold" fontSize="8" fill="#000000">PM</text>
  </svg>
);

export default ParimatchCircle;
