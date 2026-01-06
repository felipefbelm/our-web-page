export const GrindrCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="24" fill="#F3C52B" />
    <path
      fill="#000000"
      d="M24 12c-6.63 0-12 5.37-12 12s5.37 12 12 12 12-5.37 12-12-5.37-12-12-12zm-4 8c1.1 0 2 .9 2 2s-.9 2-2 2-2-.9-2-2 .9-2 2-2zm8 0c1.1 0 2 .9 2 2s-.9 2-2 2-2-.9-2-2 .9-2 2-2zm-8.5 6h9c.28 0 .5.22.5.5 0 2.49-2.01 4.5-4.5 4.5h-.5c-2.49 0-4.5-2.01-4.5-4.5 0-.28.22-.5.5-.5z"
    />
  </svg>
);

export default GrindrCircle;
