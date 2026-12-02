export function WaterRippleBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Gentle ambient ocean surface gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(65% 45% at 15% 12%, rgba(185, 229, 245, 0.32) 0%, rgba(245, 251, 255, 0) 70%), radial-gradient(55% 45% at 88% 72%, rgba(215, 244, 234, 0.34) 0%, rgba(245, 251, 255, 0) 72%)',
        }}
      />

      {/* Concentric water surface ripple rings */}
      <div className="absolute -top-24 -right-24 h-96 w-96 sm:h-[30rem] sm:w-[30rem]">
        <div className="animate-water-ripple-ring absolute inset-0 rounded-full border border-[#91D5ED]/45" />
        <div className="animate-water-ripple-ring-delayed absolute inset-8 rounded-full border border-[#86D9BE]/40" />
      </div>

      <div className="absolute bottom-24 -left-24 h-80 w-80 sm:h-96 sm:w-96">
        <div className="animate-water-ripple-ring absolute inset-0 rounded-full border border-[#91D5ED]/35" />
        <div className="animate-water-ripple-ring-delayed absolute inset-10 rounded-full border border-[#B9E5F5]/45" />
      </div>

      {/* Layered gentle horizon waves */}
      <svg
        className="animate-water-wave-slow absolute bottom-0 left-[-10%] h-44 w-[125%] text-[#DDF3FC]/65 sm:h-60"
        viewBox="0 0 1440 240"
        preserveAspectRatio="none"
      >
        <path
          fill="currentColor"
          d="M0,128 C180,176 360,82 540,124 C720,166 900,90 1080,130 C1260,170 1350,144 1440,118 L1440,240 L0,240 Z"
        />
      </svg>

      <svg
        className="animate-water-wave absolute -bottom-2 left-[-5%] h-32 w-[120%] text-[#D7F4EA]/55 sm:h-44"
        viewBox="0 0 1440 180"
        preserveAspectRatio="none"
      >
        <path
          fill="currentColor"
          d="M0,96 C220,44 420,136 660,92 C900,48 1120,134 1440,78 L1440,180 L0,180 Z"
        />
      </svg>
    </div>
  );
}
