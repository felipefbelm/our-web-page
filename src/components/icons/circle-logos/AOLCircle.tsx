import aolLogo from "@/assets/brand-logos/aol.webp";

export const AOLCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <img 
    src={aolLogo} 
    alt="AOL" 
    className={`${className} rounded-full object-cover`}
  />
);

export default AOLCircle;
