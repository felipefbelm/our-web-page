export const RobloxCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="24" fill="#E2231A" />
    <path
      fill="#FFFFFF"
      d="M16 14l-2 20 18 2 2-20-18-2zm10 14h-4v-4h4v4z"
    />
  </svg>
);

export default RobloxCircle;
