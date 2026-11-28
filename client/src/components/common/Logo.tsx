export function Logo() {
  return (
    <svg
      role="img"
      aria-label="TalentTrack logo"
      viewBox="0 0 64 64"
      className="h-10 w-10"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="talenttrack-logo-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#22c55e" />
          <stop offset="100%" stopColor="#14b8a6" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="30" fill="url(#talenttrack-logo-gradient)" opacity="0.2" />
      <path
        d="M20 24h24v8h-8v16h-8V32h-8v-8Z"
        fill="#fff"
      />
      <path
        d="M16 44c7-10 19-16 28-16"
        stroke="#14b8a6"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  )
}
