import boletomovilLogo from "@/assets/brand-logos/boletomovil.png";

export const BoletomovilCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <img 
    src={boletomovilLogo} 
    alt="Boletomovil" 
    className={`${className} rounded-full object-cover`}
  />
);

export default BoletomovilCircle;
