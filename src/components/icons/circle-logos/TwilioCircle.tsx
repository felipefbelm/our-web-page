export const TwilioCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="24" fill="#F22F46" />
    <path
      fill="#FFFFFF"
      d="M24 12c-6.63 0-12 5.37-12 12s5.37 12 12 12 12-5.37 12-12-5.37-12-12-12zm0 21c-4.97 0-9-4.03-9-9s4.03-9 9-9 9 4.03 9 9-4.03 9-9 9z"
    />
    <circle cx="20" cy="20" r="2.5" fill="#FFFFFF" />
    <circle cx="28" cy="20" r="2.5" fill="#FFFFFF" />
    <circle cx="20" cy="28" r="2.5" fill="#FFFFFF" />
    <circle cx="28" cy="28" r="2.5" fill="#FFFFFF" />
  </svg>
);

export default TwilioCircle;
