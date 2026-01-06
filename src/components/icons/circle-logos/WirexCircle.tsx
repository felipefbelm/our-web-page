export const WirexCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="24" fill="#00C6FA" />
    <path
      fill="#FFFFFF"
      d="M14 18l3 12h2l2.5-8 2.5 8h2l3-12h-3l-1.5 7-2.5-7h-2l-2.5 7-1.5-7h-3z"
    />
  </svg>
);

export default WirexCircle;
