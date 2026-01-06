export const KwaiCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="24" fill="#FF6719" />
    <path
      fill="#FFFFFF"
      d="M18 16v16h3v-6l6 6h4l-7-7 6-9h-4l-5 7v-7h-3z"
    />
  </svg>
);

export default KwaiCircle;
