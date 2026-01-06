import flipkartLogo from "@/assets/brand-logos/flipkart.png";

export const FlipkartCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <img 
    src={flipkartLogo} 
    alt="Flipkart" 
    className={`${className} rounded-full object-cover`}
  />
);

export default FlipkartCircle;
