"use client";

import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  FileText,
  Gauge,
  Home,
  LoaderCircle,
  LogOut,
  RefreshCw,
  Router,
  Save,
  Search,
  TicketCheck,
  UserRound,
  Wifi,
  Wrench,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import "@/styles/admin-dashboard.css";

type Technician = {
  id: number;
  fullName: string;
  username: string;
  mobileNumber: string;
  email: string | null;
  status: string;
};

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
  technicianId?: number | null;
  scheduledAt?: string | null;
  adminRemarks?: string | null;
  technician?: Technician | null;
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
  technicianId?: number | null;
  scheduledAt?: string | null;
  adminRemarks?: string | null;
  technician?: Technician | null;
  createdAt: string;
  updatedAt: string;
};

type ApiResponse = {
  success: boolean;
  message?: string;
  installationRequests?: InstallationRequest[];
  troubleTickets?: TroubleTicket[];
};

type StatusUpdateResponse = {
  success: boolean;
  message?: string;
};

type TechnicianResponse = {
  success: boolean;
  message?: string;
  technicians?: Technician[];
};

type AssignmentResponse = {
  success: boolean;
  message?: string;
};

type AssignmentDraft = {
  technicianId: string;
  scheduledAt: string;
  adminRemarks: string;
};

type Tab = "installation" | "trouble";
type RequestType = "installation" | "trouble";

const installationStatuses = [
  "Pending",
  "Under Review",
  "Technician Assigned",
  "Installation Scheduled",
  "Completed",
];

const troubleStatuses = [
  "Pending",
  "Under Review",
  "Technician Assigned",
  "Repair In Progress",
  "Resolved",
];

function formatDate(value: string) {
  return new Date(value).toLocaleString("en-PH", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function toDateTimeLocal(value?: string | null) {
  if (!value) return "";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const offset = date.getTimezoneOffset();
  const localDate = new Date(date.getTime() - offset * 60_000);

  return localDate.toISOString().slice(0, 16);
}

function statusClass(status: string) {
  return status.trim().toLowerCase().replace(/\s+/g, "-");
}

export default function AdminDashboardPage() {
  const router = useRouter();

  const [installations, setInstallations] = useState<InstallationRequest[]>([]);
  const [tickets, setTickets] = useState<TroubleTicket[]>([]);
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [tab, setTab] = useState<Tab>("installation");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState("");
  const [draftStatuses, setDraftStatuses] = useState<Record<string, string>>({});
  const [assignmentDrafts, setAssignmentDrafts] = useState<Record<string, AssignmentDraft>>({});
  const [savingReference, setSavingReference] = useState("");
  const [assigningReference, setAssigningReference] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  const loadData = useCallback(async (refresh = false) => {
    refresh ? setRefreshing(true) : setLoading(true);
    setError("");

    try {
      const [requestsResponse, techniciansResponse] = await Promise.all([
        fetch("/api/admin/requests", { cache: "no-store" }),
        fetch("/api/admin/technicians", { cache: "no-store" }),
      ]);

      const requestsText = await requestsResponse.text();
      const techniciansText = await techniciansResponse.text();

      const requestsData = requestsText
        ? (JSON.parse(requestsText) as ApiResponse)
        : null;
      const techniciansData = techniciansText
        ? (JSON.parse(techniciansText) as TechnicianResponse)
        : null;

      if (!requestsResponse.ok || !requestsData?.success) {
        throw new Error(requestsData?.message || "Unable to load requests.");
      }

      if (!techniciansResponse.ok || !techniciansData?.success) {
        throw new Error(
          techniciansData?.message || "Unable to load technicians."
        );
      }

      const installationData = requestsData.installationRequests ?? [];
      const ticketData = requestsData.troubleTickets ?? [];

      setInstallations(installationData);
      setTickets(ticketData);
      setTechnicians(techniciansData.technicians ?? []);

      const nextDraftStatuses: Record<string, string> = {};
      const nextAssignmentDrafts: Record<string, AssignmentDraft> = {};

      installationData.forEach((item) => {
        nextDraftStatuses[item.referenceNumber] = item.status;
        nextAssignmentDrafts[item.referenceNumber] = {
          technicianId: item.technicianId ? String(item.technicianId) : "",
          scheduledAt: toDateTimeLocal(item.scheduledAt),
          adminRemarks: item.adminRemarks ?? "",
        };
      });

      ticketData.forEach((item) => {
        nextDraftStatuses[item.referenceNumber] = item.status;
        nextAssignmentDrafts[item.referenceNumber] = {
          technicianId: item.technicianId ? String(item.technicianId) : "",
          scheduledAt: toDateTimeLocal(item.scheduledAt),
          adminRemarks: item.adminRemarks ?? "",
        };
      });

      setDraftStatuses(nextDraftStatuses);
      setAssignmentDrafts(nextAssignmentDrafts);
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

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Unable to log out.");
      }

      router.replace("/login");
      router.refresh();
    } catch (err) {
      setStatusMessage(
        err instanceof Error ? err.message : "Unable to log out."
      );
      setLoggingOut(false);
    }
  }

  async function updateRequestStatus(
    type: RequestType,
    referenceNumber: string
  ) {
    const status = draftStatuses[referenceNumber];

    if (!status) return;

    setSavingReference(referenceNumber);
    setStatusMessage("");

    try {
      const response = await fetch("/api/admin/request-status", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, referenceNumber, status }),
      });

      const text = await response.text();
      const data = text ? (JSON.parse(text) as StatusUpdateResponse) : null;

      if (!response.ok || !data?.success) {
        throw new Error(data?.message || "Unable to update status.");
      }

      if (type === "installation") {
        setInstallations((current) =>
          current.map((item) =>
            item.referenceNumber === referenceNumber
              ? { ...item, status }
              : item
          )
        );
      } else {
        setTickets((current) =>
          current.map((item) =>
            item.referenceNumber === referenceNumber
              ? { ...item, status }
              : item
          )
        );
      }

      setStatusMessage(`${referenceNumber} updated to ${status}.`);
    } catch (err) {
      setStatusMessage(
        err instanceof Error ? err.message : "Unable to update status."
      );
    } finally {
      setSavingReference("");
    }
  }

  function updateAssignmentDraft(
    referenceNumber: string,
    field: keyof AssignmentDraft,
    value: string
  ) {
    setAssignmentDrafts((current) => ({
      ...current,
      [referenceNumber]: {
        technicianId: current[referenceNumber]?.technicianId ?? "",
        scheduledAt: current[referenceNumber]?.scheduledAt ?? "",
        adminRemarks: current[referenceNumber]?.adminRemarks ?? "",
        [field]: value,
      },
    }));
  }

  async function assignTechnician(
    type: RequestType,
    referenceNumber: string
  ) {
    const draft = assignmentDrafts[referenceNumber];

    if (!draft?.technicianId) {
      setStatusMessage("Please select a technician.");
      return;
    }

    setAssigningReference(referenceNumber);
    setStatusMessage("");

    try {
      const response = await fetch("/api/admin/assign-technician", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          referenceNumber,
          technicianId: Number(draft.technicianId),
          scheduledAt: draft.scheduledAt,
          adminRemarks: draft.adminRemarks,
        }),
      });

      const text = await response.text();
      const data = text ? (JSON.parse(text) as AssignmentResponse) : null;

      if (!response.ok || !data?.success) {
        throw new Error(data?.message || "Unable to assign technician.");
      }

      setStatusMessage(data.message || "Technician assigned successfully.");
      await loadData(true);
    } catch (err) {
      setStatusMessage(
        err instanceof Error ? err.message : "Unable to assign technician."
      );
    } finally {
      setAssigningReference("");
    }
  }

  function renderAssignmentControls(
    type: RequestType,
    referenceNumber: string,
    assignedTechnician?: Technician | null
  ) {
    const draft = assignmentDrafts[referenceNumber] ?? {
      technicianId: "",
      scheduledAt: "",
      adminRemarks: "",
    };

    return (
      <div className="adm-assignment-box">
        <div className="adm-assignment-title">
          <UserRound size={17} />
          <strong>Technician assignment</strong>
        </div>

        {assignedTechnician && (
          <div className="adm-assigned-tech">
            Currently assigned: <strong>{assignedTechnician.fullName}</strong>
          </div>
        )}

        <div className="adm-assignment-grid">
          <label>
            <span>Technician</span>
            <select
              value={draft.technicianId}
              onChange={(event) =>
                updateAssignmentDraft(
                  referenceNumber,
                  "technicianId",
                  event.target.value
                )
              }
            >
              <option value="">Select technician</option>
              {technicians.map((technician) => (
                <option key={technician.id} value={technician.id}>
                  {technician.fullName} — {technician.status}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span>Schedule</span>
            <input
              type="datetime-local"
              value={draft.scheduledAt}
              onChange={(event) =>
                updateAssignmentDraft(
                  referenceNumber,
                  "scheduledAt",
                  event.target.value
                )
              }
            />
          </label>

          <label className="adm-assignment-remarks">
            <span>Admin remarks</span>
            <input
              type="text"
              value={draft.adminRemarks}
              placeholder="Optional instruction or note"
              onChange={(event) =>
                updateAssignmentDraft(
                  referenceNumber,
                  "adminRemarks",
                  event.target.value
                )
              }
            />
          </label>

          <button
            type="button"
            className="adm-assign-button"
            disabled={
              assigningReference === referenceNumber || !draft.technicianId
            }
            onClick={() => void assignTechnician(type, referenceNumber)}
          >
            {assigningReference === referenceNumber ? (
              <LoaderCircle size={16} className="adm-spin" />
            ) : (
              <UserRound size={16} />
            )}
            Assign Technician
          </button>
        </div>
      </div>
    );
  }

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
    <main className="adm-page">
      <div className="adm-layout">
        <aside className="adm-sidebar">
          <div className="adm-brand">
            <span className="adm-brand-icon">
              <Wifi size={24} />
            </span>
            <div>
              <strong>NVP Provider</strong>
              <small>Admin Console</small>
            </div>
          </div>

          <nav className="adm-nav">
            <button type="button" className="active">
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

          <div className="adm-sidebar-actions">
            <button
              type="button"
              className="adm-logout"
              onClick={() => void handleLogout()}
              disabled={loggingOut}
            >
              {loggingOut ? (
                <LoaderCircle size={17} className="adm-spin" />
              ) : (
                <LogOut size={17} />
              )}
              {loggingOut ? "Logging out..." : "Logout"}
            </button>

            <Link href="/" className="adm-home-link">
              <Home size={17} />
              Back to website
            </Link>
          </div>
        </aside>

        <section className="adm-content">
          <header className="adm-header">
            <div className="adm-header-copy">
              <span>Operations overview</span>
              <h1>Admin Dashboard</h1>
              <p>Monitor customer applications and support tickets.</p>
            </div>

            <button
              type="button"
              className="adm-refresh"
              onClick={() => void loadData(true)}
              disabled={refreshing}
            >
              {refreshing ? (
                <LoaderCircle size={18} className="adm-spin" />
              ) : (
                <RefreshCw size={18} />
              )}
              Refresh
            </button>
          </header>

          <section className="adm-stats">
            <article>
              <span className="adm-stat-icon red">
                <Activity size={21} />
              </span>
              <small>Total requests</small>
              <strong>{allRequests.length}</strong>
              <p>All customer requests</p>
            </article>

            <article>
              <span className="adm-stat-icon blue">
                <Router size={21} />
              </span>
              <small>Installations</small>
              <strong>{installations.length}</strong>
              <p>Fiber applications</p>
            </article>

            <article>
              <span className="adm-stat-icon amber">
                <AlertTriangle size={21} />
              </span>
              <small>Pending review</small>
              <strong>{pendingCount}</strong>
              <p>Needs attention</p>
            </article>

            <article>
              <span className="adm-stat-icon green">
                <CheckCircle2 size={21} />
              </span>
              <small>Completed</small>
              <strong>{completedCount}</strong>
              <p>Resolved or installed</p>
            </article>
          </section>

          <section className="adm-panel">
            <div className="adm-panel-head">
              <div>
                <span>Request management</span>
                <h2>Customer requests</h2>
              </div>

              <label className="adm-search">
                <Search size={18} />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search reference, customer, plan..."
                />
              </label>
            </div>

            {statusMessage && (
              <div className="adm-message">{statusMessage}</div>
            )}

            <div className="adm-tabs">
              <button
                type="button"
                className={tab === "installation" ? "active" : ""}
                onClick={() => setTab("installation")}
              >
                <Router size={17} />
                Installations
                <b>{installations.length}</b>
              </button>

              <button
                type="button"
                className={tab === "trouble" ? "active" : ""}
                onClick={() => setTab("trouble")}
              >
                <TicketCheck size={17} />
                Trouble Tickets
                <b>{tickets.length}</b>
              </button>
            </div>

            {loading && (
              <div className="adm-state">
                <LoaderCircle size={28} className="adm-spin" />
                <strong>Loading requests...</strong>
              </div>
            )}

            {!loading && error && (
              <div className="adm-state error">
                <AlertTriangle size={28} />
                <strong>{error}</strong>
              </div>
            )}

            {!loading && !error && tab === "installation" && (
              <div className="adm-card-list">
                {filteredInstallations.map((item) => (
                  <article className="adm-request-card" key={item.id}>
                    <div className="adm-request-top">
                      <div className="adm-reference">
                        <span className="adm-request-icon">
                          <Router size={18} />
                        </span>
                        <div>
                          <small>Installation request</small>
                          <strong>{item.referenceNumber}</strong>
                        </div>
                      </div>

                      <span className={`adm-status ${statusClass(item.status)}`}>
                        {item.status}
                      </span>
                    </div>

                    <div className="adm-details-grid">
                      <div>
                        <small>Customer</small>
                        <strong>{item.fullName}</strong>
                        <span>{item.mobileNumber}</span>
                      </div>
                      <div>
                        <small>Plan</small>
                        <strong>{item.selectedPlan}</strong>
                      </div>
                      <div>
                        <small>Location</small>
                        <strong>{item.barangay}</strong>
                        <span>{item.city}</span>
                      </div>
                      <div>
                        <small>Submitted</small>
                        <strong className="adm-date">
                          <CalendarDays size={14} />
                          {formatDate(item.createdAt)}
                        </strong>
                      </div>
                    </div>

                    {renderAssignmentControls(
                      "installation",
                      item.referenceNumber,
                      item.technician
                    )}

                    <div className="adm-action-row">
                      <select
                        value={
                          draftStatuses[item.referenceNumber] ?? item.status
                        }
                        onChange={(event) =>
                          setDraftStatuses((current) => ({
                            ...current,
                            [item.referenceNumber]: event.target.value,
                          }))
                        }
                      >
                        {installationStatuses.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        disabled={
                          savingReference === item.referenceNumber ||
                          (draftStatuses[item.referenceNumber] ?? item.status) ===
                            item.status
                        }
                        onClick={() =>
                          void updateRequestStatus(
                            "installation",
                            item.referenceNumber
                          )
                        }
                      >
                        {savingReference === item.referenceNumber ? (
                          <LoaderCircle size={16} className="adm-spin" />
                        ) : (
                          <Save size={16} />
                        )}
                        Save status
                      </button>
                    </div>
                  </article>
                ))}

                {filteredInstallations.length === 0 && (
                  <div className="adm-empty">
                    <FileText size={30} />
                    <strong>No installation requests found.</strong>
                  </div>
                )}
              </div>
            )}

            {!loading && !error && tab === "trouble" && (
              <div className="adm-card-list">
                {filteredTickets.map((item) => (
                  <article className="adm-request-card" key={item.id}>
                    <div className="adm-request-top">
                      <div className="adm-reference">
                        <span className="adm-request-icon trouble">
                          <Wrench size={18} />
                        </span>
                        <div>
                          <small>Trouble ticket</small>
                          <strong>{item.referenceNumber}</strong>
                        </div>
                      </div>

                      <span className={`adm-status ${statusClass(item.status)}`}>
                        {item.status}
                      </span>
                    </div>

                    <div className="adm-details-grid">
                      <div>
                        <small>Customer</small>
                        <strong>{item.accountName}</strong>
                        <span>{item.mobileNumber}</span>
                      </div>
                      <div>
                        <small>Issue</small>
                        <strong>{item.issueType}</strong>
                      </div>
                      <div>
                        <small>Account</small>
                        <strong>{item.accountNumber}</strong>
                      </div>
                      <div>
                        <small>Submitted</small>
                        <strong className="adm-date">
                          <CalendarDays size={14} />
                          {formatDate(item.createdAt)}
                        </strong>
                      </div>
                    </div>

                    {renderAssignmentControls(
                      "trouble",
                      item.referenceNumber,
                      item.technician
                    )}

                    <div className="adm-action-row">
                      <select
                        value={
                          draftStatuses[item.referenceNumber] ?? item.status
                        }
                        onChange={(event) =>
                          setDraftStatuses((current) => ({
                            ...current,
                            [item.referenceNumber]: event.target.value,
                          }))
                        }
                      >
                        {troubleStatuses.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        disabled={
                          savingReference === item.referenceNumber ||
                          (draftStatuses[item.referenceNumber] ?? item.status) ===
                            item.status
                        }
                        onClick={() =>
                          void updateRequestStatus(
                            "trouble",
                            item.referenceNumber
                          )
                        }
                      >
                        {savingReference === item.referenceNumber ? (
                          <LoaderCircle size={16} className="adm-spin" />
                        ) : (
                          <Save size={16} />
                        )}
                        Save status
                      </button>
                    </div>
                  </article>
                ))}

                {filteredTickets.length === 0 && (
                  <div className="adm-empty">
                    <FileText size={30} />
                    <strong>No trouble tickets found.</strong>
                  </div>
                )}
              </div>
            )}
          </section>
        </section>
      </div>
    </main>
  );
}