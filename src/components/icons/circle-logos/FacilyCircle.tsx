import facilyLogo from "@/assets/brand-logos/facily.png";

export const FacilyCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <img 
    src={facilyLogo} 
    alt="Facily" 
    className={`${className} rounded-full object-cover`}
  />
);

export default FacilyCircle;
