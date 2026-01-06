import agibankLogo from "@/assets/brand-logos/agibank.png";

export const AgibankCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <img 
    src={agibankLogo} 
    alt="Agibank" 
    className={`${className} rounded-full object-cover`}
  />
);

export default AgibankCircle;
