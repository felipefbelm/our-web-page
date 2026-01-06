import enebaLogo from "@/assets/brand-logos/eneba.png";

export const EnebaCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <img 
    src={enebaLogo} 
    alt="Eneba" 
    className={`${className} rounded-full object-cover`}
  />
);

export default EnebaCircle;
