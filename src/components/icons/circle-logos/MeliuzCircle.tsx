export const MeliuzCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="24" fill="#E5156B" />
    <path
      fill="#FFFFFF"
      d="M18 18v12h3v-8l3 8h3v-12h-3v8l-3-8h-3z"
    />
  </svg>
);

export default MeliuzCircle;
