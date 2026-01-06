export const TelegramCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="24" fill="#26A5E4" />
    <path
      fill="#FFFFFF"
      d="M33.95 15.63l-3.89 18.34c-.29 1.29-.95 1.61-1.93.99l-5.33-3.93-2.57 2.47c-.28.28-.52.52-1.07.52l.38-5.42 9.85-8.9c.43-.38-.09-.59-.66-.21l-12.18 7.67-5.24-1.64c-1.14-.36-1.16-1.14.24-1.69l20.49-7.9c.95-.35 1.77.23 1.46 1.7l-.55-.01z"
    />
  </svg>
);

export default TelegramCircle;
