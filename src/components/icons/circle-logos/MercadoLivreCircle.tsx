export const MercadoLivreCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="24" fill="#FFE600" />
    <path
      fill="#2D3277"
      d="M24 13c-6.07 0-11 4.93-11 11s4.93 11 11 11 11-4.93 11-11-4.93-11-11-11zm0 19c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8z"
    />
    <path
      fill="#2D3277"
      d="M24 17c-3.87 0-7 3.13-7 7s3.13 7 7 7 7-3.13 7-7-3.13-7-7-7zm0 11c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4z"
    />
    <ellipse cx="21" cy="23" rx="1.5" ry="2" fill="#2D3277" />
    <ellipse cx="27" cy="23" rx="1.5" ry="2" fill="#2D3277" />
  </svg>
);

export default MercadoLivreCircle;
