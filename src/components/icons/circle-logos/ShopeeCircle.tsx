import shopeeLogo from "@/assets/brand-logos/shopee.png";

export const ShopeeCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <img src={shopeeLogo} alt="Shopee" className={`${className} object-contain`} />
);

export default ShopeeCircle;
