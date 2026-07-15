"use client";

import Link from "next/link";
import "@/styles/troubleshoot.css";
import {
  ArrowLeft,
  CheckCircle2,
  CircleAlert,
  Gauge,
  ImageUp,
  Mail,
  MapPin,
  Phone,
  Router,
  SignalLow,
  Unplug,
  UserRound,
  Wifi,
  WifiOff,
  Wrench,
} from "lucide-react";
import { FormEvent, useState } from "react";
import "@/styles/troubleshoot.css";

const issues = [
  {
    value: "No Internet",
    label: "No Internet",
    description: "Connected to Wi-Fi but websites and apps do not load.",
    icon: WifiOff,
  },
  {
    value: "Slow Internet",
    label: "Slow Internet",
    description: "Browsing, streaming, or downloads are unusually slow.",
    icon: Gauge,
  },
  {
    value: "Red LOS",
    label: "Red LOS",
    description: "The LOS light on the modem or router is red or blinking.",
    icon: SignalLow,
  },
  {
    value: "Weak Wi-Fi",
    label: "Weak Wi-Fi",
    description: "The signal is weak in some rooms or frequently drops.",
    icon: Wifi,
  },
  {
    value: "Router Problem",
    label: "Router Problem",
    description: "The router has no power, unusual lights, or keeps restarting.",
    icon: Router,
  },
  {
    value: "Frequent Disconnection",
    label: "Frequent Disconnection",
    description: "The connection repeatedly disconnects and reconnects.",
    icon: Unplug,
  },
];

export default function TroubleshootPage() {
  const [selectedIssue, setSelectedIssue] = useState("No Internet");
  const [ticketNumber, setTicketNumber] = useState("");

async function handleSubmit(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();

  const form = event.currentTarget;
  const formData = new FormData(form);

  try {
    const response = await fetch("/api/troubleshoot", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        accountNumber: formData.get("accountNumber"),
        accountHolder: formData.get("accountHolder"),
        mobileNumber: formData.get("mobileNumber"),
        email:
          formData.get("email") ??
          formData.get("emailAddress") ??
          "",

        // Kini importante: gikan diretso sa React state
        issueType: selectedIssue,

        description:
          formData.get("description") ??
          formData.get("issueDescription"),
      }),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      const missing = data.missingFields
        ? Object.entries(data.missingFields)
            .filter(([, isMissing]) => isMissing)
            .map(([field]) => field)
            .join(", ")
        : "";

      throw new Error(
        missing
          ? `Missing fields: ${missing}`
          : data.message || "Unable to submit trouble ticket."
      );
    }

    setTicketNumber(data.referenceNumber);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Unable to submit trouble ticket.";

    console.error("Trouble ticket submission error:", error);
    alert(message);
  }
}

  if (ticketNumber) {
    return (
      <main className="trouble-page">
        <div className="trouble-orb trouble-orb-one" />
        <div className="trouble-orb trouble-orb-two" />

        <section className="trouble-success glass">
          <div className="trouble-success-icon">
            <CheckCircle2 size={42} />
          </div>

          <span className="trouble-eyebrow">Ticket submitted</span>
          <h1>Your internet issue has been recorded.</h1>

          <p>
            Save your ticket number. Our support team will review the report
            and contact you using the details you provided.
          </p>

          <div className="trouble-reference">
            <small>Ticket number</small>
            <strong>{ticketNumber}</strong>
          </div>

          <div className="trouble-success-actions">
            <Link href="/tracking" className="trouble-primary-button">
              Track ticket
            </Link>

            <Link href="/" className="trouble-secondary-button">
              Return home
            </Link>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="trouble-page">
      <div className="trouble-orb trouble-orb-one" />
      <div className="trouble-orb trouble-orb-two" />
      <div className="trouble-orb trouble-orb-three" />

      <div className="trouble-container">
        <Link href="/" className="trouble-back-link">
          <ArrowLeft size={17} />
          Back to home
        </Link>

        <section className="trouble-hero glass">
          <div>
            <span className="trouble-eyebrow">Technical support</span>
            <h1>Tell us what went wrong.</h1>
            <p>
              Select the issue, enter your account and contact details, then
              submit a trouble ticket for review.
            </p>

            <div className="trouble-hero-points">
              <span>
                <CheckCircle2 size={17} />
                24/7 ticket submission
              </span>

              <span>
                <CheckCircle2 size={17} />
                Easy request tracking
              </span>

              <span>
                <CheckCircle2 size={17} />
                Technician-ready details
              </span>
            </div>
          </div>

          <div className="trouble-hero-visual">
            <div className="trouble-ring trouble-ring-large">
              <div className="trouble-ring trouble-ring-small">
                <div className="trouble-tool-box">
                  <Wrench size={38} />
                  <small>NVP Support</small>
                </div>
              </div>
            </div>

            <div className="trouble-live-card glass">
              <span className="trouble-live-dot" />
              Support is online
            </div>
          </div>
        </section>

        <form className="trouble-form" onSubmit={handleSubmit}>
          <section className="trouble-card glass">
            <div className="trouble-section-heading">
              <span className="trouble-section-icon">
                <CircleAlert size={22} />
              </span>

              <div>
                <h2>Select the internet issue</h2>
                <p>Choose the option that best describes your concern.</p>
              </div>
            </div>

            <div className="issue-grid">
              {issues.map((issue) => {
                const Icon = issue.icon;
                const isActive = selectedIssue === issue.value;

                return (
                  <button
                    type="button"
                    key={issue.value}
                    className={`issue-card ${isActive ? "active" : ""}`}
                    onClick={() => setSelectedIssue(issue.value)}
                  >
                    <span className="issue-icon">
                      <Icon size={24} />
                    </span>

                    <span className="issue-copy">
                      <strong>{issue.label}</strong>
                      <small>{issue.description}</small>
                    </span>

                    <span className="issue-check">
                      {isActive ? "✓" : ""}
                    </span>
                  </button>
                );
              })}
            </div>

            <input type="hidden" name="issueType" value={selectedIssue} />
          </section>

          <section className="trouble-card glass">
            <div className="trouble-section-heading">
              <span className="trouble-section-icon red">
                <UserRound size={22} />
              </span>

              <div>
                <h2>Customer information</h2>
                <p>Enter the account holder and contact details.</p>
              </div>
            </div>

            <div className="trouble-form-grid">
              <label className="trouble-field">
                <span>Account number *</span>
                <div className="trouble-input">
                  <Router size={18} />
                  <input
                    type="text"
                    name="accountNumber"
                    placeholder="Enter account number"
                    required
                  />
                </div>
              </label>

              <label className="trouble-field">
                <span>Account holder name *</span>
                <div className="trouble-input">
                  <UserRound size={18} />
                  <input
                    type="text"
                    name="accountHolder"
                    placeholder="Juan Dela Cruz"
                    autoComplete="name"
                    required
                  />
                </div>
              </label>

              <label className="trouble-field">
                <span>Mobile number *</span>
                <div className="trouble-input">
                  <Phone size={18} />
                  <input
                    type="tel"
                    name="mobileNumber"
                    placeholder="09XXXXXXXXX"
                    pattern="09[0-9]{9}"
                    maxLength={11}
                    autoComplete="tel"
                    required
                  />
                </div>
              </label>

              <label className="trouble-field">
                <span>Email address</span>
                <div className="trouble-input">
                  <Mail size={18} />
                  <input
                    type="email"
                    name="email"
                    placeholder="customer@email.com"
                    autoComplete="email"
                  />
                </div>
              </label>

              <label className="trouble-field trouble-full-field">
                <span>Service address *</span>
                <div className="trouble-input">
                  <MapPin size={18} />
                  <input
                    type="text"
                    name="serviceAddress"
                    placeholder="House number, street, barangay, city, province"
                    required
                  />
                </div>
              </label>
            </div>
          </section>

          <section className="trouble-card glass">
            <div className="trouble-section-heading">
              <span className="trouble-section-icon">
                <Wrench size={22} />
              </span>

              <div>
                <h2>Issue details</h2>
                <p>Add details that can help our support team diagnose it.</p>
              </div>
            </div>

            <div className="trouble-form-grid">
              <label className="trouble-field trouble-full-field">
                <span>Describe the problem *</span>
                <div className="trouble-textarea">
                  <CircleAlert size={18} />
                  <textarea
                    name="description"
                    rows={5}
                    placeholder="When did the issue start? What lights are visible on the modem? What troubleshooting steps have you tried?"
                    required
                  />
                </div>
              </label>

              <label className="trouble-field">
                <span>When did it start? *</span>
                <div className="trouble-input">
                  <CircleAlert size={18} />
                  <input type="datetime-local" name="startedAt" required />
                </div>
              </label>

              <label className="trouble-field">
                <span>Preferred contact time</span>
                <div className="trouble-input">
                  <Phone size={18} />
                  <select name="contactTime" defaultValue="Anytime">
                    <option>Anytime</option>
                    <option>Morning</option>
                    <option>Afternoon</option>
                    <option>Evening</option>
                  </select>
                </div>
              </label>
            </div>
          </section>

          <section className="trouble-card glass">
            <div className="trouble-section-heading">
              <span className="trouble-section-icon red">
                <ImageUp size={22} />
              </span>

              <div>
                <h2>Upload a photo</h2>
                <p>Optional: upload the router lights or error message.</p>
              </div>
            </div>

            <label className="trouble-upload">
              <div className="trouble-upload-icon">
                <ImageUp size={29} />
              </div>

              <strong>Choose a photo or screenshot</strong>
              <span>JPG, PNG, or PDF — maximum 5 MB</span>

              <input
                type="file"
                name="issuePhoto"
                accept=".jpg,.jpeg,.png,.pdf"
              />
            </label>
          </section>

          <section className="trouble-consent glass">
            <label>
              <input type="checkbox" required />
              <span>
                I confirm that the information in this trouble report is
                accurate.
              </span>
            </label>

            <label>
              <input type="checkbox" required />
              <span>
                I authorize NVP Provider to contact me and use these details to
                process this support request.
              </span>
            </label>
          </section>

          <div className="trouble-submit-row">
            <p>
              Your ticket will initially have a <strong>New</strong> status
              until reviewed by support.
            </p>

            <button type="submit" className="trouble-submit-button">
              Submit trouble ticket
              <span>→</span>
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}