export const UltragasCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="24" fill="#FF6600" />
    <path
      fill="#FFFFFF"
      d="M24 14c-5.52 0-10 4.48-10 10s4.48 10 10 10 10-4.48 10-10-4.48-10-10-10zm0 3c3.87 0 7 3.13 7 7 0 2.5-1.32 4.69-3.3 5.93l-3.7-5.93 3.7-5.93c-.88-.3-1.81-.47-2.76-.53-.31.53-3.64 5.83-3.64 5.83s3.33 5.3 3.64 5.83c.95-.06 1.88-.23 2.76-.53l-3.7-5.93 3.7-5.93c-1.98 1.24-3.3 3.43-3.3 5.93z"
    />
  </svg>
);

export default UltragasCircle;
