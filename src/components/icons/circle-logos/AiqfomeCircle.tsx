import aiqfomeLogo from "@/assets/brand-logos/aiqfome.png";

export const AiqfomeCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <img 
    src={aiqfomeLogo} 
    alt="Aiqfome" 
    className={`${className} rounded-full object-cover`}
  />
);

export default AiqfomeCircle;
