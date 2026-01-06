import apostaGanhaLogo from "@/assets/brand-logos/apostaganha.png";

export const ApostaGanhaCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <img 
    src={apostaGanhaLogo} 
    alt="Aposta Ganha" 
    className={`${className} rounded-full object-cover`}
  />
);

export default ApostaGanhaCircle;
