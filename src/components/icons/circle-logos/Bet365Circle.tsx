import bet365Logo from "@/assets/brand-logos/bet365.webp";

export const Bet365Circle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <img 
    src={bet365Logo} 
    alt="Bet365" 
    className={`${className} rounded-full object-cover`}
  />
);

export default Bet365Circle;
