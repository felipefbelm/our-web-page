export const PagBankCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="24" fill="#00A859" />
    <path
      fill="#FFFFFF"
      d="M18 16h6c2.76 0 5 2.24 5 5s-2.24 5-5 5h-3v6h-3V16zm3 7h3c1.1 0 2-.9 2-2s-.9-2-2-2h-3v4z"
    />
  </svg>
);

export default PagBankCircle;
