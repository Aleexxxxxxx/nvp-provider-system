"use client";

import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  LoaderCircle,
  Mail,
  Phone,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  UserRound,
  UsersRound,
  Wrench,
} from "lucide-react";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import "@/styles/admin-technicians.css";

type Technician = {
  id: number;
  fullName: string;
  username: string;
  mobileNumber: string;
  email: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
};

type TechnicianResponse = {
  success: boolean;
  message?: string;
  technicians?: Technician[];
  technician?: Technician;
};

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-PH", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function TechniciansPage() {
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadTechnicians = useCallback(async (refresh = false) => {
    refresh ? setRefreshing(true) : setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/technicians", {
        cache: "no-store",
      });

      const text = await response.text();
      const data = text ? (JSON.parse(text) as TechnicianResponse) : null;

      if (!response.ok || !data?.success) {
        throw new Error(data?.message || "Unable to load technicians.");
      }

      setTechnicians(data.technicians ?? []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load technicians."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadTechnicians();
  }, [loadTechnicians]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submitting) return;

    setSubmitting(true);
    setMessage("");
    setError("");

    try {
      const form = event.currentTarget;
      const formData = new FormData(form);

      const response = await fetch("/api/admin/technicians", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName: formData.get("fullName"),
          username: formData.get("username"),
          password: formData.get("password"),
          mobileNumber: formData.get("mobileNumber"),
          email: formData.get("email"),
        }),
      });

      const text = await response.text();
      const data = text ? (JSON.parse(text) as TechnicianResponse) : null;

      if (!response.ok || !data?.success || !data.technician) {
        throw new Error(data?.message || "Unable to add technician.");
      }

      setTechnicians((current) => [data.technician!, ...current]);
      setMessage(data.message || "Technician added successfully.");
      form.reset();
      setShowPassword(false);
      setShowForm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to add technician.");
    } finally {
      setSubmitting(false);
    }
  }

  const filteredTechnicians = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return technicians;

    return technicians.filter((technician) =>
      [
        technician.fullName,
        technician.username,
        technician.mobileNumber,
        technician.email ?? "",
        technician.status,
      ].some((value) => value.toLowerCase().includes(query))
    );
  }, [technicians, search]);

  const availableCount = technicians.filter(
    (technician) => technician.status.toLowerCase() === "available"
  ).length;

  const busyCount = technicians.filter(
    (technician) => technician.status.toLowerCase() === "busy"
  ).length;

  return (
    <main className="tech-page">
      <section className="tech-header">
        <div>
          <span className="tech-eyebrow">Workforce management</span>
          <h1>Technicians</h1>
          <p>Add and monitor NVP field technicians.</p>
        </div>

        <div className="tech-header-actions">
          <button
            type="button"
            className="tech-secondary-button"
            onClick={() => void loadTechnicians(true)}
            disabled={refreshing}
          >
            {refreshing ? (
              <LoaderCircle size={18} className="tech-spin" />
            ) : (
              <RefreshCw size={18} />
            )}
            Refresh
          </button>

          <button
            type="button"
            className="tech-primary-button"
            onClick={() => setShowForm((current) => !current)}
          >
            <Plus size={18} />
            Add Technician
          </button>
        </div>
      </section>

      <section className="tech-stats">
        <article>
          <span className="tech-stat-icon">
            <UsersRound size={22} />
          </span>
          <small>Total technicians</small>
          <strong>{technicians.length}</strong>
        </article>

        <article>
          <span className="tech-stat-icon success">
            <CheckCircle2 size={22} />
          </span>
          <small>Available</small>
          <strong>{availableCount}</strong>
        </article>

        <article>
          <span className="tech-stat-icon warning">
            <Wrench size={22} />
          </span>
          <small>Busy</small>
          <strong>{busyCount}</strong>
        </article>
      </section>

      {showForm && (
        <section className="tech-form-card">
          <div className="tech-section-heading">
            <span className="tech-section-icon">
              <UserRound size={22} />
            </span>
            <div>
              <h2>Add technician</h2>
              <p>Create a secure technician account.</p>
            </div>
          </div>

          <form className="tech-form" onSubmit={handleSubmit}>
            <label>
              <span>Full name *</span>
              <div className="tech-input">
                <UserRound size={18} />
                <input
                  type="text"
                  name="fullName"
                  placeholder="Juan Dela Cruz"
                  required
                />
              </div>
            </label>

            <label>
              <span>Username *</span>
              <div className="tech-input">
                <ShieldCheck size={18} />
                <input
                  type="text"
                  name="username"
                  placeholder="juan.tech"
                  required
                />
              </div>
            </label>

            <label>
              <span>Mobile number *</span>
              <div className="tech-input">
                <Phone size={18} />
                <input
                  type="tel"
                  name="mobileNumber"
                  placeholder="09XXXXXXXXX"
                  pattern="09[0-9]{9}"
                  maxLength={11}
                  required
                />
              </div>
            </label>

            <label>
              <span>Email</span>
              <div className="tech-input">
                <Mail size={18} />
                <input
                  type="email"
                  name="email"
                  placeholder="technician@email.com"
                />
              </div>
            </label>

            <label className="tech-full-field">
              <span>Password *</span>
              <div className="tech-input">
                <ShieldCheck size={18} />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="At least 8 characters"
                  minLength={8}
                  required
                />
                <button
                  type="button"
                  className="tech-password-toggle"
                  onClick={() => setShowPassword((current) => !current)}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </label>

            <div className="tech-form-actions tech-full-field">
              <button
                type="button"
                className="tech-cancel-button"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="tech-primary-button"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <LoaderCircle size={18} className="tech-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Plus size={18} />
                    Save Technician
                  </>
                )}
              </button>
            </div>
          </form>
        </section>
      )}

      {message && <div className="tech-message success">{message}</div>}
      {error && (
        <div className="tech-message error">
          <AlertTriangle size={18} />
          {error}
        </div>
      )}

      <section className="tech-list-card">
        <div className="tech-list-head">
          <div>
            <span className="tech-eyebrow">Technician directory</span>
            <h2>Field team</h2>
          </div>

          <label className="tech-search">
            <Search size={18} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, username, status..."
            />
          </label>
        </div>

        {loading ? (
          <div className="tech-state">
            <LoaderCircle size={28} className="tech-spin" />
            <strong>Loading technicians...</strong>
          </div>
        ) : (
          <div className="tech-grid">
            {filteredTechnicians.map((technician) => (
              <article className="tech-card" key={technician.id}>
                <div className="tech-card-top">
                  <span className="tech-avatar">
                    <UserRound size={23} />
                  </span>

                  <span
                    className={`tech-status ${technician.status.toLowerCase()}`}
                  >
                    {technician.status}
                  </span>
                </div>

                <h3>{technician.fullName}</h3>
                <p>@{technician.username}</p>

                <div className="tech-details">
                  <span>
                    <Phone size={15} />
                    {technician.mobileNumber}
                  </span>

                  <span>
                    <Mail size={15} />
                    {technician.email || "No email provided"}
                  </span>

                  <span>
                    <ShieldCheck size={15} />
                    Added {formatDate(technician.createdAt)}
                  </span>
                </div>
              </article>
            ))}

            {filteredTechnicians.length === 0 && (
              <div className="tech-empty">
                <UsersRound size={32} />
                <strong>No technicians found.</strong>
              </div>
            )}
          </div>
        )}
      </section>
    </main>
  );
}