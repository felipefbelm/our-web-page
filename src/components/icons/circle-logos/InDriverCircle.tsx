export const InDriverCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="24" fill="#C6F734" />
    <path
      fill="#000000"
      d="M16 20h16v2H16v-2zm0 4h12v2H16v-2zm0 4h8v2H16v-2z"
    />
  </svg>
);

export default InDriverCircle;
