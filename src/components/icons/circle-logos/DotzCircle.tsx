import dotzLogo from "@/assets/brand-logos/dotz.png";

export const DotzCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <img 
    src={dotzLogo} 
    alt="Dotz" 
    className={`${className} rounded-full object-cover`}
  />
);

export default DotzCircle;
