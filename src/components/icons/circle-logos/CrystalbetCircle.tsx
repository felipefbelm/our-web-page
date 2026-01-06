import crystalbetLogo from "@/assets/brand-logos/crystalbet.png";

export const CrystalbetCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <img 
    src={crystalbetLogo} 
    alt="Crystalbet" 
    className={`${className} rounded-full object-cover`}
  />
);

export default CrystalbetCircle;
