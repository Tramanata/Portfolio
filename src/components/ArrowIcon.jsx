export default function ArrowIcon({
  direction = "up-right",
  size = 13,
  className = "",
}) {
  let path = "M7 17L17 7M9 7h8v8"; // up-right

  if (direction === "left") {
    path = "M15 6l-6 6 6 6";
  } else if (direction === "right") {
    path = "M9 6l6 6-6 6";
  } else if (direction === "up") {
    path = "M6 15l6-6 6 6";
  } else if (direction === "down") {
    path = "M6 9l6 6 6-6";
  }

  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ display: "inline-block", verticalAlign: "-0.15em", flexShrink: 0 }}
    >
      <path d={path} />
    </svg>
  );
}
