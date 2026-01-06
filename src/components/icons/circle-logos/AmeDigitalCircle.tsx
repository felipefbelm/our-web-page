import ameDigitalLogo from "@/assets/brand-logos/amedigital.jpg";

export const AmeDigitalCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <img 
    src={ameDigitalLogo} 
    alt="Ame Digital" 
    className={`${className} rounded-full object-cover`}
  />
);

export default AmeDigitalCircle;
