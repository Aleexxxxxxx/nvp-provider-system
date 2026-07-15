import Link from "next/link";
import { Wifi } from "lucide-react";

export default function Navbar() {
  return (
    <header className="navbar glass">
      <Link href="/" className="brand">
        <span className="brand-logo">
          <Wifi size={22} />
        </span>

        <span className="brand-name">
          <strong>NVP Provider</strong>
          <small>Fiber Internet Services</small>
        </span>
      </Link>

      <nav className="nav-links">
        <Link href="/">Home</Link>
        <Link href="/#plans">Plans</Link>
        <Link href="/installation">Installation</Link>
        <Link href="/troubleshoot">Troubleshoot</Link>
      </nav>

      <Link href="/tracking" className="track-button">
        Track Request
      </Link>
    </header>
  );
}