export const YahooCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="24" fill="#6001D2" />
    <path
      fill="#FFFFFF"
      d="M14 16h5l4 8 4-8h5l-7 12v6h-4v-6l-7-12zm19 0h4v18h-4V16z"
    />
  </svg>
);

export default YahooCircle;
