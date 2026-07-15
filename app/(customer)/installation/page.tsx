"use client";

import Link from "next/link";
import "@/styles/installation.css";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  FileText,
  LoaderCircle,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Upload,
  UserRound,
  Wifi,
} from "lucide-react";
import { FormEvent, useEffect, useState } from "react";

const availablePlans = [
  "Plan 999 — 35 Mbps",
  "Plan 1399 — 200 Mbps",
  "Plan 1599 — 300 Mbps",
  "Plan 1699 — 500 Mbps",
  "Plan 1799 — 500 Mbps",
  "Plan 2099 — 700 Mbps",
  "Plan 2499 — 700 Mbps",
  "Plan 2699 — 1 Gbps",
  "Plan 3199 — 1 Gbps",
];

export default function InstallationPage() {
  const [selectedPlan, setSelectedPlan] = useState(availablePlans[0]);
  const [referenceNumber, setReferenceNumber] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const planFromUrl = query.get("plan");

    if (!planFromUrl) return;

    const matchingPlan = availablePlans.find((plan) =>
      plan.toLowerCase().startsWith(planFromUrl.toLowerCase())
    );

    if (matchingPlan) {
      setSelectedPlan(matchingPlan);
    }
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) return;

    setIsSubmitting(true);
    setSubmitError("");

    try {
      const form = event.currentTarget;
      const formData = new FormData(form);

      const response = await fetch("/api/installation", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName: formData.get("fullName"),
          mobileNumber: formData.get("mobileNumber"),
          email: formData.get("email"),
          birthDate: formData.get("birthDate"),
          validIdType: formData.get("validIdType"),
          province: formData.get("province"),
          city: formData.get("city"),
          barangay: formData.get("barangay"),
          street: formData.get("streetAddress"),
          selectedPlan,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to submit installation request."
        );
      }

      setReferenceNumber(data.referenceNumber);

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to submit installation request.";

      setSubmitError(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (referenceNumber) {
    return (
      <main className="form-page">
        <div className="form-orb form-orb-one" />
        <div className="form-orb form-orb-two" />

        <section className="success-card glass">
          <div className="success-icon">
            <CheckCircle2 size={42} />
          </div>

          <span className="form-eyebrow">Application submitted</span>

          <h1>Your request is now under review.</h1>

          <p>
            Save your reference number. You will use it to track the progress
            of your installation request.
          </p>

          <div className="reference-box">
            <small>Reference number</small>
            <strong>{referenceNumber}</strong>
          </div>

          <div className="success-actions">
            <Link
              href={`/tracking?reference=${encodeURIComponent(
                referenceNumber
              )}`}
              className="form-primary-button"
            >
              Track request
            </Link>

            <Link href="/" className="form-secondary-button">
              Return home
            </Link>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="form-page">
      <div className="form-orb form-orb-one" />
      <div className="form-orb form-orb-two" />
      <div className="form-orb form-orb-three" />

      <div className="form-container">
        <Link href="/#plans" className="back-link">
          <ArrowLeft size={17} />
          Back to plans
        </Link>

        <section className="installation-hero glass">
          <div className="installation-hero-copy">
            <span className="form-eyebrow">New installation</span>

            <h1>Apply for NVP fiber internet.</h1>

            <p>
              Complete your application in a few simple steps. Fields marked
              with an asterisk are required.
            </p>

            <div className="form-progress">
              <div className="progress-step active">
                <span>1</span>
                <small>Applicant</small>
              </div>

              <div className="progress-line" />

              <div className="progress-step">
                <span>2</span>
                <small>Address</small>
              </div>

              <div className="progress-line" />

              <div className="progress-step">
                <span>3</span>
                <small>Plan</small>
              </div>

              <div className="progress-line" />

              <div className="progress-step">
                <span>4</span>
                <small>Documents</small>
              </div>
            </div>
          </div>

          <div className="installation-hero-visual">
            <div className="hero-mini-ring hero-mini-ring-large">
              <div className="hero-mini-ring hero-mini-ring-medium">
                <div className="hero-mini-router">
                  <Wifi size={34} />
                  <small>NVP Fiber</small>
                </div>
              </div>
            </div>

            <div className="mini-status-card glass">
              <span className="mini-online-dot" />
              Service available
            </div>
          </div>
        </section>

        <form className="installation-form" onSubmit={handleSubmit}>
          <section className="form-card glass">
            <div className="form-section-title">
              <span className="form-section-number">01</span>

              <span className="form-section-icon">
                <UserRound size={21} />
              </span>

              <div>
                <h2>Applicant information</h2>
                <p>Enter the personal details of the applicant.</p>
              </div>
            </div>

            <div className="form-grid">
              <label className="field full-field">
                <span>Full name *</span>

                <div className="premium-input">
                  <UserRound size={18} />

                  <input
                    type="text"
                    name="fullName"
                    placeholder="Juan Dela Cruz"
                    autoComplete="name"
                    required
                  />
                </div>
              </label>

              <label className="field">
                <span>Mobile number *</span>

                <div className="premium-input">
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

              <label className="field">
                <span>Email address *</span>

                <div className="premium-input">
                  <Mail size={18} />

                  <input
                    type="email"
                    name="email"
                    placeholder="applicant@email.com"
                    autoComplete="email"
                    required
                  />
                </div>
              </label>

              <label className="field">
                <span>Birth date *</span>

                <div className="premium-input">
                  <CalendarDays size={18} />

                  <input type="date" name="birthDate" required />
                </div>
              </label>

              <label className="field">
                <span>Valid ID type *</span>

                <div className="premium-input">
                  <ShieldCheck size={18} />

                  <select name="validIdType" defaultValue="" required>
                    <option value="" disabled>
                      Select valid ID
                    </option>
                    <option>National ID</option>
                    <option>Driver&apos;s License</option>
                    <option>Passport</option>
                    <option>UMID</option>
                    <option>SSS ID</option>
                    <option>Voter&apos;s ID</option>
                    <option>Postal ID</option>
                    <option>Other government-issued ID</option>
                  </select>
                </div>
              </label>
            </div>
          </section>

          <section className="form-card glass">
            <div className="form-section-title">
              <span className="form-section-number">02</span>

              <span className="form-section-icon red-icon">
                <MapPin size={21} />
              </span>

              <div>
                <h2>Installation address</h2>
                <p>Provide the exact service installation location.</p>
              </div>
            </div>

            <div className="form-grid">
              <label className="field full-field">
                <span>House number, street, or subdivision *</span>

                <div className="premium-input">
                  <MapPin size={18} />

                  <input
                    type="text"
                    name="streetAddress"
                    placeholder="House 123, Mabini Street, Sample Subdivision"
                    autoComplete="street-address"
                    required
                  />
                </div>
              </label>

              <label className="field">
                <span>Barangay *</span>

                <div className="premium-input">
                  <MapPin size={18} />

                  <input
                    type="text"
                    name="barangay"
                    placeholder="Barangay"
                    required
                  />
                </div>
              </label>

              <label className="field">
                <span>City or municipality *</span>

                <div className="premium-input">
                  <MapPin size={18} />

                  <input
                    type="text"
                    name="city"
                    placeholder="City or municipality"
                    autoComplete="address-level2"
                    required
                  />
                </div>
              </label>

              <label className="field">
                <span>Province *</span>

                <div className="premium-input">
                  <MapPin size={18} />

                  <input
                    type="text"
                    name="province"
                    placeholder="Province"
                    autoComplete="address-level1"
                    required
                  />
                </div>
              </label>

              <label className="field">
                <span>ZIP code *</span>

                <div className="premium-input">
                  <MapPin size={18} />

                  <input
                    type="text"
                    name="zipCode"
                    placeholder="6000"
                    inputMode="numeric"
                    maxLength={4}
                    required
                  />
                </div>
              </label>

              <label className="field full-field">
                <span>Nearest landmark *</span>

                <div className="premium-input">
                  <MapPin size={18} />

                  <input
                    type="text"
                    name="landmark"
                    placeholder="Near barangay hall, school, church, or store"
                    required
                  />
                </div>
              </label>
            </div>
          </section>

          <section className="form-card glass">
            <div className="form-section-title">
              <span className="form-section-number">03</span>

              <span className="form-section-icon">
                <Wifi size={21} />
              </span>

              <div>
                <h2>Plan and schedule</h2>
                <p>Confirm your selected plan and preferred date.</p>
              </div>
            </div>

            <div className="form-grid">
              <label className="field">
                <span>Selected plan *</span>

                <div className="premium-input">
                  <Wifi size={18} />

                  <select
                    name="selectedPlan"
                    value={selectedPlan}
                    onChange={(event) => setSelectedPlan(event.target.value)}
                    required
                  >
                    {availablePlans.map((plan) => (
                      <option value={plan} key={plan}>
                        {plan}
                      </option>
                    ))}
                  </select>
                </div>
              </label>

              <label className="field">
                <span>Preferred installation date *</span>

                <div className="premium-input">
                  <CalendarDays size={18} />

                  <input
                    type="date"
                    name="preferredDate"
                    min={new Date().toISOString().split("T")[0]}
                    required
                  />
                </div>
              </label>

              <label className="field full-field">
                <span>Additional instructions</span>

                <div className="premium-textarea">
                  <FileText size={18} />

                  <textarea
                    name="instructions"
                    rows={4}
                    placeholder="Gate color, contact person, preferred time, or other instructions"
                  />
                </div>
              </label>
            </div>
          </section>

          <section className="form-card glass">
            <div className="form-section-title">
              <span className="form-section-number">04</span>

              <span className="form-section-icon red-icon">
                <Upload size={21} />
              </span>

              <div>
                <h2>Document upload</h2>
                <p>Upload a clear copy of the applicant&apos;s valid ID.</p>
              </div>
            </div>

            <label className="upload-box premium-upload">
              <div className="upload-icon-wrap">
                <Upload size={30} />
              </div>

              <strong>Choose or drag your valid ID here</strong>

              <span>JPG, PNG, or PDF — maximum 5 MB</span>

              <input
                type="file"
                name="validId"
                accept=".jpg,.jpeg,.png,.pdf"
                required
              />
            </label>
          </section>

          <section className="consent-card glass">
            <div className="consent-heading">
              <ShieldCheck size={22} />

              <div>
                <h2>Confirmation and consent</h2>
                <p>Review and confirm your application details.</p>
              </div>
            </div>

            <label className="consent-row">
              <input type="checkbox" name="accuracyConsent" required />

              <span>
                I certify that the information submitted is complete and
                accurate.
              </span>
            </label>

            <label className="consent-row">
              <input type="checkbox" name="privacyConsent" required />

              <span>
                I authorize NVP Provider to use these details for application
                processing, installation, and customer communication.
              </span>
            </label>
          </section>

          {submitError && (
            <div role="alert" className="form-submit-error">
              {submitError}
            </div>
          )}

          <div className="form-submit-area">
            <div className="submit-note">
              <span className="mini-online-dot" />

              <p>
                Your request will remain pending until service coverage and
                availability are confirmed.
              </p>
            </div>

            <button
              type="submit"
              className="submit-installation-button"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <LoaderCircle size={18} className="submit-spinner" />
                  Submitting request...
                </>
              ) : (
                <>
                  Submit installation request
                  <span>→</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}