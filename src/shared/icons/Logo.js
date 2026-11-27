import logoUrl from "../assets/Logo.svg";

/**
 * Little Lemon Logo
 */
export default function Logo({ alt = "Little Lemon", className = "" }) {
  return <img src={logoUrl} alt={alt} className={className} />;
}
