import brahmaLogo from "@/assets/brand-logos/brahma.png";

export const BrahmaCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <img 
    src={brahmaLogo} 
    alt="Brahma" 
    className={`${className} rounded-full object-cover`}
  />
);

export default BrahmaCircle;
