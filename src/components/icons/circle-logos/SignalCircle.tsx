export const SignalCircle = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="24" fill="#3A76F0" />
    <path
      fill="#FFFFFF"
      d="M24 12c-6.63 0-12 5.37-12 12 0 2.12.55 4.11 1.51 5.84l-1.4 5.05 5.2-1.36A11.93 11.93 0 0024 36c6.63 0 12-5.37 12-12s-5.37-12-12-12zm0 21.5c-1.77 0-3.44-.46-4.89-1.27l-.35-.21-3.57.93.95-3.48-.23-.36A9.42 9.42 0 0114.5 24c0-5.24 4.26-9.5 9.5-9.5s9.5 4.26 9.5 9.5-4.26 9.5-9.5 9.5z"
    />
  </svg>
);

export default SignalCircle;
