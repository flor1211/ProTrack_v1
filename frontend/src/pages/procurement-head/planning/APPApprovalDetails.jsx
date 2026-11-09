import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAlert } from "../../../contexts/useAlert";

import ProcurementHeadLayout from "../../../layouts/ProcurementHeadLayout";

import RejectAPPModal from "../../../components/procurement/modals/RejectAPPModal";

import {
    getAPPDetails,
    approveAPP,
} from "../../../services/planningService";

/* ---------- Design tokens (same as APPDetails) ---------- */
const CRIMSON = "var(--brand-primary)";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";
const fontFamily =
    'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

/* ---------- Status palette (same as APPDetails) ---------- */
const statusColors = {
    DRAFT: { bg: "#EAEAEA", color: "#555555" },
    SUBMITTED: { bg: "#E0F3F8", color: "#1E6F86" },
    UNDER_REVIEW: { bg: "#FFF3CD", color: "#8A6D00" },
    APPROVED: { bg: "#E6F4EA", color: "#1E7E34" },
    REJECTED: { bg: "#FCE6E6", color: "#C0392B" },
};

const getStatusColors = (status) =>
    statusColors[status] || { bg: "#EAEAEA", color: "#555555" };

const statusLabel = (status) => String(status || "—").replaceAll("_", " ");

const styles = {
    cardGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
        gap: "16px",
        marginBottom: "16px",
    },
    statCard: {
        borderRadius: "12px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#ffffff",
        padding: "18px 20px",
    },
    statHeader: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        marginBottom: "14px",
    },
    statLabel: {
        fontSize: "12px",
        fontWeight: 700,
        letterSpacing: "0.03em",
        color: CRIMSON,
        margin: 0,
        fontFamily,
    },
    statValue: {
        fontSize: "24px",
        fontWeight: 800,
        color: INK,
        lineHeight: 1.1,
        margin: 0,
        fontFamily,
    },
    statSubtext: {
        fontSize: "12.5px",
        color: MUTED,
        margin: "4px 0 0",
        fontFamily,
    },
};

/* ---------- Helpers ---------- */
const formatCurrency = (amount) =>
    Number(amount || 0).toLocaleString("en-PH", {
        style: "currency",
        currency: "PHP",
    });

const formatDate = (value) => {
    if (!value) return "—";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString();
};

const formatTimelineDate = (value) => {
    if (!value) return "—";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
    }); // e.g. "October 7, 2026 at 05:39 PM"
};

/* ---------- Icons ---------- */
const IconList = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M7 3h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M14 3v5h5" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M9 13h6M9 17h6" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
);

const IconPeso = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <path d="M9 8h4.5a2.5 2.5 0 0 1 0 5H9m0 0V7m0 4v6m-1.5-8H14M7.5 12H14" stroke="var(--brand-primary)" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
);

const IconStatus = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <path d="M8 12.5l2.8 2.8L16 9.5" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const IconCheck = () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M5 12.5l4.5 4.5L19 7" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

/* ---------- Shared UI pieces (same as APPDetails) ---------- */
const BackButton = ({ onClick }) => (
    <button
        type="button"
        onClick={onClick}
        title="Back"
        style={{
            background: "none",
            border: "1px solid #D1D5DB",
            borderRadius: 6,
            width: 34,
            height: 34,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            flexShrink: 0,
        }}
    >
        <svg width="10" height="16" viewBox="0 0 10 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M8 2L2 8L8 14" stroke="var(--brand-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    </button>
);

const PageTitle = ({ title, subtitle, onBack }) => (
    <div className="d-flex align-items-center gap-3 mb-4">
        <BackButton onClick={onBack} />
        <div>
            <h4 className="mb-0 fw-bold" style={{ fontSize: "1.4rem", color: "#1F2329", fontFamily }}>
                {title}
            </h4>
            <p className="mb-0 text-muted" style={{ fontSize: "0.88rem", fontFamily }}>
                {subtitle}
            </p>
        </div>
    </div>
);

const InfoField = ({ label, children, cols = "col-md-3", plain = false }) => (
    <div className={cols}>
        <div
            className="text-uppercase small fw-bold mb-1"
            style={{ letterSpacing: "0.5px", color: MUTED }}
        >
            {label}
        </div>

        <div
            className={plain ? "" : "fw-bold"}
            style={{ color: "#000000", lineHeight: 1.6 }}
        >
            {children}
        </div>
    </div>
);

const SectionHeader = ({ title, children }) => (
    <div
        className="d-flex justify-content-between align-items-center px-3 py-3"
        style={{ backgroundColor: "#ffffff", color: CRIMSON, borderRadius: "0.375rem 0.375rem 0 0" }}
    >
        <span className="fw-bold">{title}</span>
        {children}
    </div>
);

const Th = ({ children, align = "text-center", style = {}, className = "" }) => (
    <th
        className={`text-uppercase small fw-semibold py-3  ${align} ${className}`}
        style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)", whiteSpace: "nowrap", ...style }}
    >
        {children}
    </th>
);

const StatusBadge = ({ status }) => {
    const colors = getStatusColors(status);

    return (
        <span
            className="badge rounded-pill px-3 py-2"
            style={{
                backgroundColor: colors.bg,
                color: colors.color,
                fontWeight: 600,
                fontSize: "0.75rem",
                whiteSpace: "nowrap",
            }}
        >
            {statusLabel(status)}
        </span>
    );
};

/* ---------- Page ---------- */
const APPApprovalDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { showAlert } = useAlert();

    const [app, setApp] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [approving, setApproving] = useState(false);

    const [showRejectModal, setShowRejectModal] = useState(false);

    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 10;

    useEffect(() => {
        fetchAPP();
    }, [id]);

    const fetchAPP = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getAPPDetails(id);

            if (response?.data?.success === false) {
                setError(response?.data?.message || "Failed to load APP details.");
                return;
            }

            setApp(response?.data?.data || null);
        } catch (err) {
            console.error("Failed to load APP.", err);
            setError(err?.response?.data?.message || "Failed to load APP details.");
        } finally {
            setLoading(false);
        }
    };

    /* ---------- Handlers ---------- */
    const handleApprove = async () => {
        if (!window.confirm("Are you sure you want to approve this APP?")) return;

        try {
            setApproving(true);

            await approveAPP(id);

            showAlert({ type: "success", message: "APP approved successfully." });

            navigate("/head/apps");
        } catch (err) {
            console.error(err);
            showAlert({
                type: "error",
                message: err?.response?.data?.message || "Unable to approve APP.",
            });
        } finally {
            setApproving(false);
        }
    };

    /* ---------- Loading / error ---------- */
    if (loading) {
        return (
            <ProcurementHeadLayout>
                <div className="p-5 text-center">
                    <div className="spinner-border" style={{ color: CRIMSON }} />
                </div>
            </ProcurementHeadLayout>
        );
    }

    if (error || !app) {
        return (
            <ProcurementHeadLayout>
                <PageTitle
                    title="APP Approval Details"
                    subtitle="Review the submitted Annual Procurement Plan."
                    onBack={() => navigate("/head/apps")}
                />

                <div className="border rounded p-4 text-center" style={{ backgroundColor: "#fff", fontFamily }}>
                    <div className="fw-bold mb-2" style={{ color: CRIMSON, fontSize: "1.1rem" }}>
                        Unable to Load APP
                    </div>

                    <div className="text-muted mb-3">
                        {error || "APP details could not be found."}
                    </div>

                    <button
                        type="button"
                        className="btn"
                        onClick={fetchAPP}
                        style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)", borderColor: CRIMSON, color: "#fff" }}
                    >
                        Try Again
                    </button>
                </div>
            </ProcurementHeadLayout>
        );
    }

    /* ---------- Derived data ---------- */
    const ppmps = Array.isArray(app.ppmps) ? app.ppmps : [];
    const totalPPMPs = app.total_ppmps ?? ppmps.length;
    const isRejected = app.status === "REJECTED";

    const pageCount = Math.max(1, Math.ceil(ppmps.length / pageSize));
    const safePage = Math.min(currentPage, pageCount);
    const visiblePPMPs = ppmps.slice((safePage - 1) * pageSize, safePage * pageSize);

    const timelineEvents = [
        {
            label: "Created",
            name: app.generated_by_name || "—",
            date: app.created_at,
            done: Boolean(app.created_at),
        },
        {
            label: "Submitted",
            name: app.generated_by_name || "—",
            date: app.submitted_at,
            done: Boolean(app.submitted_at),
        },
        isRejected
            ? {
                  label: "Rejected",
                  name: app.rejected_by_name || "—",
                  date: app.rejected_at,
                  done: Boolean(app.rejected_at),
              }
            : {
                  label: "Approved",
                  name: app.approved_by_name || "—",
                  date: app.approved_at,
                  done: Boolean(app.approved_at),
              },
    ];

    return (
        <ProcurementHeadLayout>

            {/* =================================================
                HEADER
            ================================================== */}

            <PageTitle
                title="APP Approval Details"
                subtitle="Review the submitted Annual Procurement Plan."
                onBack={() => navigate("/head/apps")}
            />

            {/* =================================================
                KPIs (3)
            ================================================== */}

            <div style={styles.cardGrid}>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconList />
                        <p style={styles.statLabel}>ATTACHED PPMPS</p>
                    </div>
                    <p style={styles.statValue}>{totalPPMPs}</p>
                    <p style={styles.statSubtext}>Department plans included</p>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconPeso />
                        <p style={styles.statLabel}>TOTAL BUDGET</p>
                    </div>
                    <p style={styles.statValue}>{formatCurrency(app.total_budget)}</p>
                    <p style={styles.statSubtext}>Combined requested amount</p>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconStatus />
                        <p style={styles.statLabel}>STATUS</p>
                    </div>
                    <div style={{ minHeight: 26, display: "flex", alignItems: "center" }}>
                        <StatusBadge status={app.status} />
                    </div>
                    <p style={styles.statSubtext}>FY {app.fiscal_year || "—"}</p>
                </div>

            </div>

            {/* =================================================
                GENERAL INFORMATION
            ================================================== */}

            <div className="border rounded mb-4" style={{ fontFamily }}>

                <SectionHeader title="General Information" />

                <div className="px-4 pb-3 pt-2">
                    <div className="row g-4">

                        <InfoField label="Fiscal Year">
                            FY {app.fiscal_year || "—"}
                        </InfoField>

                        <InfoField label="Status">
                            <StatusBadge status={app.status} />
                        </InfoField>

                        <InfoField label="Generated By">
                            {app.generated_by_name || "—"}
                        </InfoField>

                        <InfoField label="Submitted Date">
                            {formatDate(app.submitted_at)}
                        </InfoField>

                        <InfoField label="Total Budget">
                            <span style={{ color: CRIMSON }}>
                                {formatCurrency(app.total_budget)}
                            </span>
                        </InfoField>

                        <InfoField label="Total PPMPs">
                            {totalPPMPs}
                        </InfoField>

                    </div>
                </div>

            </div>

            {/* =================================================
                ATTACHED PPMPS
            ================================================== */}

            <div className="border rounded" style={{ fontFamily }}>

                <SectionHeader title="Attached PPMPs">
                    <span className="small text-muted fw-normal">
                        {ppmps.length} PPMP{ppmps.length !== 1 ? "s" : ""}
                    </span>
                </SectionHeader>

                <div className="table-responsive">
                    <table className="table align-middle mb-0">

                        <thead>
                            <tr style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)" }}>
                                <Th align="text-start" className="ps-3">Department</Th>
                                <Th>Total Budget</Th>
                                <Th>Status</Th>
                                <Th>Approved By</Th>
                                <Th className="pe-3">Approved At</Th>
                            </tr>
                        </thead>

                        <tbody>
                            {visiblePPMPs.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="text-center py-4 text-muted">
                                        No PPMPs attached.
                                    </td>
                                </tr>
                            ) : (
                                visiblePPMPs.map((ppmp) => (
                                    <tr key={ppmp.id}>

                                        <td className="ps-3 fw-bold">{ppmp.department || "—"}</td>

                                        <td className="text-center text-nowrap fw-bold">
                                            {formatCurrency(ppmp.total_budget)}
                                        </td>

                                        <td className="text-center">
                                            <StatusBadge status={ppmp.status} />
                                        </td>

                                        <td className="text-center">{ppmp.approved_by_name || "—"}</td>

                                        <td className="text-center text-nowrap pe-3">
                                            {formatDate(ppmp.approved_at)}
                                        </td>

                                    </tr>
                                ))
                            )}
                        </tbody>

                    </table>
                </div>

            </div>

            {/* =================================================
                PAGINATION
            ================================================== */}

            <div className="d-flex justify-content-between align-items-center mt-3 mb-4" style={{ fontFamily }}>

                <span className="small text-muted">
                    Showing{" "}
                    {ppmps.length === 0 ? 0 : (safePage - 1) * pageSize + 1}
                    -
                    {Math.min(safePage * pageSize, ppmps.length)}{" "}
                    of {ppmps.length} PPMPs
                </span>

                <nav>
                    <ul className="pagination pagination-sm mb-0">

                        <li className={`page-item ${safePage === 1 ? "disabled" : ""}`}>
                            <button
                                type="button"
                                className="page-link"
                                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                            >
                                ‹
                            </button>
                        </li>

                        {Array.from({ length: pageCount }, (_, index) => (
                            <li
                                className={`page-item ${safePage === index + 1 ? "active" : ""}`}
                                key={index + 1}
                            >
                                <button
                                    type="button"
                                    className="page-link"
                                    style={
                                        safePage === index + 1
                                            ? { backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)", borderColor: CRIMSON }
                                            : {}
                                    }
                                    onClick={() => setCurrentPage(index + 1)}
                                >
                                    {index + 1}
                                </button>
                            </li>
                        ))}

                        <li className={`page-item ${safePage === pageCount ? "disabled" : ""}`}>
                            <button
                                type="button"
                                className="page-link"
                                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, pageCount))}
                            >
                                ›
                            </button>
                        </li>

                    </ul>
                </nav>

            </div>

            {/* =================================================
                ACTION BUTTONS
            ================================================== */}

            {app.status === "SUBMITTED" && (
                <div className="d-flex justify-content-end gap-2 mb-4" style={{ fontFamily }}>
                    <button
                        type="button"
                        className="btn btn-outline-secondary px-4"
                        onClick={() => setShowRejectModal(true)}
                    >
                        Reject APP
                    </button>

                    <button
                        type="button"
                        className="btn px-4"
                        style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)", color: "#fff" }}
                        onClick={handleApprove}
                        disabled={approving}
                    >
                        {approving ? (
                            <>
                                <span className="spinner-border spinner-border-sm me-2" role="status" />
                                Approving...
                            </>
                        ) : (
                            "Approve APP"
                        )}
                    </button>
                </div>
            )}

            {/* =================================================
                    ACTIVITY TIMELINE
                ================================================== */}

                <div
                    className="mb-4"
                    style={{
                        fontFamily,
                        backgroundColor: "#ffffff",
                        border: "1px solid #F0EDEA",
                        borderRadius: "12px",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
                        overflow: "hidden",
                    }}
                >
                    <div
                        className="px-4 py-3"
                        style={{ borderBottom: "1px solid #EEEEEE" }}
                    >
                        <span className="fw-bold" style={{ color: CRIMSON }}>
                            Activity Timeline
                        </span>
                    </div>

                    <div className="px-4 pt-4 pb-4">
                        {timelineEvents.map((event, index) => {
                            const isLast = index === timelineEvents.length - 1;

                            return (
                                <div className="d-flex" key={event.label}>
                                    {/* Dot + connector */}
                                    <div
                                        className="d-flex flex-column align-items-center"
                                        style={{ width: 20, flexShrink: 0, paddingTop: 5 }}
                                    >
                                        <div
                                            style={{
                                                width: 14,
                                                height: 14,
                                                borderRadius: "50%",
                                                backgroundColor: event.done ? CRIMSON : "#D9D9D9",
                                                flexShrink: 0,
                                            }}
                                        />
                                        {!isLast && (
                                            <div
                                                style={{
                                                    width: 2,
                                                    flexGrow: 1,
                                                    minHeight: 48,
                                                    marginTop: 4,
                                                    marginBottom: 4,
                                                    backgroundColor: "#E8D3D6",
                                                }}
                                            />
                                        )}
                                    </div>

                                    {/* Text */}
                                    <div
                                        style={{
                                            flexGrow: 1,
                                            paddingLeft: "1rem",
                                            paddingBottom: isLast ? 0 : "1.1rem",
                                        }}
                                    >
                                        <div
                                            className="fw-bold"
                                            style={{
                                                fontSize: "1rem",
                                                color: event.done ? "#000000" : "#9CA3AF",
                                            }}
                                        >
                                            {event.label}
                                        </div>
                                        <div
                                            style={{
                                                fontSize: "0.92rem",
                                                color: event.done ? "#6B6B6B" : "#B0B5BB",
                                            }}
                                        >
                                            {event.name}
                                        </div>
                                        <div
                                            style={{
                                                fontSize: "0.92rem",
                                                color: event.done ? MUTED : "#C6C9CD",
                                            }}
                                        >
                                            {formatTimelineDate(event.date)}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

            {/* =================================================
                MODALS
            ================================================== */}

            <RejectAPPModal
                show={showRejectModal}
                handleClose={() => setShowRejectModal(false)}
                appId={app.id}
                onSuccess={() => {
                    setShowRejectModal(false);
                    navigate("/head/apps");
                }}
            />

        </ProcurementHeadLayout>
    );
};

export default APPApprovalDetails;
