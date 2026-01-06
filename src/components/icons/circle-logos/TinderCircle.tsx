import tinderLogo from "@/assets/brand-logos/tinder.png";

export const TinderCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <img src={tinderLogo} alt="Tinder" className={`${className} object-contain rounded-full`} />
);

export default TinderCircle;
