export const LinkedInCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="24" fill="#0A66C2" />
    <path
      fill="#FFFFFF"
      d="M17.5 14c-1.93 0-3.5 1.57-3.5 3.5s1.57 3.5 3.5 3.5 3.5-1.57 3.5-3.5-1.57-3.5-3.5-3.5zM14.5 23h6v14h-6V23zm10 0h5.75v1.91h.08c.8-1.52 2.76-3.11 5.67-3.11 6.07 0 7.19 3.99 7.19 9.19V37h-6v-5.36c0-1.28-.02-2.92-1.78-2.92-1.78 0-2.05 1.39-2.05 2.83V37h-6V23h-2.86z"
    />
  </svg>
);

export default LinkedInCircle;
