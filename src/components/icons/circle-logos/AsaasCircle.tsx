import asaasLogo from "@/assets/brand-logos/asaas.webp";

export const AsaasCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <img 
    src={asaasLogo} 
    alt="Asaas" 
    className={`${className} rounded-full object-cover`}
  />
);

export default AsaasCircle;
