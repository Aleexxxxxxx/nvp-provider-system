"use client";

import Link from "next/link";
import {
  ArrowLeft,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  CircleDot,
  Clock3,
  FileSearch,
  LoaderCircle,
  Mail,
  MapPin,
  MessageSquareText,
  Phone,
  Router,
  Search,
  ShieldCheck,
  UserRound,
  Wifi,
  Wrench,
} from "lucide-react";
import { FormEvent, useEffect, useMemo, useState } from "react";
import "@/styles/tracking.css";

type Technician = {
  id: number;
  fullName: string;
  mobileNumber: string;
  email: string | null;
  status: string;
};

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
  technician?: Technician | null;
  scheduledAt?: string | null;
  adminRemarks?: string | null;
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

const troubleSteps = [
  "Ticket Submitted",
  "Under Review",
  "Technician Assigned",
  "Repair In Progress",
  "Resolved",
];

function getCurrentStep(status: string) {
  const normalized = status.trim().toLowerCase();

  if (
    ["completed", "installed", "installation completed", "resolved"].includes(
      normalized
    )
  ) {
    return 5;
  }

  if (
    [
      "scheduled",
      "installation scheduled",
      "repair in progress",
      "in progress",
    ].includes(normalized)
  ) {
    return 4;
  }

  if (["technician assigned", "assigned"].includes(normalized)) {
    return 3;
  }

  if (
    ["under review", "verified", "approved", "reviewing"].includes(normalized)
  ) {
    return 2;
  }

  return 1;
}

function formatLongDate(value: string) {
  return new Date(value).toLocaleDateString("en-PH", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function formatSchedule(value: string) {
  return new Date(value).toLocaleString("en-PH", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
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
        data = JSON.parse(responseText) as TrackingApiResponse;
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

  const timelineSteps = useMemo(() => {
    if (!result) return installationSteps;

    return result.type === "trouble" ? troubleSteps : installationSteps;
  }, [result]);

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
              Enter your installation or trouble-ticket reference number to
              view live progress, technician details, schedule, and remarks.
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
                  {result.type === "trouble" ? (
                    <Wrench size={22} />
                  ) : (
                    <Router size={22} />
                  )}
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
                <strong>{formatLongDate(result.createdAt)}</strong>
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
                    <span>
                      {result.type === "trouble" ? "Issue type" : "Selected plan"}
                    </span>
                    <strong>
                      {result.type === "trouble"
                        ? result.issueType || "Not provided"
                        : result.selectedPlan || "Not provided"}
                    </strong>
                  </div>

                  <div>
                    <span>Service address</span>
                    <strong>
                      {result.address || "Address not available for this request"}
                    </strong>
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
                  {timelineSteps.map((step, index) => {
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

            <div className="tracking-service-grid">
              <section className="tracking-service-card glass">
                <div className="tracking-service-card-head">
                  <span className="tracking-service-icon blue">
                    <UserRound size={22} />
                  </span>

                  <div>
                    <span>Assigned technician</span>
                    <h2>
                      {result.technician?.fullName || "Not assigned yet"}
                    </h2>
                  </div>
                </div>

                {result.technician ? (
                  <div className="tracking-service-details">
                    <div>
                      <Phone size={17} />
                      <span>{result.technician.mobileNumber}</span>
                    </div>

                    <div>
                      <Mail size={17} />
                      <span>
                        {result.technician.email || "No email provided"}
                      </span>
                    </div>

                    <div>
                      <ShieldCheck size={17} />
                      <span>{result.technician.status}</span>
                    </div>
                  </div>
                ) : (
                  <p className="tracking-service-empty">
                    A technician will appear here after assignment.
                  </p>
                )}
              </section>

              <section className="tracking-service-card glass">
                <div className="tracking-service-card-head">
                  <span className="tracking-service-icon violet">
                    <CalendarClock size={22} />
                  </span>

                  <div>
                    <span>Scheduled service</span>
                    <h2>
                      {result.scheduledAt
                        ? formatSchedule(result.scheduledAt)
                        : "Schedule not set"}
                    </h2>
                  </div>
                </div>

                <p className="tracking-service-empty">
                  Please keep your contact line available for schedule
                  confirmation.
                </p>
              </section>

              <section className="tracking-service-card glass">
                <div className="tracking-service-card-head">
                  <span className="tracking-service-icon amber">
                    <MessageSquareText size={22} />
                  </span>

                  <div>
                    <span>Admin remarks</span>
                    <h2>{result.adminRemarks || "No remarks yet"}</h2>
                  </div>
                </div>

                <p className="tracking-service-empty">
                  Important instructions from the NVP operations team appear
                  here.
                </p>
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
                    ? "Our team will review your request and verify the submitted details."
                    : currentStep === 2
                      ? "Once approved, a technician will be assigned to your request."
                      : currentStep === 3
                        ? "Your assigned technician will coordinate the confirmed service schedule."
                        : currentStep === 4
                          ? "Please prepare for the scheduled service visit."
                          : "Your request has been completed."}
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