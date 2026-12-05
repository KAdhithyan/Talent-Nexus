import { Link } from "react-router-dom";

function Logo({ dark = false, size = "md", to = "/", showText = true }) {
  const boxSize = size === "sm" ? 28 : size === "lg" ? 36 : 32;
  const fontSize = size === "sm" ? 12 : size === "lg" ? 15 : 13;
  const textSize = size === "sm" ? 15 : size === "lg" ? 20 : 18;

  const content = (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "10px",
        textDecoration: "none",
      }}
    >
      <span
        style={{
          width: `${boxSize}px`,
          height: `${boxSize}px`,
          borderRadius: "8px",
          background: "#4F46E5",
          color: "#FFFFFF",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          fontWeight: 700,
          fontSize: `${fontSize}px`,
          letterSpacing: "-0.02em",
          flexShrink: 0,
        }}
      >
        tn
      </span>
      {showText && (
        <span
          style={{
            fontWeight: 700,
            fontSize: `${textSize}px`,
            letterSpacing: "-0.02em",
            color: dark ? "#FFFFFF" : "#111D35",
          }}
        >
          TalentNexus
        </span>
      )}
    </span>
  );

  if (to) {
    return (
      <Link to={to} style={{ textDecoration: "none", display: "inline-flex", alignItems: "center" }}>
        {content}
      </Link>
    );
  }

  return content;
}

export default Logo;
