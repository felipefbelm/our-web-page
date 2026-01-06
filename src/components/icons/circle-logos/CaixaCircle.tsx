import caixaLogo from "@/assets/brand-logos/caixa.png";

export const CaixaCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <img 
    src={caixaLogo} 
    alt="Caixa" 
    className={`${className} rounded-full object-cover`}
  />
);

export default CaixaCircle;
