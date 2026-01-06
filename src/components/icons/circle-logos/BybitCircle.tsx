import bybitLogo from "@/assets/brand-logos/bybit.png";

export const BybitCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <img 
    src={bybitLogo} 
    alt="Bybit" 
    className={`${className} rounded-full object-cover`}
  />
);

export default BybitCircle;
