export const PanvelCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="24" fill="#0066B3" />
    <text x="6" y="29" fontFamily="Arial, sans-serif" fontWeight="bold" fontSize="10" fill="#FFFFFF">Panvel</text>
  </svg>
);

export default PanvelCircle;
