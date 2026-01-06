export const VoltzCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="24" fill="#FFD600" />
    <path
      fill="#000000"
      d="M20 14l-4 16h6l-2 6 10-12h-6l4-10h-8z"
    />
  </svg>
);

export default VoltzCircle;
