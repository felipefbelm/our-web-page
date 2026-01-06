export const NetflixCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="24" fill="#E50914" />
    <path
      fill="#FFFFFF"
      d="M19.5 14h3.5l5 12v-12h3v20h-3.5l-5-12v12h-3V14z"
    />
  </svg>
);

export default NetflixCircle;
