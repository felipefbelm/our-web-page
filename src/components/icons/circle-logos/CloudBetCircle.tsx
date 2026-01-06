import cloudbetLogo from "@/assets/brand-logos/cloudbet.png";

export const CloudBetCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <img 
    src={cloudbetLogo} 
    alt="CloudBet" 
    className={`${className} rounded-full object-cover`}
  />
);

export default CloudBetCircle;
