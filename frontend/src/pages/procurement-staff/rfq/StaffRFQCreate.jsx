import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import ProcurementStaffLayout from "../../../layouts/ProcurementStaffLayout";

import { getPRDetails } from "../../../services/procurementService";
import { createRFQ } from "../../../services/rfqService";

/* ---------- Design tokens ---------- */
const CRIMSON = "#8B0000";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";
/* Explicit font stack — matches Bootstrap's default so cards, tables,
   inputs, and buttons all render the SAME typeface as the other pages. */
const fontFamily = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

const styles = {
    statCard: {
        borderRadius: "12px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#ffffff",
        padding: "18px 20px",
    },
    /* Every action button: red background, white text / icon */
    primaryBtn: {
        height: "40px",
        borderRadius: "6px",
        border: "none",
        padding: "0 18px",
        fontSize: "15px",
        fontWeight: 600,
        color: "#FFFFFF",
        backgroundColor: CRIMSON,
        display: "flex",
        alignItems: "center",
        gap: "8px",
        cursor: "pointer",
        whiteSpace: "nowrap",
        fontFamily,
    },
    dateInput: {
        height: "40px",
        borderRadius: "10px",
        border: "1px solid #E8E6E1",
        padding: "0 12px",
        fontSize: "14px",
        color: "#3A3A3A",
        outline: "none",
        backgroundColor: "#FFFFFF",
        fontFamily,
        width: "100%",
        boxSizing: "border-box",
    },
    /* Closing schedule panel */
    scheduleBox: {
        display: "flex",
        alignItems: "center",
        gap: "16px",
        padding: "16px 18px",
        borderRadius: "12px",
        border: "1px solid #EBD5D5",
        backgroundColor: "#FFF8F7",
    },
    scheduleIconTile: {
        width: "48px",
        height: "48px",
        borderRadius: "12px",
        backgroundColor: "#FFFFFF",
        border: "1px solid #EBD5D5",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
    },
    scheduleLabel: {
        fontSize: "11px",
        fontWeight: 700,
        letterSpacing: "0.06em",
        textTransform: "uppercase",
        color: CRIMSON,
        marginBottom: "2px",
        fontFamily,
    },
    scheduleDate: {
        fontSize: "1.25rem",
        fontWeight: 800,
        color: INK,
        lineHeight: 1.25,
        fontFamily,
    },
    scheduleMeta: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        flexWrap: "wrap",
        marginTop: "6px",
    },
    timePill: {
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        padding: "3px 10px",
        borderRadius: "999px",
        backgroundColor: "#FFFFFF",
        border: "1px solid #EBD5D5",
        color: CRIMSON,
        fontSize: "12.5px",
        fontWeight: 700,
        fontFamily,
    },
    /* ---------- Confirm modal ---------- */
    modalOverlay: {
        position: "fixed",
        inset: 0,
        zIndex: 1050,
        backgroundColor: "rgba(20, 20, 20, 0.55)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
    },
    modalCard: {
        width: "100%",
        maxWidth: "340px",
        backgroundColor: "#FFFFFF",
        borderRadius: "16px",
        padding: "22px 22px 20px",
        textAlign: "center",
        boxShadow: "0 18px 44px rgba(0,0,0,0.26)",
        fontFamily,
    },
    modalIconCircle: {
        width: "48px",
        height: "48px",
        margin: "0 auto 12px",
        borderRadius: "50%",
        background: `linear-gradient(135deg, ${CRIMSON}, #6E0000)`,
        boxShadow: "0 6px 16px rgba(139, 0, 0, 0.3)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
    },
    modalTitle: {
        margin: "0 0 6px",
        fontSize: "1.05rem",
        fontWeight: 800,
        color: "#111827",
        fontFamily,
    },
    modalText: {
        margin: "0 auto",
        maxWidth: "280px",
        fontSize: "0.85rem",
        lineHeight: 1.5,
        color: "#6B7280",
        fontFamily,
    },
    modalActions: {
        display: "flex",
        gap: "10px",
        marginTop: "18px",
    },
    modalBackBtn: {
        flex: 1,
        height: "38px",
        borderRadius: "8px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#FFFFFF",
        color: "#3A3A3A",
        fontSize: "14px",
        fontWeight: 700,
        cursor: "pointer",
        fontFamily,
    },
    modalContinueBtn: {
        flex: 1,
        height: "38px",
        borderRadius: "8px",
        border: "none",
        background: `linear-gradient(90deg, ${CRIMSON}, #6E0000)`,
        color: "#FFFFFF",
        fontSize: "14px",
        fontWeight: 700,
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "8px",
        fontFamily,
    },
};

/* ---------- Status palette (same colors as the list pages) ---------- */
const statusColors = {
    NOT_CREATED: { bg: "#EAEAEA", color: "#555555", label: "Not Created" },
    EXISTS: { bg: "#EAEAEA", color: "#555555", label: "RFQ Exists" },
    DRAFT: { bg: "#EAEAEA", color: "#555555", label: "Draft" },
    APPROVED: { bg: "#E6F4EA", color: "#1E7E34", label: "Approved" },
    BAC: { bg: "#E0F3F8", color: "#1E6F86", label: "BAC Processing" },
};

/* ---------- Icons (inline SVG, same style as the other pages) ---------- */
const BackButton = ({ onClick }) => (
    <button
        type="button"
        onClick={onClick}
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
            <path d="M8 2L2 8L8 14" stroke="#8B0000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
    </button>
);

const IconCalendarClock = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="3" y="5" width="18" height="16" rx="2" stroke="#8B0000" strokeWidth="1.7"/>
        <path d="M3 9.5h18" stroke="#8B0000" strokeWidth="1.7"/>
        <path d="M8 3v4M16 3v4" stroke="#8B0000" strokeWidth="1.7" strokeLinecap="round"/>
        <path d="M12 13v3l2 1" stroke="#8B0000" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

const IconClockSmall = () => (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke="#8B0000" strokeWidth="2"/>
        <path d="M12 7v5l3 2" stroke="#8B0000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

const IconInfo = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke="#8A8A8A" strokeWidth="1.8"/>
        <path d="M12 11v5M12 8h.01" stroke="#8A8A8A" strokeWidth="2" strokeLinecap="round"/>
    </svg>
);

const IconCheckCircleGreen = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke="#1E7E34" strokeWidth="1.8"/>
        <path d="M8 12.5l2.5 2.5L16 9.5" stroke="#1E7E34" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

/* White icons — used inside the red buttons / circles */
const IconFileWhite = () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M6 3h8l4 4v14H6V3z" stroke="#FFFFFF" strokeWidth="2" strokeLinejoin="round"/>
        <path d="M14 3v4h4M9 12h6M9 16h4" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

const IconFileLarge = () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M6 3h8l4 4v14H6V3z" stroke="#FFFFFF" strokeWidth="1.8" strokeLinejoin="round"/>
        <path d="M14 3v4h4M9 12h6M9 16h4" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

const IconEyeWhite = () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" stroke="#FFFFFF" strokeWidth="2" strokeLinejoin="round"/>
        <circle cx="12" cy="12" r="3" stroke="#FFFFFF" strokeWidth="2"/>
    </svg>
);

/* ---------- Helpers ---------- */
const toDateTimeLocal = (date) => {
    const d = new Date(date);
    const pad = (n) => String(n).padStart(2, "0");

    return [
        `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
        `${pad(d.getHours())}:${pad(d.getMinutes())}`,
    ].join("T");
};

const normalizeText = (value) =>
    String(value || "")
        .trim()
        .toUpperCase()
        .replaceAll("-", "_")
        .replaceAll(" ", "_");

const formatCurrency = (amount) =>
    Number(amount || 0).toLocaleString("en-PH", {
        style: "currency",
        currency: "PHP",
    });

const formatMethod = (method) => {
    if (!method) return "-";

    return String(method)
        .replaceAll("_", " ")
        .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

const parseDate = (date) => {
    if (!date) return null;

    const parsed = new Date(date);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
};

/* Letter month date only, e.g. "October 21, 2026" */
const formatDateOnly = (date) => {
    const parsed = parseDate(date);
    if (!parsed) return "-";

    return parsed.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
    });
};

/* Time only, e.g. "10:00 AM" */
const formatTimeOnly = (date) => {
    const parsed = parseDate(date);
    if (!parsed) return "-";

    return parsed.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
    });
};

/* Weekday, e.g. "Wednesday" */
const formatWeekday = (date) => {
    const parsed = parseDate(date);
    if (!parsed) return "";

    return parsed.toLocaleDateString("en-US", { weekday: "long" });
};

/* "in 13 days" / "Deadline passed" */
const getCountdownText = (date) => {
    const parsed = parseDate(date);
    if (!parsed) return "";

    const diff = parsed.getTime() - Date.now();
    if (diff <= 0) return "Deadline passed";

    const days = Math.ceil(diff / 86400000);
    if (days <= 1) return "Closes within a day";

    return `in ${days} days`;
};

/* True when the backend says an RFQ was already made for this PR */
const isAlreadyExistsError = (err) => {
    const message = String(
        err?.response?.data?.message || err?.response?.data?.detail || ""
    ).toLowerCase();

    return err?.response?.status === 409 || message.includes("already exist");
};

/* ---------- Shared components ---------- */
const StatusBadge = ({ config }) => (
    <span
        className="badge rounded-pill px-3 py-2"
        style={{
            backgroundColor: config.bg,
            color: config.color,
            fontWeight: 600,
            fontSize: "0.75rem",
            whiteSpace: "nowrap",
        }}
    >
        {config.label}
    </span>
);

const InfoField = ({ label, children, cols = "col-md-4", plain = false }) => (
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

const Th = ({ children, className = "" }) => (
    <th
        className={`text-uppercase small fw-semibold py-3 text-white ${className}`}
        style={{ backgroundColor: CRIMSON, whiteSpace: "nowrap" }}
    >
        {children}
    </th>
);

const PageTitle = ({ onBack }) => (
    <div className="d-flex align-items-center gap-3 mb-4">
        <BackButton onClick={onBack} />
        <div>
            <h4 className="mb-0 fw-bold" style={{ fontSize: "1.4rem", color: "#1F2329", fontFamily }}>
                Create Request for Quotation
            </h4>
            <p className="mb-0 text-muted" style={{ fontSize: "0.88rem", fontFamily }}>
                Prepare the RFQ draft before supplier invitations.
            </p>
        </div>
    </div>
);

/* fill = true -> card stretches to the full height of its column (equal-height cards) */
const SectionCard = ({ title, subtitle, right, children, fill = false }) => (
    <div className={`border rounded ${fill ? "h-100 d-flex flex-column" : "mb-4"}`}>
        <div
            className="d-flex align-items-center justify-content-between gap-3 flex-wrap px-3 py-3"
            style={{ backgroundColor: "#ffffff", borderRadius: "0.375rem 0.375rem 0 0" }}
        >
            <div>
                <span className="fw-bold" style={{ color: CRIMSON }}>{title}</span>
                {subtitle && (
                    <div className="small text-muted" style={{ fontFamily }}>{subtitle}</div>
                )}
            </div>

            {right}
        </div>

        <div className="px-4 pb-3 pt-2">{children}</div>
    </div>
);

const TableCard = ({ title, subtitle, right, children }) => (
    <div className="border rounded mb-4">
        <div
            className="d-flex align-items-center justify-content-between gap-3 flex-wrap px-3 py-3"
            style={{ backgroundColor: "#ffffff", borderRadius: "0.375rem 0.375rem 0 0" }}
        >
            <div>
                <span className="fw-bold" style={{ color: CRIMSON }}>{title}</span>
                {subtitle && (
                    <div className="small text-muted" style={{ fontFamily }}>{subtitle}</div>
                )}
            </div>

            {right}
        </div>

        {children}
    </div>
);

const Alert = ({ tone = "error", children }) => {
    const palette = {
        error: { bg: "#FCE6E6", border: "#F1C8C8", color: "#A42B2B" },
        success: { bg: "#E6F4EA", border: "#CBE8D6", color: "#1E7E34" },
    }[tone];

    return (
        <div
            className="alert"
            role="alert"
            style={{
                backgroundColor: palette.bg,
                border: `1px solid ${palette.border}`,
                color: palette.color,
                fontFamily,
            }}
        >
            {children}
        </div>
    );
};

/* ---------- Centered confirm modal (Back / Continue) ---------- */
const ConfirmCreateModal = ({ show, prNumber, loading, onBack, onContinue }) => {
    if (!show) return null;

    return (
        <div
            style={styles.modalOverlay}
            className="staff-rfq-overlay"
            onClick={() => {
                if (!loading) onBack();
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="create-rfq-title"
                style={styles.modalCard}
                className="staff-rfq-modal"
                onClick={(e) => e.stopPropagation()}
            >
                <div style={styles.modalIconCircle}>
                    <IconFileLarge />
                </div>

                <h4 id="create-rfq-title" style={styles.modalTitle}>
                    Create RFQ Draft?
                </h4>

                <p style={styles.modalText}>
                    Create the RFQ for <strong style={{ color: INK }}>{prNumber || "this Purchase Request"}</strong>?
                    It will be saved as a DRAFT. You can then continue to supplier invitations.
                </p>

                <div style={styles.modalActions}>
                    <button
                        type="button"
                        style={{
                            ...styles.modalBackBtn,
                            opacity: loading ? 0.6 : 1,
                            cursor: loading ? "not-allowed" : "pointer",
                        }}
                        onClick={onBack}
                        disabled={loading}
                    >
                        Back
                    </button>

                    <button
                        type="button"
                        style={{
                            ...styles.modalContinueBtn,
                            opacity: loading ? 0.75 : 1,
                            cursor: loading ? "not-allowed" : "pointer",
                        }}
                        onClick={onContinue}
                        disabled={loading}
                    >
                        {loading ? (
                            <>
                                <span
                                    className="spinner-border spinner-border-sm"
                                    style={{ color: "#FFFFFF" }}
                                />
                                Creating...
                            </>
                        ) : (
                            "Continue"
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

const CreateStaffRFQ = () => {
    const navigate = useNavigate();
    const { id: prId } = useParams();

    const [purchaseRequest, setPurchaseRequest] = useState(null);
    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [createdRFQ, setCreatedRFQ] = useState(null);
    const [rfqExists, setRfqExists] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    const [closingDate, setClosingDate] = useState(() => {
        const defaultDate = new Date();
        defaultDate.setDate(defaultDate.getDate() + 7);
        defaultDate.setHours(10, 0, 0, 0);
        return toDateTimeLocal(defaultDate);
    });

    const goBack = () => navigate(`/staff/pr/${prId}`);

    useEffect(() => {
        loadPurchaseRequest();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [prId]);

    /* Close the confirm modal with the Esc key (not while creating) */
    useEffect(() => {
        if (!showConfirm) return undefined;

        const handleKeyDown = (event) => {
            if (event.key === "Escape" && !creating) {
                setShowConfirm(false);
            }
        };

        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [showConfirm, creating]);

    const loadPurchaseRequest = async () => {
        try {
            setLoading(true);
            setError("");
            setSuccess("");
            setCreatedRFQ(null);
            setRfqExists(false);

            const response = await getPRDetails(prId);
            const data = response?.data?.data ?? response?.data;

            setPurchaseRequest(data);

            if (data?.existing_rfq?.id) {
                setCreatedRFQ(data.existing_rfq);
                setRfqExists(true);
            }
        } catch (err) {
            console.error(err);
            setError(
                err?.response?.data?.message ||
                err?.response?.data?.detail ||
                "Unable to load the Purchase Request."
            );
        } finally {
            setLoading(false);
        }
    };

    /* Silent refresh used when the backend says an RFQ already exists */
    const syncExistingRFQ = async (err) => {
        const fromError =
            err?.response?.data?.data?.rfq ??
            err?.response?.data?.data?.existing_rfq ??
            err?.response?.data?.existing_rfq ??
            null;

        if (fromError?.id) {
            setCreatedRFQ(fromError);
            return;
        }

        try {
            const response = await getPRDetails(prId);
            const data = response?.data?.data ?? response?.data;

            if (data) setPurchaseRequest(data);
            if (data?.existing_rfq?.id) setCreatedRFQ(data.existing_rfq);
        } catch (refreshError) {
            console.error(refreshError);
        }
    };

    const activity = purchaseRequest?.procurement_activity;
    const items = purchaseRequest?.items || [];

    const normalizedMethod = normalizeText(activity?.procurement_method);
    const normalizedStatus = normalizeText(activity?.status);

    const canCreateRFQMethod = [
        "SMALL_VALUE_PROCUREMENT",
        "DIRECT_CONTRACTING",
    ].includes(normalizedMethod);

    const hasRFQ = Boolean(createdRFQ) || rfqExists;

    const canCreate =
        normalizeText(purchaseRequest?.status) === "APPROVED" &&
        canCreateRFQMethod &&
        normalizedStatus === "BAC_IN_PROGRESS" &&
        (activity?.requires_bac === true ||
            String(activity?.requires_bac).toLowerCase() === "true") &&
        !hasRFQ;

    const grandTotal = useMemo(
        () =>
            items.reduce(
                (total, item) => total + Number(item?.line_total || 0),
                0
            ),
        [items]
    );

    const getMinClosingDate = () => toDateTimeLocal(new Date());

    /* Step 1: validate, then open the confirm modal */
    const handleCreateRFQ = () => {
        if (!canCreate || !closingDate || creating) return;

        const selectedDate = new Date(closingDate);

        if (Number.isNaN(selectedDate.getTime())) {
            setError("Please enter a valid RFQ closing date.");
            return;
        }

        if (selectedDate <= new Date()) {
            setError("The RFQ closing date must be in the future.");
            return;
        }

        setError("");
        setShowConfirm(true);
    };

    /* Step 2: user pressed "Continue" in the modal -> actually create the RFQ */
    const handleConfirmCreate = async () => {
        if (!canCreate || !closingDate || creating) return;

        const selectedDate = new Date(closingDate);

        try {
            setCreating(true);
            setError("");
            setSuccess("");

            const response = await createRFQ(prId, {
                closing_date: selectedDate.toISOString(),
            });

            const payload = response?.data;
            const data = payload?.data ?? {};
            const rfq = data?.rfq ?? data;

            setCreatedRFQ(rfq);
            setRfqExists(true);
            setSuccess(
                payload?.message || "RFQ draft created successfully."
            );
            setShowConfirm(false);
        } catch (err) {
            console.error(err);
            setShowConfirm(false);

            if (isAlreadyExistsError(err)) {
                /* An RFQ is already there: lock the page, hide the create button */
                setRfqExists(true);
                setError("");
                await syncExistingRFQ(err);
            } else {
                setError(
                    err?.response?.data?.message ||
                    err?.response?.data?.detail ||
                    "Unable to create the RFQ draft."
                );
                window.scrollTo({ top: 0, behavior: "smooth" });
            }
        } finally {
            setCreating(false);
        }
    };

    const handleViewRFQ = () => {
        if (!createdRFQ?.id) return;
        navigate(`/staff/rfq/${createdRFQ.id}`);
    };

    /* ---------- Loading ---------- */
    if (loading) {
        return (
            <ProcurementStaffLayout>
                <PageTitle onBack={goBack} />

                <div className="border rounded">
                    <div className="text-center py-5">
                        <div className="spinner-border" style={{ color: CRIMSON }} />
                    </div>
                </div>
            </ProcurementStaffLayout>
        );
    }

    /* ---------- Load error ---------- */
    if (error && !purchaseRequest) {
        return (
            <ProcurementStaffLayout>
                <PageTitle onBack={goBack} />

                <Alert tone="error">{error}</Alert>
            </ProcurementStaffLayout>
        );
    }

    const rfqStatus = createdRFQ
        ? statusColors.DRAFT
        : rfqExists
            ? statusColors.EXISTS
            : statusColors.NOT_CREATED;

    /* The date shown in the schedule panel: saved date if the RFQ exists, otherwise the picked one */
    const scheduleSource = createdRFQ?.closing_date || closingDate;
    const countdown = getCountdownText(scheduleSource);

    return (
        <ProcurementStaffLayout>

            <PageTitle onBack={goBack} />

            {error && <Alert tone="error">{error}</Alert>}
            {success && <Alert tone="success">{success}</Alert>}

            {/* Summary card (RFQ title + badges) */}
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
                    <h3
                        className="mb-0 fw-bold"
                        style={{ fontSize: "1.4rem", color: INK, fontFamily }}
                    >
                        RFQ - {purchaseRequest?.pr_number || "-"}
                    </h3>

                    <p className="mb-0 mt-1" style={{ fontSize: "0.88rem", color: MUTED, fontFamily }}>
                        The RFQ title and description are generated from the approved Purchase Request.
                    </p>
                </div>

                <div className="d-flex align-items-center gap-2 flex-wrap ms-auto">
                    <StatusBadge config={rfqStatus} />
                    <StatusBadge config={statusColors.BAC} />
                </div>
            </div>

            {/* Stage guidance (hidden once an RFQ exists) */}
            {!canCreate && !hasRFQ && (
                <div
                    style={{
                        padding: "12px 16px",
                        borderRadius: "10px",
                        backgroundColor: "#FFF3CD",
                        color: "#8A6D00",
                        marginBottom: "16px",
                        fontFamily,
                    }}
                >
                    <div className="fw-bold" style={{ fontSize: "0.92rem" }}>
                        RFQ creation is currently unavailable
                    </div>
                    <div style={{ fontSize: "0.85rem", marginTop: "2px", lineHeight: 1.5 }}>
                        This Purchase Request must be approved, use a supported RFQ-based
                        procurement method, require BAC, and be in BAC Processing.
                    </div>
                </div>
            )}

            {/* Two equal-height cards */}
            <div className="row g-3 mb-4">

                {/* Left: PR information */}
                <div className="col-xl-7">

                    <SectionCard
                        fill
                        title="Purchase Request Information"
                        subtitle="RFQ information is based on this approved request."
                        right={
                            purchaseRequest?.status === "APPROVED" && (
                                <StatusBadge config={statusColors.APPROVED} />
                            )
                        }
                    >
                        <div className="row g-4">

                            <InfoField label="PR Number" cols="col-md-6">
                                {purchaseRequest?.pr_number || "-"}
                            </InfoField>

                            <InfoField label="Department" cols="col-md-6">
                                {purchaseRequest?.department_name || "-"}
                            </InfoField>

                            <InfoField label="Procurement Method" cols="col-md-6">
                                {formatMethod(activity?.procurement_method)}
                            </InfoField>

                            <InfoField label="Activity Status" cols="col-md-6">
                                <StatusBadge config={statusColors.BAC} />
                            </InfoField>

                            <InfoField label="Purpose" cols="col-12" plain>
                                {purchaseRequest?.purpose || "-"}
                            </InfoField>

                            <InfoField label="PR Amount" cols="col-md-6">
                                <span style={{ color: CRIMSON }}>
                                    {formatCurrency(purchaseRequest?.total_amount)}
                                </span>
                            </InfoField>

                        </div>
                    </SectionCard>

                </div>

                {/* Right: merged RFQ configuration + timing */}
                <div className="col-xl-5">

                    <SectionCard
                        fill
                        title="RFQ Setup & Deadline"
                        subtitle="Set when suppliers must submit their quotations."
                    >
                        <div className="row g-4">

                            <InfoField label="RFQ Title" cols="col-12" plain>
                                <div className="fw-bold">
                                    RFQ - {purchaseRequest?.pr_number || "-"}
                                </div>
                            </InfoField>

                            <div className="col-12">
                                <label
                                    htmlFor="closingDate"
                                    className="text-uppercase small fw-bold mb-1 d-block"
                                    style={{ letterSpacing: "0.5px", color: MUTED }}
                                >
                                    Closing Date & Time
                                </label>

                                <input
                                    id="closingDate"
                                    type="datetime-local"
                                    value={closingDate}
                                    min={getMinClosingDate()}
                                    onChange={(e) => {
                                        setClosingDate(e.target.value);
                                        setError("");
                                    }}
                                    disabled={!canCreate || creating}
                                    style={{
                                        ...styles.dateInput,
                                        cursor: !canCreate || creating ? "not-allowed" : "text",
                                    }}
                                />

                                <div
                                    className="d-flex align-items-start gap-2 mt-2"
                                    style={{
                                        color: MUTED,
                                        fontSize: "12.5px",
                                        lineHeight: 1.5,
                                        fontFamily,
                                    }}
                                >
                                    <span style={{ marginTop: "2px" }}>
                                        <IconInfo />
                                    </span>
                                    <span>
                                        Suppliers can submit quotations until this date and time.
                                    </span>
                                </div>
                            </div>

                            {/* Closing schedule */}
                            <div className="col-12">
                                <div style={styles.scheduleBox}>
                                    <div style={styles.scheduleIconTile}>
                                        <IconCalendarClock />
                                    </div>

                                    <div style={{ minWidth: 0 }}>
                                        <div style={styles.scheduleLabel}>
                                            {createdRFQ ? "Saved Closing Schedule" : "Closing Schedule"}
                                        </div>

                                        <div style={styles.scheduleDate}>
                                            {formatDateOnly(scheduleSource)}
                                        </div>

                                        <div style={styles.scheduleMeta}>
                                            <span style={styles.timePill}>
                                                <IconClockSmall />
                                                {formatTimeOnly(scheduleSource)}
                                            </span>

                                            {formatWeekday(scheduleSource) && (
                                                <span
                                                    style={{
                                                        fontSize: "12.5px",
                                                        color: MUTED,
                                                        fontFamily,
                                                    }}
                                                >
                                                    {formatWeekday(scheduleSource)}
                                                    {countdown ? ` · ${countdown}` : ""}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                        </div>
                    </SectionCard>

                </div>

            </div>

            {/* Items */}
            <TableCard
                title="Procurement Items"
                subtitle="These items are carried over from the approved PR."
                right={
                    <span className="small fw-semibold text-muted" style={{ fontFamily }}>
                        {items.length} item{items.length === 1 ? "" : "s"}
                    </span>
                }
            >
                <div className="table-responsive">
                    <table className="table align-middle mb-0">

                        <thead>

                            <tr style={{ backgroundColor: CRIMSON }}>

                                <Th className="ps-3">#</Th>
                                <Th>Item Name</Th>
                                <Th>Specifications</Th>
                                <Th className="text-center">Quantity</Th>
                                <Th>Unit</Th>
                                <Th className="text-end">Unit Cost</Th>
                                <Th className="text-end pe-3">Total</Th>

                            </tr>

                        </thead>

                        <tbody>

                            {items.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="text-center py-5 text-muted">
                                        <div className="fw-bold" style={{ color: "#3A3A3A" }}>
                                            No procurement items found
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                items.map((item, index) => (
                                    <tr key={item.id ?? index}>

                                        <td className="ps-3">{index + 1}</td>

                                        <td className="fw-semibold">{item.item_name || "-"}</td>

                                        <td style={{ minWidth: "250px" }}>{item.specification || "-"}</td>

                                        <td className="text-center">{item.quantity ?? "-"}</td>

                                        <td>{item.unit || "-"}</td>

                                        <td className="text-end text-nowrap">
                                            {formatCurrency(item.unit_cost)}
                                        </td>

                                        <td className="text-end text-nowrap fw-bold pe-3">
                                            {formatCurrency(item.line_total)}
                                        </td>

                                    </tr>
                                ))
                            )}

                        </tbody>

                        <tfoot>
                            <tr>
                                <td colSpan="6" className="text-end fw-bold py-3" style={{ color: CRIMSON }}>
                                    Grand Total
                                </td>
                                <td className="text-end fw-bold py-3 pe-3 text-nowrap" style={{ color: CRIMSON }}>
                                    {formatCurrency(grandTotal)}
                                </td>
                            </tr>
                        </tfoot>

                    </table>
                </div>
            </TableCard>

            {/* Bottom action (normal block at the very bottom, not floating) */}
            <div
                style={{
                    ...styles.statCard,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "16px",
                    flexWrap: "wrap",
                    marginBottom: "24px",
                }}
            >
                {hasRFQ ? (
                    <>
                        <div className="d-flex align-items-start gap-3">
                            <span style={{ marginTop: "2px" }}>
                                <IconCheckCircleGreen />
                            </span>
                            <div>
                                <div className="fw-bold" style={{ color: "#1E7E34", fontFamily }}>
                                    {createdRFQ
                                        ? "RFQ draft already created"
                                        : "An RFQ already exists for this Purchase Request"}
                                    {createdRFQ?.rfq_number ? ` · ${createdRFQ.rfq_number}` : ""}
                                </div>
                                <div style={{ fontSize: "0.85rem", color: MUTED, fontFamily }}>
                                    Check the RFQ for its details and the next step.
                                </div>
                            </div>
                        </div>

                        {createdRFQ?.id && (
                            <button
                                type="button"
                                style={styles.primaryBtn}
                                onClick={handleViewRFQ}
                            >
                                <IconEyeWhite />
                                Go to RFQ Details
                            </button>
                        )}
                    </>
                ) : (
                    <>
                        <div>
                            <div className="fw-bold" style={{ color: INK, fontFamily }}>
                                Ready to create the RFQ draft?
                            </div>
                            <div style={{ fontSize: "0.85rem", color: MUTED, fontFamily }}>
                                The RFQ will remain in DRAFT status until BAC publishes it.
                            </div>
                        </div>

                        <button
                            type="button"
                            style={{
                                ...styles.primaryBtn,
                                opacity: !canCreate || creating ? 0.6 : 1,
                                cursor: !canCreate || creating ? "not-allowed" : "pointer",
                            }}
                            onClick={handleCreateRFQ}
                            disabled={!canCreate || creating}
                        >
                            <IconFileWhite />
                            Create RFQ Draft
                        </button>
                    </>
                )}
            </div>

            {/* Centered confirm modal */}
            <ConfirmCreateModal
                show={showConfirm}
                prNumber={purchaseRequest?.pr_number}
                loading={creating}
                onBack={() => setShowConfirm(false)}
                onContinue={handleConfirmCreate}
            />

            <style>{`
                @keyframes staffRfqFadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }

                @keyframes staffRfqPopIn {
                    from { opacity: 0; transform: translateY(8px) scale(0.96); }
                    to { opacity: 1; transform: translateY(0) scale(1); }
                }

                .staff-rfq-overlay {
                    animation: staffRfqFadeIn 0.15s ease-out;
                }

                .staff-rfq-modal {
                    animation: staffRfqPopIn 0.18s ease-out;
                }
            `}</style>

        </ProcurementStaffLayout>
    );
};

export default CreateStaffRFQ;