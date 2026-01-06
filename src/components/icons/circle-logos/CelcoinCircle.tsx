import celcoinLogo from "@/assets/brand-logos/celcoin.png";

export const CelcoinCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <img 
    src={celcoinLogo} 
    alt="Celcoin" 
    className={`${className} rounded-full object-cover`}
  />
);

export default CelcoinCircle;
