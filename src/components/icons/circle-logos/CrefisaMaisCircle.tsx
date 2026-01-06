import crefisaLogo from "@/assets/brand-logos/crefisa.png";

export const CrefisaMaisCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <img 
    src={crefisaLogo} 
    alt="Crefisa" 
    className={`${className} rounded-full object-cover`}
  />
);

export default CrefisaMaisCircle;
