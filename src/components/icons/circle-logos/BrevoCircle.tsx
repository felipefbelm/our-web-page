import brevoLogo from "@/assets/brand-logos/brevo.png";

export const BrevoCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <img 
    src={brevoLogo} 
    alt="Brevo" 
    className={`${className} rounded-full object-cover`}
  />
);

export default BrevoCircle;
