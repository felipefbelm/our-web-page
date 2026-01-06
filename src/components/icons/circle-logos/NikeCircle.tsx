export const NikeCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="24" fill="#000000" />
    <path
      fill="#FFFFFF"
      d="M13 28c2.5-1.5 5.5-2.5 8.5-3.5s6-2 9-2.5c1.5-.25 3-.5 4.5-.5 1 0 2 .25 2.5.75s.5 1.25 0 2c-.5.75-1.5 1.5-3 2.25-1.5.75-3.5 1.5-5.5 2.25s-4.5 1.5-6.5 2-3.5.75-5 .75c-1 0-2-.25-2.5-.75s-.5-1 0-1.5.75-.75 1.5-1c.5-.25 1-.25 1.5-.25"
    />
  </svg>
);

export default NikeCircle;
