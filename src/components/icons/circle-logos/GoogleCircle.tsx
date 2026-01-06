import googleLogo from "@/assets/brand-logos/google.png";

export const GoogleCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <img 
    src={googleLogo} 
    alt="Google" 
    className={`${className} rounded-full object-cover`}
  />
);

export default GoogleCircle;
