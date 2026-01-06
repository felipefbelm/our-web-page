export const SupercellCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="24" fill="#49BF00" />
    <path
      fill="#FFFFFF"
      d="M18 20h12v2H18v-2zm0 4h12v2H18v-2zm0 4h8v2h-8v-2z"
    />
  </svg>
);

export default SupercellCircle;
