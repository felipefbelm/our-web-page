export const TwitterCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="24" fill="#000000" />
    <path
      fill="#FFFFFF"
      d="M27.1 15h3.43l-7.5 8.57L32 33h-6.9l-5.4-7.07L13.5 33H10l8.02-9.17L9.5 15h7.08l4.9 6.47L27.1 15zm-1.2 16.18h1.9L17.2 16.96h-2.04l10.74 14.22z"
    />
  </svg>
);

export default TwitterCircle;
