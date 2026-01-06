export const SantanderCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="24" fill="#EC0000" />
    <path
      fill="#FFFFFF"
      d="M24 14c-5.52 0-10 4.48-10 10s4.48 10 10 10 10-4.48 10-10-4.48-10-10-10zm-4 14l4-8 4 8h-8z"
    />
  </svg>
);

export default SantanderCircle;
