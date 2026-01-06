export const YouTubeCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="24" fill="#FF0000" />
    <path
      fill="#FFFFFF"
      d="M33.58 19.14c-.24-.9-.95-1.61-1.85-1.85C30.18 17 24 17 24 17s-6.18 0-7.73.29c-.9.24-1.61.95-1.85 1.85C14.13 20.69 14.13 24 14.13 24s0 3.31.29 4.86c.24.9.95 1.61 1.85 1.85 1.55.29 7.73.29 7.73.29s6.18 0 7.73-.29c.9-.24 1.61-.95 1.85-1.85.29-1.55.29-4.86.29-4.86s0-3.31-.29-4.86zM22 27.5v-7l5.5 3.5-5.5 3.5z"
    />
  </svg>
);

export default YouTubeCircle;
