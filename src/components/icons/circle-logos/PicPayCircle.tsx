import picpayLogo from "@/assets/brand-logos/picpay.png";

export const PicPayCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <img src={picpayLogo} alt="PicPay" className={`${className} object-contain rounded-full`} />
);

export default PicPayCircle;
