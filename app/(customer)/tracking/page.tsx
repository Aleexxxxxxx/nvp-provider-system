"use client";

import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  CircleDot,
  Clock3,
  FileSearch,
  LoaderCircle,
  MapPin,
  Router,
  Search,
  UserRound,
  Wifi,
} from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import "@/styles/tracking.css";

type TrackingResult = {
  type: "installation" | "trouble";
  referenceNumber: string;
  fullName: string;
  mobileNumber?: string;
  email?: string;
  selectedPlan?: string;
  issueType?: string;
  description?: string;
  status: string;
  address: string;
  createdAt: string;
  updatedAt?: string;
};

type TrackingApiResponse = {
  success: boolean;
  message?: string;
  request?: TrackingResult;
};

const installationSteps = [
  "Request Submitted",
  "Under Review",
  "Technician Assigned",
  "Installation Scheduled",
  "Completed",
];

function getCurrentStep(status: string) {
  const normalized = status.trim().toLowerCase();

  if (
    normalized === "completed" ||
    normalized === "installed" ||
    normalized === "installation completed"
  ) {
    return 5;
  }

  if (
    normalized === "scheduled" ||
    normalized === "installation scheduled"
  ) {
    return 4;
  }

  if (
    normalized === "technician assigned" ||
    normalized === "assigned"
  ) {
    return 3;
  }

  if (
    normalized === "under review" ||
    normalized === "verified" ||
    normalized === "approved"
  ) {
    return 2;
  }

  return 1;
}

export default function TrackingPage() {
  const [reference, setReference] = useState("");
  const [result, setResult] = useState<TrackingResult | null>(null);
  const [searched, setSearched] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function searchReference(referenceNumber: string) {
    const normalized = referenceNumber.trim().toUpperCase();

    if (!normalized) {
      setResult(null);
      setSearched(true);
      setErrorMessage("Please enter a reference number.");
      return;
    }

    setIsLoading(true);
    setErrorMessage("");

    try {
      const response = await fetch(
        `/api/tracking?reference=${encodeURIComponent(normalized)}`,
        {
          method: "GET",
          cache: "no-store",
        }
      );

      const responseText = await response.text();

      let data: TrackingApiResponse = {
        success: false,
        message: "The server returned an invalid response.",
      };

      if (responseText) {
        try {
          data = JSON.parse(responseText) as TrackingApiResponse;
        } catch {
          throw new Error(
            `Invalid server response (${response.status}). Check the terminal.`
          );
        }
      }

      if (!response.ok || !data.success || !data.request) {
        setResult(null);
        setSearched(true);
        setErrorMessage(data.message || "Reference number not found.");
        return;
      }

      setResult(data.request);
      setSearched(true);
      setErrorMessage("");
    } catch (error) {
      setResult(null);
      setSearched(true);
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to retrieve request details."
      );
    } finally {
      setIsLoading(false);
    }
  }

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void searchReference(reference);
  }

  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const referenceFromUrl = query.get("reference");

    if (referenceFromUrl) {
      const normalized = referenceFromUrl.trim().toUpperCase();
      setReference(normalized);
      void searchReference(normalized);
    }
  }, []);

  const currentStep = result ? getCurrentStep(result.status) : 1;

  return (
    <main className="tracking-page">
      <div className="tracking-orb tracking-orb-one" />
      <div className="tracking-orb tracking-orb-two" />
      <div className="tracking-orb tracking-orb-three" />

      <div className="tracking-container">
        <Link href="/" className="tracking-back-link">
          <ArrowLeft size={17} />
          Back to home
        </Link>

        <section className="tracking-hero glass">
          <div className="tracking-hero-copy">
            <span className="tracking-eyebrow">Request tracking</span>

            <h1>Track your NVP request.</h1>

            <p>
              Enter your installation reference number to view its current
              status and request details.
            </p>

            <form className="tracking-search" onSubmit={handleSearch}>
              <div className="tracking-search-input">
                <FileSearch size={20} />

                <input
                  type="text"
                  value={reference}
                  onChange={(event) =>
                    setReference(event.target.value.toUpperCase())
                  }
                  placeholder="Example: NVP-INSTALL-2026-627512"
                  aria-label="Reference number"
                  required
                />
              </div>

              <button type="submit" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <LoaderCircle size={18} className="tracking-spinner" />
                    Searching...
                  </>
                ) : (
                  <>
                    <Search size={18} />
                    Track request
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="tracking-hero-visual">
            <div className="tracking-ring tracking-ring-large">
              <div className="tracking-ring tracking-ring-small">
                <div className="tracking-router">
                  <Wifi size={38} />
                  <small>NVP Track</small>
                </div>
              </div>
            </div>

            <div className="tracking-live-card glass">
              <span className="tracking-live-dot" />
              Tracking service online
            </div>
          </div>
        </section>

        {searched && !result && (
          <section className="tracking-empty glass">
            <div className="tracking-empty-icon">
              <FileSearch size={34} />
            </div>

            <div>
              <h2>Request not found.</h2>
              <p>
                {errorMessage ||
                  "Check the reference number and try again using the complete number shown on the confirmation page."}
              </p>
            </div>
          </section>
        )}

        {result && (
          <section className="tracking-result">
            <div className="tracking-summary-grid">
              <article className="tracking-summary-card glass">
                <span className="tracking-card-icon red">
                  <Router size={22} />
                </span>

                <small>Request type</small>
                <strong>
  {result.type === "trouble"
    ? "Trouble Ticket"
    : "Installation Request"}
</strong>
              </article>

              <article className="tracking-summary-card glass">
                <span className="tracking-card-icon">
                  <CircleDot size={22} />
                </span>

                <small>Current status</small>
                <strong>{result.status}</strong>
              </article>

              <article className="tracking-summary-card glass">
                <span className="tracking-card-icon">
                  <CalendarDays size={22} />
                </span>

                <small>Date submitted</small>
                <strong>
                  {new Date(result.createdAt).toLocaleDateString("en-PH", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </strong>
              </article>
            </div>

            <div className="tracking-content-grid">
              <section className="tracking-details-card glass">
                <div className="tracking-section-heading">
                  <span className="tracking-section-icon">
                    <UserRound size={22} />
                  </span>

                  <div>
                    <h2>Request details</h2>
                    <p>Information connected to this reference number.</p>
                  </div>
                </div>

                <div className="tracking-detail-list">
                  <div>
                    <span>Reference number</span>
                    <strong>{result.referenceNumber}</strong>
                  </div>

                  <div>
                    <span>Customer</span>
                    <strong>{result.fullName}</strong>
                  </div>

                  <div>
                    <span>Selected plan</span>
                    <strong>
  {result.type === "trouble"
    ? result.issueType
    : result.selectedPlan}
</strong>
                  </div>

                  <div>
                    <span>Service address</span>
                    <strong>{result.address}</strong>
                  </div>
                </div>
              </section>

              <section className="tracking-status-card glass">
                <div className="tracking-section-heading">
                  <span className="tracking-section-icon red">
                    <Clock3 size={22} />
                  </span>

                  <div>
                    <h2>Status timeline</h2>
                    <p>Follow the progress of your request.</p>
                  </div>
                </div>

                <div className="tracking-timeline">
                  {installationSteps.map((step, index) => {
                    const stepNumber = index + 1;
                    const completed = stepNumber < currentStep;
                    const active = stepNumber === currentStep;

                    return (
                      <div
                        key={step}
                        className={`tracking-step ${
                          completed ? "completed" : ""
                        } ${active ? "active" : ""}`}
                      >
                        <div className="tracking-step-marker">
                          {completed ? (
                            <CheckCircle2 size={20} />
                          ) : (
                            <span>{stepNumber}</span>
                          )}
                        </div>

                        <div className="tracking-step-copy">
                          <strong>{step}</strong>
                          <small>
                            {completed
                              ? "Completed"
                              : active
                                ? "Current step"
                                : "Pending"}
                          </small>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>

            <section className="tracking-next-card glass">
              <div className="tracking-next-icon">
                <MapPin size={24} />
              </div>

              <div>
                <span>What happens next?</span>
                <h2>
                  {currentStep === 1
                    ? "Our team will review your application and verify service availability."
                    : currentStep === 2
                      ? "Once approved, a technician will be assigned to your request."
                      : currentStep === 3
                        ? "The assigned technician will coordinate your installation schedule."
                        : currentStep === 4
                          ? "Please prepare for the confirmed installation date."
                          : "Your installation request has been completed."}
                </h2>
              </div>

              <Link href="/" className="tracking-home-button">
                Return home
              </Link>
            </section>
          </section>
        )}
      </div>
    </main>
  );
}