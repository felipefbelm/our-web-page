export const AutodeskCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="24" fill="#000000" />
    <path
      fill="#FFFFFF"
      d="M14 32l10-18 10 18H14zm10-12l-4 8h8l-4-8z"
    />
  </svg>
);

export default AutodeskCircle;
