import betmenLogo from "@/assets/brand-logos/betmen.webp";

export const BetMenCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <img 
    src={betmenLogo} 
    alt="BetMen" 
    className={`${className} rounded-full object-cover`}
  />
);

export default BetMenCircle;
