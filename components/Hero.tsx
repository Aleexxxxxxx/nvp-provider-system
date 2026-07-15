import Link from "next/link";
import { Gauge, Router, Wifi, Wrench } from "lucide-react";

export default function Hero() {
  return (
    <section className="hero-section">
      <div className="hero-copy">
        <div className="hero-badge">
          <span className="hero-dot" />
          Fast. Reliable. Connected.
        </div>

        <h1>
          Internet that moves
          <span>at your speed.</span>
        </h1>

        <p>
          Apply for a new fiber installation, explore affordable monthly plans,
          report connection issues, and track your request through one seamless
          platform.
        </p>

        <div className="hero-actions">
          <Link href="/installation" className="primary-action">
            Request Installation
            <span>→</span>
          </Link>

          <Link href="/troubleshoot" className="secondary-action">
            <Wrench size={18} />
            Report Internet Issue
          </Link>
        </div>

        <div className="hero-stats">
          <div>
            <strong>99.9%</strong>
            <span>Network uptime</span>
          </div>

          <div>
            <strong>24/7</strong>
            <span>Customer support</span>
          </div>

          <div>
            <strong>Fast</strong>
            <span>Installation process</span>
          </div>
        </div>
      </div>

      <div className="hero-device glass">
        <div className="network-circle circle-large">
          <div className="network-circle circle-medium">
            <div className="network-circle circle-small">
              <div className="router-box">
                <Router size={52} />
                <small>NVP Fiber</small>
              </div>
            </div>
          </div>
        </div>

        <div className="speed-floating glass">
          <Gauge size={24} />

          <div>
            <small>Available speed</small>
            <strong>300 Mbps</strong>
          </div>
        </div>

        <div className="status-floating glass">
          <span className="status-dot" />
          Network is stable
        </div>

        <div className="wifi-floating">
          <Wifi size={21} />
        </div>
      </div>
    </section>
  );
}