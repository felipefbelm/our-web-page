import fun3Logo from "@/assets/brand-logos/3fun.webp";

export const Fun3Circle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <img 
    src={fun3Logo} 
    alt="3Fun" 
    className={`${className} rounded-full object-cover`}
  />
);

export default Fun3Circle;
