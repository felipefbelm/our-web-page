import familhaoLogo from "@/assets/brand-logos/familhao.png";

export const FamilhaoCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <img 
    src={familhaoLogo} 
    alt="Familhão" 
    className={`${className} rounded-full object-cover`}
  />
);

export default FamilhaoCircle;
