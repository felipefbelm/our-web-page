import enjoeiLogo from "@/assets/brand-logos/enjoei.png";

export const EnjoeCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <img 
    src={enjoeiLogo} 
    alt="Enjoei" 
    className={`${className} rounded-full object-cover`}
  />
);

export default EnjoeCircle;
