import claudeLogo from "@/assets/brand-logos/claude.png";

export const ClaudeCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <img 
    src={claudeLogo} 
    alt="Claude" 
    className={`${className} rounded-full object-cover`}
  />
);

export default ClaudeCircle;
