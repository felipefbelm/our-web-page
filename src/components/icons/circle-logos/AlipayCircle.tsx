import alipayLogo from "@/assets/brand-logos/alipay.png";

export const AlipayCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <img 
    src={alipayLogo} 
    alt="Alipay" 
    className={`${className} rounded-full object-cover`}
  />
);

export default AlipayCircle;
