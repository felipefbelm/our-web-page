export const PotatoChatCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="24" fill="#FFB300" />
    <ellipse cx="24" cy="26" rx="8" ry="6" fill="#8B4513" />
    <circle cx="21" cy="24" r="1.5" fill="#4A2C2A" />
    <circle cx="27" cy="25" r="1.5" fill="#4A2C2A" />
  </svg>
);

export default PotatoChatCircle;
