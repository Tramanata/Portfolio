import ArrowIcon from "../ArrowIcon";

function BrandLogo({ brand }) {
  if (brand === "strava") {
    return (
      <svg
        className="health-brand-logo"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M10.4 3L4.5 14.4h3.5l2.4-4.7 2.4 4.7h3.5L10.4 3z"
          fill="#FC4C02"
        />
        <path
          d="M15.1 14.4l-1.9 3.7-1.9-3.7H8.6L13.2 21l4.6-6.6h-2.7z"
          fill="#FC4C02"
          opacity="0.65"
        />
      </svg>
    );
  }

  if (brand === "alltrails") {
    return (
      <svg
        className="health-brand-logo"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M2.5 18.5L9.2 7.2a1.1 1.1 0 0 1 1.9 0l2.8 4.8 1.9-3a1.1 1.1 0 0 1 1.9 0l3.8 6.4c.4.7-.1 1.6-.9 1.6H3.4c-.8 0-1.3-.9-.9-1.5z"
          fill="#3E7C17"
        />
        <path
          d="M9.6 18.5c1.6-1.8 3.2-2.6 5.2-2.8-1.4 1-2.2 1.9-2.7 2.8H9.6z"
          fill="#fbf8f2"
        />
      </svg>
    );
  }

  // Kaya Climb official geometric mark (square frame with off-center vertex rays to all 4 corners)
  return (
    <svg
      className="health-brand-logo"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="3.2"
        y="3.2"
        width="17.6"
        height="17.6"
        stroke="#111111"
        strokeWidth="2.4"
        strokeLinejoin="miter"
      />
      <path
        d="M3.2 3.2L9.4 9.8M3.2 20.8L9.4 9.8M20.8 3.2L9.4 9.8M20.8 20.8L9.4 9.8"
        stroke="#111111"
        strokeWidth="2.3"
        strokeLinecap="square"
      />
    </svg>
  );
}

export default function ProfileLink({ brand, label, href }) {
  return (
    <a
      className="health-profile-link"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
    >
      <BrandLogo brand={brand} />
      <span>{label}</span>
      <ArrowIcon direction="up-right" size={12} className="health-profile-arrow" />
    </a>
  );
}
