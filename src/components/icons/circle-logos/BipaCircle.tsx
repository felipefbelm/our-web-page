import bipaLogo from "@/assets/brand-logos/bipa.webp";

export const BipaCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <img 
    src={bipaLogo} 
    alt="Bipa" 
    className={`${className} rounded-full object-cover`}
  />
);

export default BipaCircle;
