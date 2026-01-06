import bvLogo from "@/assets/brand-logos/bv.jpg";

export const BVCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <img 
    src={bvLogo} 
    alt="BV" 
    className={`${className} rounded-full object-cover`}
  />
);

export default BVCircle;
