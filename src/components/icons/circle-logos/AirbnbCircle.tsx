import airbnbLogo from "@/assets/brand-logos/airbnb.jpg";

export const AirbnbCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <img 
    src={airbnbLogo} 
    alt="Airbnb" 
    className={`${className} rounded-full object-cover`}
  />
);

export default AirbnbCircle;
