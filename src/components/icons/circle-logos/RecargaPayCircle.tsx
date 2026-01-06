export const RecargaPayCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="24" fill="#00D959" />
    <path
      fill="#FFFFFF"
      d="M24 14c-5.52 0-10 4.48-10 10s4.48 10 10 10 10-4.48 10-10-4.48-10-10-10zm0 17v-3h-4v-8h4v-3l5 7-5 7z"
    />
  </svg>
);

export default RecargaPayCircle;
