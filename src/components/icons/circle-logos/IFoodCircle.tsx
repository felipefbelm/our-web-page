import ifoodLogo from "@/assets/brand-logos/ifood.png";

export const IFoodCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <img src={ifoodLogo} alt="iFood" className={`${className} object-contain`} />
);

export default IFoodCircle;
