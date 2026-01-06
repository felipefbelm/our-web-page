import amazonLogo from "@/assets/brand-logos/amazon.jpeg";

export const AmazonCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <img 
    src={amazonLogo} 
    alt="Amazon" 
    className={`${className} rounded-full object-cover`}
  />
);

export default AmazonCircle;
