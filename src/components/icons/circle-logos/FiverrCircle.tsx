import fiverrLogo from "@/assets/brand-logos/fiverr.png";

export const FiverrCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <img 
    src={fiverrLogo} 
    alt="Fiverr" 
    className={`${className} rounded-full object-cover`}
  />
);

export default FiverrCircle;
