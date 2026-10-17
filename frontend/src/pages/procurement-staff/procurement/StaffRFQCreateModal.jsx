import { useEffect, useState } from "react";

import { createRFQ } from "../../../services/rfqService";

/* ---------- Design tokens (same as CreateStaffRFQ page) ---------- */
const CRIMSON = "#8B0000";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";
const fontFamily =
    'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

const styles = {
    backdrop: {
        position: "fixed",
        inset: 0,
        zIndex: 1200,
        backgroundColor: "rgba(20, 20, 20, 0.55)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
        fontFamily,
    },
    dialog: {
        width: "min(100%, 1100px)",
        maxHeight: "min(92vh, 940px)",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "#FFFFFF",
        borderRadius: "14px",
        boxShadow: "0 24px 60px rgba(0,0,0,0.28)",
        overflow: "hidden",
    },
    header: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "16px",
        padding: "18px 24px",
        borderBottom: `1px solid ${BORDER}`,
    },
    body: {
        padding: "20px 24px 8px",
        overflowY: "auto",
        backgroundColor: "#FFFFFF",
        scrollbarWidth: "none",
        msOverflowStyle: "none",
    },
    footer: {
        display: "flex",
        alignItems: "center",
        justifyContent: "flex-end",
        gap: "10px",
        padding: "14px 24px",
        borderTop: `1px solid ${BORDER}`,
        backgroundColor: "#FFFFFF",
    },
    statCard: {
        borderRadius: "12px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#FFFFFF",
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
    secondaryBtn: {
        height: "40px",
        borderRadius: "6px",
        border: `1px solid ${BORDER}`,
        padding: "0 18px",
        fontSize: "15px",
        fontWeight: 600,
        color: "#3A3A3A",
        backgroundColor: "#FFFFFF",
        cursor: "pointer",
        whiteSpace: "nowrap",
        fontFamily,
    },

    /* Closing date input: highlighted so it's obvious it must be filled in */
    dateInput: {
        height: "46px",
        borderRadius: "10px",
        border: `1.5px solid ${CRIMSON}`,
        padding: "0 14px",
        fontSize: "15px",
        fontWeight: 600,
        color: INK,
        outline: "none",
        backgroundColor: "#FFF8F7",
        boxShadow: "0 0 0 3px rgba(139, 0, 0, 0.08)",
        fontFamily,
        width: "100%",
        boxSizing: "border-box",
    },
    dateInputError: {
        border: "1.5px solid #C62828",
        backgroundColor: "#FFF5F5",
        boxShadow: "0 0 0 3px rgba(198, 40, 40, 0.14)",
    },
    requiredPill: {
        padding: "2px 8px",
        borderRadius: "999px",
        backgroundColor: "#FCE6E6",
        color: "#A42B2B",
        fontSize: "10.5px",
        fontWeight: 700,
        letterSpacing: "0.04em",
        textTransform: "uppercase",
        fontFamily,
    },

    /* Closing schedule card */
    scheduleCard: {
        display: "flex",
        alignItems: "center",
        gap: "16px",
        padding: "14px 16px",
        borderRadius: "12px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#FFFFFF",
        boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
    },
    scheduleEmpty: {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "8px",
        padding: "22px 16px",
        borderRadius: "12px",
        border: "1.5px dashed #D9B8B8",
        backgroundColor: "#FFF8F7",
        color: MUTED,
        fontSize: "13.5px",
        fontWeight: 600,
        fontFamily,
    },
    calTile: {
        width: "68px",
        flexShrink: 0,
        borderRadius: "10px",
        overflow: "hidden",
        border: `1px solid ${BORDER}`,
        textAlign: "center",
        backgroundColor: "#FFFFFF",
    },
    calMonth: {
        backgroundColor: CRIMSON,
        color: "#FFFFFF",
        fontSize: "11px",
        fontWeight: 700,
        letterSpacing: "0.1em",
        padding: "4px 0",
        textTransform: "uppercase",
        fontFamily,
    },
    calDay: {
        fontSize: "1.8rem",
        fontWeight: 800,
        color: INK,
        lineHeight: 1.1,
        padding: "8px 0 10px",
        fontFamily,
    },
    scheduleLabel: {
        fontSize: "11px",
        fontWeight: 700,
        letterSpacing: "0.06em",
        textTransform: "uppercase",
        color: MUTED,
        marginBottom: "2px",
        fontFamily,
    },
    scheduleDate: {
        fontSize: "1.1rem",
        fontWeight: 800,
        color: INK,
        lineHeight: 1.3,
        fontFamily,
    },
    scheduleMeta: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        flexWrap: "wrap",
        marginTop: "8px",
    },
    timePill: {
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        padding: "4px 12px",
        borderRadius: "999px",
        backgroundColor: "#FFF8F7",
        border: "1px solid #EBD5D5",
        color: CRIMSON,
        fontSize: "12.5px",
        fontWeight: 700,
        fontFamily,
    },
    countdownPill: {
        display: "inline-flex",
        alignItems: "center",
        padding: "4px 12px",
        borderRadius: "999px",
        fontSize: "12.5px",
        fontWeight: 700,
        fontFamily,
    },
};

/* ---------- Status palette (same colors as the page / list pages) ---------- */
const statusColors = {
    APPROVED: { bg: "#E6F4EA", color: "#1E7E34", label: "Approved" },
    BAC: { bg: "#E0F3F8", color: "#1E6F86", label: "BAC Processing" },
    DEFAULT: { bg: "#EAEAEA", color: "#555555", label: "-" },
};

/* ---------- Icons (inline SVG, same style as the page) ---------- */
const IconClose = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M5 5l14 14M19 5L5 19" stroke={CRIMSON} strokeWidth="2.2" strokeLinecap="round" />
    </svg>
);

const IconClockSmall = () => (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke="#8B0000" strokeWidth="2" />
        <path d="M12 7v5l3 2" stroke="#8B0000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const IconInfo = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
        <path d="M12 11v5M12 8h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
);

const IconFileWhite = () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M6 3h8l4 4v14H6V3z" stroke="#FFFFFF" strokeWidth="2" strokeLinejoin="round" />
        <path d="M14 3v4h4M9 12h6M9 16h4" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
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

const getDefaultClosingDate = () => {
    const date = new Date();
    date.setDate(date.getDate() + 7);
    date.setHours(10, 0, 0, 0);
    return toDateTimeLocal(date);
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

/* "October 21, 2026" */
const formatDateOnly = (date) => {
    const parsed = parseDate(date);
    if (!parsed) return "-";

    return parsed.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
    });
};

/* "10:00 AM" */
const formatTimeOnly = (date) => {
    const parsed = parseDate(date);
    if (!parsed) return "-";

    return parsed.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
    });
};

/* "Wednesday" */
const formatWeekday = (date) => {
    const parsed = parseDate(date);
    if (!parsed) return "";

    return parsed.toLocaleDateString("en-US", { weekday: "long" });
};

/* "OCT" */
const formatMonthShort = (date) => {
    const parsed = parseDate(date);
    if (!parsed) return "";

    return parsed.toLocaleDateString("en-US", { month: "short" });
};

/* "15" */
const formatDayNumber = (date) => {
    const parsed = parseDate(date);
    return parsed ? String(parsed.getDate()) : "";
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

/* green = plenty of time, amber = within a day, red = already passed */
const getCountdownTone = (date) => {
    const parsed = parseDate(date);
    if (!parsed) return null;

    const diff = parsed.getTime() - Date.now();
    if (diff <= 0) return { bg: "#FCE6E6", color: "#A42B2B" };
    if (diff <= 86400000) return { bg: "#FFF3CD", color: "#8A6D00" };
    return { bg: "#E6F4EA", color: "#1E7E34" };
};

/* ---------- Shared components (same look as the page) ---------- */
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

const InfoField = ({ label, children, cols = "col-md-6", plain = false }) => (
    <div className={cols}>
        <div
            className="text-uppercase small fw-bold mb-1"
            style={{ letterSpacing: "0.5px", color: MUTED }}
        >
            {label}
        </div>

        <div
            className={plain ? "" : "fw-bold"}
            style={{ color: "#000000", lineHeight: 1.6, overflowWrap: "anywhere" }}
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

/* fill = true -> card stretches to the full height of its column (equal-height cards) */
const SectionCard = ({ title, subtitle, right, children, fill = false }) => (
    <div className={`border rounded ${fill ? "h-100 d-flex flex-column" : "mb-3"}`}>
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

const StaffRFQCreateModal = ({
    show,
    purchaseRequest,
    canCreate,
    onClose,
    onCreated,
    onAlreadyExists,
}) => {
    const [closingDate, setClosingDate] = useState(getDefaultClosingDate);
    const [creating, setCreating] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!show) return undefined;

        const handleKeyDown = (event) => {
            if (event.key === "Escape" && !creating) onClose();
        };

        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [show, creating, onClose]);

    if (!show) return null;

    const activity = purchaseRequest?.procurement_activity;
    const items = purchaseRequest?.items || [];

    const getLineTotal = (item) =>
        Number(item?.line_total ?? Number(item?.quantity || 0) * Number(item?.unit_cost || 0));

    const totalAmount = items.reduce((total, item) => total + getLineTotal(item), 0);

    const activityBadge =
        normalizeText(activity?.status) === "BAC_IN_PROGRESS"
            ? statusColors.BAC
            : { ...statusColors.DEFAULT, label: formatMethod(activity?.status) };

    const countdown = getCountdownText(closingDate);
    const countdownTone = getCountdownTone(closingDate);

    /* Closing date is required: empty, invalid, or already past = invalid */
    const closingEmpty = !closingDate || !parseDate(closingDate);
    const closingPast = !closingEmpty && new Date(closingDate) <= new Date();
    const closingInvalid = closingEmpty || closingPast;

    const handleCreate = async (event) => {
        event.preventDefault();
        if (creating) return;
        if (!canCreate) {
            setError("This Purchase Request is not currently eligible for RFQ creation.");
            return;
        }

        const selectedDate = new Date(closingDate);
        if (!closingDate || Number.isNaN(selectedDate.getTime())) {
            setError("Please enter a valid RFQ closing date and time.");
            return;
        }
        if (selectedDate <= new Date()) {
            setError("The RFQ closing date must be in the future.");
            return;
        }

        try {
            setCreating(true);
            setError("");

            const response = await createRFQ(purchaseRequest.id, {
                closing_date: selectedDate.toISOString(),
            });
            const payload = response?.data;
            const data = payload?.data ?? payload;
            const rfq = data?.rfq ?? data;

            if (!rfq?.id) {
                throw new Error("The RFQ draft was created, but its details could not be loaded.");
            }

            onCreated(rfq, payload?.message || "RFQ draft created successfully.");
            onClose();
        } catch (err) {
            console.error("Error creating RFQ draft:", err);

            const message = String(
                err?.response?.data?.message || err?.response?.data?.detail || ""
            );
            const alreadyExists =
                err?.response?.status === 409 || /already exist/i.test(message);

            if (alreadyExists) {
                /* An RFQ is already there: close the modal and let the page switch to "Created RFQ Draft" */
                const rfqFromError =
                    err?.response?.data?.data?.rfq ??
                    err?.response?.data?.data?.existing_rfq ??
                    err?.response?.data?.existing_rfq ??
                    err?.response?.data?.rfq ??
                    null;

                if (onAlreadyExists) onAlreadyExists(rfqFromError, message);
                onClose();
                return;
            }

            setError(message || err.message || "Unable to create the RFQ draft.");
        } finally {
            setCreating(false);
        }
    };

    const submitDisabled = !canCreate || creating || closingInvalid;

    return (
        <div
            style={styles.backdrop}
            className="staff-rfq-overlay"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget && !creating) onClose();
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="staff-rfq-modal-title"
                style={styles.dialog}
                className="staff-rfq-dialog"
            >
                {/* Header (same title block as the page) */}
                <div style={styles.header}>
                    <div>
                        <h4
                            id="staff-rfq-modal-title"
                            className="mb-0 fw-bold"
                            style={{ fontSize: "1.4rem", color: "#1F2329", fontFamily }}
                        >
                            Create Request for Quotation
                        </h4>
                        <p className="mb-0 text-muted" style={{ fontSize: "0.88rem", fontFamily }}>
                            Prepare the RFQ draft before supplier invitations.
                        </p>
                    </div>

                    <button
                        type="button"
                        aria-label="Close"
                        onClick={onClose}
                        disabled={creating}
                        style={{
                            background: "none",
                            border: "1px solid #D1D5DB",
                            borderRadius: 6,
                            width: 34,
                            height: 34,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            cursor: creating ? "not-allowed" : "pointer",
                            flexShrink: 0,
                        }}
                    >
                        <IconClose />
                    </button>
                </div>

                <form
                    onSubmit={handleCreate}
                    style={{ minHeight: 0, display: "flex", flexDirection: "column" }}
                >
                    <div style={styles.body} className="staff-rfq-body">
                        {error && <Alert tone="error">{error}</Alert>}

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

                                <p
                                    className="mb-0 mt-1"
                                    style={{ fontSize: "0.88rem", color: MUTED, fontFamily }}
                                >
                                    The RFQ title and description are generated from the approved Purchase Request.
                                </p>
                            </div>

                            <div className="d-flex align-items-center gap-2 flex-wrap ms-auto">
                                <StatusBadge config={{ ...statusColors.DEFAULT, label: "Not Created" }} />
                                <StatusBadge config={statusColors.BAC} />
                            </div>
                        </div>

                        {/* Stage guidance */}
                        {!canCreate && (
                            <div
                                role="status"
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
                        <div className="row g-3 mb-3">
                            {/* Left: PR information */}
                            <div className="col-xl-7">
                                <SectionCard
                                    fill
                                    title="Purchase Request Information"
                                    subtitle="RFQ information is based on this approved request."
                                    right={
                                        normalizeText(purchaseRequest?.status) === "APPROVED" && (
                                            <StatusBadge config={statusColors.APPROVED} />
                                        )
                                    }
                                >
                                    <div className="px-4 pb-3 pt-2">
                                        <div className="row g-4">
                                            <InfoField label="PR Number">
                                                {purchaseRequest?.pr_number || "-"}
                                            </InfoField>

                                            <InfoField label="Department">
                                                {purchaseRequest?.department_name || "-"}
                                            </InfoField>

                                            <InfoField label="Procurement Method">
                                                {formatMethod(activity?.procurement_method)}
                                            </InfoField>

                                            <InfoField label="Activity Status">
                                                <StatusBadge config={activityBadge} />
                                            </InfoField>

                                            <InfoField label="Purpose" cols="col-12" plain>
                                                {purchaseRequest?.purpose || "-"}
                                            </InfoField>

                                            <InfoField label="PR Amount">
                                                <span style={{ color: CRIMSON }}>
                                                    {formatCurrency(purchaseRequest?.total_amount)}
                                                </span>
                                            </InfoField>
                                        </div>
                                    </div>
                                </SectionCard>
                            </div>

                            {/* Right: RFQ setup + deadline */}
                            <div className="col-xl-5">
                                <SectionCard
                                    fill
                                    title="RFQ Setup & Deadline"
                                    subtitle="Set when suppliers must submit their quotations."
                                >
                                    <div className="px-4 pb-3 pt-2">
                                        <div className="row g-4">
                                            <InfoField label="RFQ Title" cols="col-12" plain>
                                                <div className="fw-bold">
                                                    RFQ - {purchaseRequest?.pr_number || "-"}
                                                </div>
                                            </InfoField>

                                            {/* Closing date & time (required) */}
                                            <div className="col-12">
                                                <label
                                                    htmlFor="staff-rfq-closing-date"
                                                    className="d-flex align-items-center gap-2 mb-2"
                                                    style={{ fontFamily }}
                                                >
                                                    <span
                                                        className="text-uppercase small fw-bold"
                                                        style={{ letterSpacing: "0.5px", color: INK }}
                                                    >
                                                        Closing Date &amp; Time{" "}
                                                        <span style={{ color: "#C62828" }}>*</span>
                                                    </span>
                                                    <span style={styles.requiredPill}>Required</span>
                                                </label>

                                                <input
                                                    id="staff-rfq-closing-date"
                                                    type="datetime-local"
                                                    value={closingDate}
                                                    min={toDateTimeLocal(new Date())}
                                                    onChange={(event) => {
                                                        setClosingDate(event.target.value);
                                                        setError("");
                                                    }}
                                                    disabled={!canCreate || creating}
                                                    required
                                                    aria-invalid={closingInvalid}
                                                    style={{
                                                        ...styles.dateInput,
                                                        ...(closingInvalid ? styles.dateInputError : {}),
                                                        cursor: !canCreate || creating ? "not-allowed" : "text",
                                                    }}
                                                />

                                                <div
                                                    className="d-flex align-items-center gap-2 mt-2"
                                                    style={{
                                                        color: closingInvalid ? "#C62828" : MUTED,
                                                        fontSize: "12.5px",
                                                        fontWeight: closingInvalid ? 600 : 400,
                                                        lineHeight: 1.4,
                                                        fontFamily,
                                                    }}
                                                >
                                                    <span style={{ display: "flex", alignItems: "center", flexShrink: 0 }}>
                                                        <IconInfo />
                                                    </span>
                                                    <span>
                                                        {closingEmpty
                                                            ? "Please fill in the closing date and time."
                                                            : closingPast
                                                                ? "The closing date must be in the future."
                                                                : "Suppliers can submit quotations until this date and time."}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Closing schedule */}
                                            <div className="col-12">
                                                {closingInvalid ? (
                                                    <div style={styles.scheduleEmpty}>
                                                        <IconClockSmall />
                                                        Set a closing date and time to see the schedule
                                                    </div>
                                                ) : (
                                                    <div style={styles.scheduleCard}>
                                                        <div style={styles.calTile}>
                                                            <div style={styles.calMonth}>
                                                                {formatMonthShort(closingDate)}
                                                            </div>
                                                            <div style={styles.calDay}>
                                                                {formatDayNumber(closingDate)}
                                                            </div>
                                                        </div>

                                                        <div style={{ minWidth: 0 }}>
                                                            <div style={styles.scheduleLabel}>
                                                                Suppliers can submit until
                                                            </div>

                                                            <div style={styles.scheduleDate}>
                                                                {formatWeekday(closingDate)}, {formatDateOnly(closingDate)}
                                                            </div>

                                                            <div style={styles.scheduleMeta}>
                                                                <span style={styles.timePill}>
                                                                    <IconClockSmall />
                                                                    {formatTimeOnly(closingDate)}
                                                                </span>

                                                                {countdown && countdownTone && (
                                                                    <span
                                                                        style={{
                                                                            ...styles.countdownPill,
                                                                            backgroundColor: countdownTone.bg,
                                                                            color: countdownTone.color,
                                                                        }}
                                                                    >
                                                                        {countdown}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </SectionCard>
                            </div>
                        </div>

                        {/* Items */}
                        <SectionCard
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
                                                    <td style={{ minWidth: "220px" }}>{item.specification || "-"}</td>
                                                    <td className="text-center">{item.quantity ?? "-"}</td>
                                                    <td>{item.unit || "-"}</td>
                                                    <td className="text-end text-nowrap">
                                                        {formatCurrency(item.unit_cost)}
                                                    </td>
                                                    <td className="text-end text-nowrap fw-bold pe-3">
                                                        {formatCurrency(getLineTotal(item))}
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>

                                    <tfoot>
                                        <tr>
                                            <td
                                                colSpan="6"
                                                className="text-end fw-bold py-3"
                                                style={{ color: CRIMSON }}
                                            >
                                                Grand Total
                                            </td>
                                            <td
                                                className="text-end fw-bold py-3 pe-3 text-nowrap"
                                                style={{ color: CRIMSON }}
                                            >
                                                {formatCurrency(totalAmount)}
                                            </td>
                                        </tr>
                                    </tfoot>
                                </table>
                            </div>
                        </SectionCard>
                    </div>

                    {/* Footer actions */}
                    <div style={styles.footer}>
                        <div
                            className="me-auto d-none d-md-block"
                            style={{ fontSize: "0.85rem", color: MUTED, fontFamily }}
                        >
                            The RFQ will remain in DRAFT status until BAC publishes it.
                        </div>

                        <button
                            type="button"
                            style={{
                                ...styles.secondaryBtn,
                                opacity: creating ? 0.6 : 1,
                                cursor: creating ? "not-allowed" : "pointer",
                            }}
                            onClick={onClose}
                            disabled={creating}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            style={{
                                ...styles.primaryBtn,
                                opacity: submitDisabled ? 0.6 : 1,
                                cursor: submitDisabled ? "not-allowed" : "pointer",
                            }}
                            disabled={submitDisabled}
                        >
                            {creating ? (
                                <>
                                    <span
                                        className="spinner-border spinner-border-sm"
                                        style={{ color: "#FFFFFF" }}
                                    />
                                    Creating RFQ Draft...
                                </>
                            ) : (
                                <>
                                    <IconFileWhite />
                                    Create RFQ Draft
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>

            <style>{`
                @keyframes staffRfqFadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }

                @keyframes staffRfqPopIn {
                    from { opacity: 0; transform: translateY(8px) scale(0.98); }
                    to { opacity: 1; transform: translateY(0) scale(1); }
                }

                .staff-rfq-overlay {
                    animation: staffRfqFadeIn 0.15s ease-out;
                }

                .staff-rfq-dialog {
                    animation: staffRfqPopIn 0.18s ease-out;
                }

                .staff-rfq-body::-webkit-scrollbar {
                    display: none;
                }
            `}</style>
        </div>
    );
};

export default StaffRFQCreateModal;