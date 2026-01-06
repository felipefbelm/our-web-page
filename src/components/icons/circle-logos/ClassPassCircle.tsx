import classpassLogo from "@/assets/brand-logos/classpass.png";

export const ClassPassCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <img 
    src={classpassLogo} 
    alt="ClassPass" 
    className={`${className} rounded-full object-cover`}
  />
);

export default ClassPassCircle;
