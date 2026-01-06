import uberLogo from "@/assets/brand-logos/uber.png";

export const UberCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <img src={uberLogo} alt="Uber" className={`${className} object-contain rounded-md`} />
);

export default UberCircle;
