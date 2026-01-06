import etoroLogo from "@/assets/brand-logos/etoro.png";

export const EtoroCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <img 
    src={etoroLogo} 
    alt="eToro" 
    className={`${className} rounded-full object-cover`}
  />
);

export default EtoroCircle;
