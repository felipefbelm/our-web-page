import bitsoLogo from "@/assets/brand-logos/bitso.png";

export const BitsoCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <img 
    src={bitsoLogo} 
    alt="Bitso" 
    className={`${className} rounded-full object-cover`}
  />
);

export default BitsoCircle;
