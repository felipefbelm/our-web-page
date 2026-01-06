export const ShellBoxCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="24" fill="#FFD500" />
    <path
      fill="#DD1D21"
      d="M24 14c-5.52 0-10 4.48-10 10s4.48 10 10 10 10-4.48 10-10-4.48-10-10-10zm0 2c4.42 0 8 3.58 8 8s-3.58 8-8 8-8-3.58-8-8 3.58-8 8-8z"
    />
    <path
      fill="#DD1D21"
      d="M24 18v12l6-6-6-6z"
    />
  </svg>
);

export default ShellBoxCircle;
