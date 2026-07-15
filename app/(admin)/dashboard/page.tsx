"use client";

import Link from "next/link";
import "@/styles/admin-dashboard.css";
import {
  Activity,
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  CircleDot,
  FileText,
  Gauge,
  Home,
  LoaderCircle,
  RefreshCw,
  Router,
  Search,
  TicketCheck,
  Wifi,
  Wrench,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import "@/styles/admin-dashboard.css";

type InstallationRequest = {
  id: number;
  referenceNumber: string;
  fullName: string;
  mobileNumber: string;
  email: string;
  province: string;
  city: string;
  barangay: string;
  street: string;
  selectedPlan: string;
  status: string;
  createdAt: string;
  updatedAt: string;
};

type TroubleTicket = {
  id: number;
  referenceNumber: string;
  accountNumber: string;
  accountName: string;
  mobileNumber: string;
  email: string;
  issueType: string;
  description: string;
  status: string;
  createdAt: string;
  updatedAt: string;
};

type ApiResponse = {
  success: boolean;
  message?: string;
  installationRequests?: InstallationRequest[];
  troubleTickets?: TroubleTicket[];
};

type Tab = "installation" | "trouble";

function formatDate(value: string) {
  return new Date(value).toLocaleString("en-PH", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function statusClass(status: string) {
  return status.trim().toLowerCase().replace(/\s+/g, "-");
}

export default function AdminDashboardPage() {
  const [installations, setInstallations] = useState<InstallationRequest[]>([]);
  const [tickets, setTickets] = useState<TroubleTicket[]>([]);
  const [tab, setTab] = useState<Tab>("installation");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadData = useCallback(async (refresh = false) => {
    refresh ? setRefreshing(true) : setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/requests", {
        cache: "no-store",
      });

      const text = await response.text();
      const data = text ? (JSON.parse(text) as ApiResponse) : null;

      if (!response.ok || !data?.success) {
        throw new Error(data?.message || "Unable to load requests.");
      }

      setInstallations(data.installationRequests ?? []);
      setTickets(data.troubleTickets ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load requests.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const allRequests = [...installations, ...tickets];

  const pendingCount = allRequests.filter((request) =>
    ["pending", "new", "under review"].includes(
      request.status.trim().toLowerCase()
    )
  ).length;

  const completedCount = allRequests.filter((request) =>
    ["completed", "resolved", "installed"].includes(
      request.status.trim().toLowerCase()
    )
  ).length;

  const filteredInstallations = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return installations;

    return installations.filter((item) =>
      [
        item.referenceNumber,
        item.fullName,
        item.mobileNumber,
        item.selectedPlan,
        item.status,
        item.city,
        item.barangay,
      ].some((value) => value.toLowerCase().includes(query))
    );
  }, [installations, search]);

  const filteredTickets = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return tickets;

    return tickets.filter((item) =>
      [
        item.referenceNumber,
        item.accountNumber,
        item.accountName,
        item.mobileNumber,
        item.issueType,
        item.status,
      ].some((value) => value.toLowerCase().includes(query))
    );
  }, [tickets, search]);

  return (
    <main className="admin-page">
      <div className="admin-orb admin-orb-one" />
      <div className="admin-orb admin-orb-two" />

      <div className="admin-shell">
        <aside className="admin-sidebar">
          <div className="admin-brand">
            <div className="admin-brand-logo">
              <Wifi size={25} />
            </div>
            <div>
              <strong>NVP Provider</strong>
              <small>Admin Console</small>
            </div>
          </div>

          <nav className="admin-nav">
            <button className="active" type="button">
              <Gauge size={18} />
              Dashboard
            </button>

            <button type="button" onClick={() => setTab("installation")}>
              <Router size={18} />
              Installations
            </button>

            <button type="button" onClick={() => setTab("trouble")}>
              <Wrench size={18} />
              Trouble Tickets
            </button>
          </nav>

          <div className="admin-sidebar-footer">
            <Link href="/">
              <Home size={18} />
              Back to Website
            </Link>
          </div>
        </aside>

        <section className="admin-main">
          <header className="admin-topbar">
            <div>
              <span className="admin-eyebrow">Operations overview</span>
              <h1>Admin Dashboard</h1>
              <p>Monitor customer applications and support tickets.</p>
            </div>

            <button
              type="button"
              className="admin-refresh"
              disabled={refreshing}
              onClick={() => void loadData(true)}
            >
              {refreshing ? (
                <LoaderCircle size={18} className="admin-spinner" />
              ) : (
                <RefreshCw size={18} />
              )}
              Refresh
            </button>
          </header>

          <section className="admin-stat-grid">
            <article className="admin-stat-card">
              <span className="admin-stat-icon red">
                <Activity size={22} />
              </span>
              <small>Total requests</small>
              <strong>{allRequests.length}</strong>
              <p>All customer requests</p>
            </article>

            <article className="admin-stat-card">
              <span className="admin-stat-icon">
                <Router size={22} />
              </span>
              <small>Installations</small>
              <strong>{installations.length}</strong>
              <p>Fiber applications</p>
            </article>

            <article className="admin-stat-card">
              <span className="admin-stat-icon warning">
                <AlertTriangle size={22} />
              </span>
              <small>Pending review</small>
              <strong>{pendingCount}</strong>
              <p>Needs attention</p>
            </article>

            <article className="admin-stat-card">
              <span className="admin-stat-icon success">
                <CheckCircle2 size={22} />
              </span>
              <small>Completed</small>
              <strong>{completedCount}</strong>
              <p>Resolved or installed</p>
            </article>
          </section>

          <section className="admin-workspace">
            <div className="admin-workspace-header">
              <div>
                <span className="admin-eyebrow">Request management</span>
                <h2>Customer requests</h2>
              </div>

              <div className="admin-search">
                <Search size={18} />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search reference, customer, plan..."
                />
              </div>
            </div>

            <div className="admin-tabs">
              <button
                type="button"
                className={tab === "installation" ? "active" : ""}
                onClick={() => setTab("installation")}
              >
                <Router size={17} />
                Installations
                <span>{installations.length}</span>
              </button>

              <button
                type="button"
                className={tab === "trouble" ? "active" : ""}
                onClick={() => setTab("trouble")}
              >
                <TicketCheck size={17} />
                Trouble Tickets
                <span>{tickets.length}</span>
              </button>
            </div>

            {loading && (
              <div className="admin-state">
                <LoaderCircle size={30} className="admin-spinner" />
                <div>
                  <strong>Loading requests...</strong>
                  <p>Retrieving live data from MySQL.</p>
                </div>
              </div>
            )}

            {!loading && error && (
              <div className="admin-state error">
                <AlertTriangle size={30} />
                <div>
                  <strong>Unable to load requests.</strong>
                  <p>{error}</p>
                </div>
              </div>
            )}

            {!loading && !error && tab === "installation" && (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Reference</th>
                      <th>Customer</th>
                      <th>Plan</th>
                      <th>Location</th>
                      <th>Status</th>
                      <th>Submitted</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredInstallations.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <div className="admin-ref">
                            <span className="admin-row-icon">
                              <Router size={16} />
                            </span>
                            <strong>{item.referenceNumber}</strong>
                          </div>
                        </td>
                        <td>
                          <div className="admin-person">
                            <strong>{item.fullName}</strong>
                            <small>{item.mobileNumber}</small>
                          </div>
                        </td>
                        <td>{item.selectedPlan}</td>
                        <td>
                          <div className="admin-person">
                            <strong>{item.barangay}</strong>
                            <small>{item.city}</small>
                          </div>
                        </td>
                        <td>
                          <span
                            className={`admin-status ${statusClass(item.status)}`}
                          >
                            <CircleDot size={12} />
                            {item.status}
                          </span>
                        </td>
                        <td>
                          <span className="admin-date">
                            <CalendarDays size={13} />
                            {formatDate(item.createdAt)}
                          </span>
                        </td>
                      </tr>
                    ))}

                    {filteredInstallations.length === 0 && (
                      <tr>
                        <td colSpan={6}>
                          <div className="admin-empty">
                            <FileText size={28} />
                            <strong>No installation requests found.</strong>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {!loading && !error && tab === "trouble" && (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Reference</th>
                      <th>Customer</th>
                      <th>Issue</th>
                      <th>Account</th>
                      <th>Status</th>
                      <th>Submitted</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTickets.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <div className="admin-ref">
                            <span className="admin-row-icon trouble">
                              <Wrench size={16} />
                            </span>
                            <strong>{item.referenceNumber}</strong>
                          </div>
                        </td>
                        <td>
                          <div className="admin-person">
                            <strong>{item.accountName}</strong>
                            <small>{item.mobileNumber}</small>
                          </div>
                        </td>
                        <td>{item.issueType}</td>
                        <td>{item.accountNumber}</td>
                        <td>
                          <span
                            className={`admin-status ${statusClass(item.status)}`}
                          >
                            <CircleDot size={12} />
                            {item.status}
                          </span>
                        </td>
                        <td>
                          <span className="admin-date">
                            <CalendarDays size={13} />
                            {formatDate(item.createdAt)}
                          </span>
                        </td>
                      </tr>
                    ))}

                    {filteredTickets.length === 0 && (
                      <tr>
                        <td colSpan={6}>
                          <div className="admin-empty">
                            <FileText size={28} />
                            <strong>No trouble tickets found.</strong>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <footer className="admin-footer">
            <span>NVP Provider Management System</span>
            <span>Live MySQL data</span>
          </footer>
        </section>
      </div>
    </main>
  );
}