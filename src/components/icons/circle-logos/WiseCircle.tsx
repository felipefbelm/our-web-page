export const WiseCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="24" fill="#9FE870" />
    <path
      fill="#163300"
      d="M14 20h4l2 8 4-8h4l-6 12h-4l-4-12zm14 0h4l2 8 4-8h4l-6 12h-4l-4-12z"
    />
  </svg>
);

export default WiseCircle;
