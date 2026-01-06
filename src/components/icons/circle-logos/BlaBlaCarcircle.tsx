import blablacarLogo from "@/assets/brand-logos/blablacar.png";

export const BlaBlaCarcircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <img 
    src={blablacarLogo} 
    alt="BlaBlaCar" 
    className={`${className} rounded-full object-cover`}
  />
);

export default BlaBlaCarcircle;
