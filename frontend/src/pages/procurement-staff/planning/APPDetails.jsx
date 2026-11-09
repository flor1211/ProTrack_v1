import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import ProcurementStaffLayout from "../../../layouts/ProcurementStaffLayout";

import AttachPPMPModal from "../../../components/procurement/modals/AttachPPMPModal";

import {
    getAPPDetails,
    submitAPP,
} from "../../../services/planningService";
import { useAlert } from "../../../contexts/useAlert";

/* ---------- Design tokens (same as PPMP pages) ---------- */
const CRIMSON = "var(--brand-primary)";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";
const fontFamily =
    'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

/* ---------- Status palette (same colors as the list pages) ---------- */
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
    /* Summary card */
    statCard: {
        borderRadius: "12px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#ffffff",
        padding: "18px 20px",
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

const actionButtonStyle = {
    backgroundColor: CRIMSON,
    border: `1px solid ${CRIMSON}`,
    color: "#FFFFFF",
    borderRadius: "6px",
    fontSize: "0.8rem",
    fontWeight: 600,
    whiteSpace: "nowrap",
    padding: "0.35rem 0.7rem",
};

const outlineButtonStyle = {
    border: `1px solid ${CRIMSON}`,
    color: CRIMSON,
    backgroundColor: "#FFFFFF",
    borderRadius: "6px",
    fontSize: "0.8rem",
    fontWeight: 600,
    whiteSpace: "nowrap",
    padding: "0.35rem 0.7rem",
    display: "flex",
    alignItems: "center",
    gap: "6px",
};

/* ---------- Icons ---------- */
const IconLink = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M9 15l6-6" stroke="var(--brand-primary)" strokeWidth="1.8" strokeLinecap="round"/>
        <path d="M11 7l1-1a3.5 3.5 0 015 5l-1 1M13 17l-1 1a3.5 3.5 0 01-5-5l1-1" stroke="var(--brand-primary)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

const IconSend = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M22 2L11 13" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M22 2l-7 20-4-9-9-4 20-7z" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

/* ---------- Shared UI pieces ---------- */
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
        className={`text-uppercase small fw-semibold py-3 ${align} ${className}`}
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
const APPDetails = () => {
    const { showAlert } = useAlert();
    const { id } = useParams();
    const navigate = useNavigate();

    const [app, setApp] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const [showAttachModal, setShowAttachModal] = useState(false);

    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 10;

    useEffect(() => {
        loadAPP();
    }, [id]);

    /*
     * `silent` = refresh without swapping the whole page for the spinner,
     * so open modals / current page are not unmounted after a save.
     */
    const loadAPP = async ({ silent = false } = {}) => {
        try {
            if (!silent) setLoading(true);
            setError("");

            const response = await getAPPDetails(id);

            if (response?.data?.success === false) {
                setError(response?.data?.message || "Failed to load APP details.");
                return;
            }

            setApp(response?.data?.data || null);
        } catch (err) {
            console.error("Failed to load APP details:", err);
            setError(err?.response?.data?.message || "Failed to load APP details.");
        } finally {
            setLoading(false);
        }
    };

    /* ---------- Handlers ---------- */
    const handleSubmitAPP = async () => {
        if (!window.confirm("Submit this Annual Procurement Plan?")) return;

        try {
            setSubmitting(true);

            await submitAPP(id);

            showAlert({ type: "success", message: "APP submitted successfully." });

            navigate("/staff/apps");
        } catch (err) {
            console.error(err);

            showAlert({ type: "error", message: err?.response?.data?.message || "Unable to submit APP." });
        } finally {
            setSubmitting(false);
        }
    };

    /* ---------- Loading / error ---------- */
    if (loading) {
        return (
            <ProcurementStaffLayout>
                <div className="p-5 text-center">
                    <div className="spinner-border" style={{ color: CRIMSON }} />
                </div>
            </ProcurementStaffLayout>
        );
    }

    if (error || !app) {
        return (
            <ProcurementStaffLayout>
                <PageTitle
                    title="APP Details"
                    subtitle="View the details and PPMPs included in this Annual Procurement Plan."
                    onBack={() => navigate("/staff/apps")}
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
                        onClick={() => loadAPP()}
                        style={{ backgroundColor: CRIMSON, borderColor: CRIMSON, color: "#fff" }}
                    >
                        Try Again
                    </button>
                </div>
            </ProcurementStaffLayout>
        );
    }

    /* ---------- Derived data ---------- */
    const ppmps = Array.isArray(app.ppmps) ? app.ppmps : [];
    const totalPPMPs = app.total_ppmps ?? ppmps.length;
    const isDraft = app.status === "DRAFT";

    const pageCount = Math.max(1, Math.ceil(ppmps.length / pageSize));
    const safePage = Math.min(currentPage, pageCount);
    const visiblePPMPs = ppmps.slice((safePage - 1) * pageSize, safePage * pageSize);

    return (
        <ProcurementStaffLayout>

            {/* =================================================
                HEADER
            ================================================== */}

            <PageTitle
                title="APP Details"
                subtitle="View the details and PPMPs included in this Annual Procurement Plan."
                onBack={() => navigate("/staff/apps")}
            />

            {/* =================================================
                SUMMARY CARD
            ================================================== */}

            <div
                style={{
                    ...styles.statCard,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "16px",
                    flexWrap: "wrap",
                    marginBottom: "16px",
                }}
            >
                <div>
                    <h3 className="mb-0 fw-bold" style={{ fontSize: "1.4rem", color: INK, fontFamily }}>
                        FY {app.fiscal_year || "—"}
                    </h3>

                    <p className="mb-0 mt-1" style={{ fontSize: "0.88rem", color: MUTED, fontFamily }}>
                        Annual Procurement Plan • {totalPPMPs} PPMP{totalPPMPs !== 1 ? "s" : ""} • {formatCurrency(app.total_budget)}
                    </p>
                </div>

                <StatusBadge status={app.status} />
            </div>

            {/* =================================================
                GENERAL INFORMATION
            ================================================== */}

            <div className="border rounded mb-4">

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

                        <InfoField label="Created Date">
                            {formatDate(app.created_at)}
                        </InfoField>

                        <InfoField label="Approved By">
                            {app.approved_by_name || "—"}
                        </InfoField>

                        <InfoField label="Approved Date">
                            {formatDate(app.approved_at)}
                        </InfoField>

                        <InfoField label="Total Budget">
                            <span style={{ color: CRIMSON }}>
                                {formatCurrency(app.total_budget)}
                            </span>
                        </InfoField>

                        <InfoField label="Attached PPMPs">
                            {totalPPMPs}
                        </InfoField>

                    </div>
                </div>

            </div>


            {/* =================================================
                ATTACHED PPMPS
            ================================================== */}

            <div className="border rounded">

                <SectionHeader title="Attached PPMPs">
                    <div className="d-flex align-items-center gap-3">
                        <span className="small text-muted fw-normal">
                            {ppmps.length} PPMP{ppmps.length !== 1 ? "s" : ""}
                        </span>

                        {isDraft && (
                            <button
                                type="button"
                                className="btn btn-sm"
                                onClick={() => setShowAttachModal(true)}
                                style={outlineButtonStyle}
                            >
                                <IconLink />
                                Attach
                            </button>
                        )}
                    </div>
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

            <div className="d-flex justify-content-between align-items-center mt-3 mb-4">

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
                                            ? { backgroundColor: CRIMSON, borderColor: CRIMSON }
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
                MODALS
            ================================================== */}

            <AttachPPMPModal
                show={showAttachModal}
                onHide={() => setShowAttachModal(false)}
                appId={id}
                onSuccess={() => {
                    setShowAttachModal(false);
                    loadAPP({ silent: true });
                }}
            />

        </ProcurementStaffLayout>
    );
};

export default APPDetails;