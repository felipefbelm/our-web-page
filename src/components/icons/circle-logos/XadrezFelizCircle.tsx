export const XadrezFelizCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="24" fill="#4CAF50" />
    <path
      fill="#FFFFFF"
      d="M20 16v4h-4v4h4v8h4v-8h4v-4h-4v-4h-4z"
    />
  </svg>
);

export default XadrezFelizCircle;
