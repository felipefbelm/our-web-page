import coronaLogo from "@/assets/brand-logos/corona.png";

export const CoronaCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <img 
    src={coronaLogo} 
    alt="Corona" 
    className={`${className} rounded-full object-cover`}
  />
);

export default CoronaCircle;
