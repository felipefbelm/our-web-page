export const AstropayCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="24" fill="#00245D" />
    <path
      fill="#FF7847"
      d="M24 14l-8 16h4l1.5-3h5l1.5 3h4l-8-16zm0 7l1.5 3h-3l1.5-3z"
    />
  </svg>
);

export default AstropayCircle;
