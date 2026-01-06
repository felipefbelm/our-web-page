import badooLogo from "@/assets/brand-logos/badoo.webp";

export const BadooCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <img 
    src={badooLogo} 
    alt="Badoo" 
    className={`${className} rounded-full object-cover`}
  />
);

export default BadooCircle;
