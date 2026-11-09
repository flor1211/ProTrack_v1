import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import ProcurementHeadLayout from "../../../layouts/ProcurementHeadLayout";

import { getAwardedRFQDetails } from "../../../services/procurementService";
import { generatePurchaseOrder } from "../../../services/purchaseOrderService";

/* Route of the awarded RFQ list page. Change here if your route differs. */
const AWARDED_LIST_ROUTE = "/head/awarded";

/* ---------- Design tokens (same as BACRFQDetails) ---------- */
const CRIMSON = "var(--brand-primary)";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";
const fontFamily =
    'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

const styles = {
    /* ---------- KPI cards ---------- */
    cardGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(4, 1fr)",
        gap: "16px",
        marginTop: "8px",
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
    statValueRow: {
        display: "flex",
        alignItems: "baseline",
        gap: "8px",
        flexWrap: "wrap",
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
        display: "flex",
        alignItems: "center",
        gap: "4px",
        fontSize: "12.5px",
        color: MUTED,
        margin: 0,
        fontFamily,
    },
    smallBtn: {
        backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)",
        color: "#fff",
        border: "none",
        borderRadius: "6px",
        padding: "0.35rem 1.0rem",
        fontSize: "0.8rem",
        fontWeight: 600,
        whiteSpace: "nowrap",
        textDecoration: "none",
    },
    primaryBtn: {
        height: "40px",
        borderRadius: "6px",
        border: "none",
        padding: "0 18px",
        fontSize: "15px",
        fontWeight: 600,
        color: "#FFFFFF",
        backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)",
        display: "flex",
        alignItems: "center",
        gap: "8px",
        cursor: "pointer",
        whiteSpace: "nowrap",
        fontFamily,
    },
};

/* ---------- Status palettes (same colors as the other pages) ---------- */
const statusColors = {
    DRAFT: { bg: "#EAEAEA", color: "#555555", label: "Draft" },
    AWARDED: { bg: "#E6F4EA", color: "#1E7E34", label: "Awarded" },
    ISSUED: { bg: "#E0F3F8", color: "#1E6F86", label: "Issued" },
    ACCEPTED: { bg: "#E6F4EA", color: "#1E7E34", label: "Accepted" },
    REJECTED: { bg: "#FCE6E6", color: "#C0392B", label: "Rejected" },
    APPROVED: { bg: "#E6F4EA", color: "#1E7E34", label: "Approved" },
    RECOMMENDED: { bg: "#FDE9D7", color: "#9A4B0E", label: "Recommended" },
    SUBMITTED: { bg: "#E0F3F8", color: "#1E6F86", label: "Submitted" },
    UNDER_EVALUATION: { bg: "#FFF3CD", color: "#8A6D00", label: "Under Evaluation" },
    NOT_AWARDED: { bg: "#EAEAEA", color: "#555555", label: "Not Awarded" },
};

const getPillConfig = (map, status) =>
    map[status] || {
        bg: "#EAEAEA",
        color: "#555555",
        label: String(status || "Unknown")
            .replaceAll("_", " ")
            .replace(/\b\w/g, (letter) => letter.toUpperCase()),
    };

/* ---------- Icons (inline SVG, same style as the other pages) ---------- */
const IconPeso = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <path d="M9 8h4.5a2.5 2.5 0 0 1 0 5H9m0 0V7m0 4v6m-1.5-8H14M7.5 12H14" stroke="var(--brand-primary)" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
);

const IconDepartments = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="3" y="10" width="6" height="10" rx="1" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <rect x="9.5" y="4" width="6" height="16" rx="1" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <rect x="16" y="8" width="5" height="12" rx="1" stroke="var(--brand-primary)" strokeWidth="1.7" />
    </svg>
);

const IconFile = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M6 3h8l4 4v14H6V3z" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M14 3v4h4M9 12h6M9 16h4" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const IconClipboard = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="5" y="4" width="14" height="17" rx="2" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <rect x="9" y="2.5" width="6" height="3.5" rx="1" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <path d="M8 12h8M8 16h5" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
);

/* ---------- Helpers ---------- */
const formatCurrency = (amount) =>
    Number(amount || 0).toLocaleString("en-PH", {
        style: "currency",
        currency: "PHP",
    });

/* Letter month, same as the other pages */
const formatDate = (date, includeTime = false) => {
    if (!date) return "-";

    const parsed = new Date(date);
    if (Number.isNaN(parsed.getTime())) return "-";

    return parsed.toLocaleString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
        ...(includeTime ? { hour: "2-digit", minute: "2-digit" } : {}),
    });
};

/* ---------- Shared UI pieces ---------- */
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

const PageTitle = ({ onBack }) => (
    <div className="d-flex align-items-center gap-3 mb-4">
        <BackButton onClick={onBack} />
        <div>
            <h4 className="mb-0 fw-bold" style={{ fontSize: "1.4rem", color: "#1F2329", fontFamily }}>
                Awarded RFQ Details
            </h4>
            <p className="mb-0 text-muted" style={{ fontSize: "0.88rem", fontFamily }}>
                Review the approved supplier award and continue to Purchase Order generation.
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
            style={{
                color: "#000000",
                lineHeight: 1.6,
                whiteSpace: "pre-wrap",
                overflowWrap: "anywhere",
            }}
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

const Th = ({ children, className = "" }) => (
    <th
        className={`text-uppercase small fw-semibold py-3  ${className}`}
        style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)", whiteSpace: "nowrap" }}
    >
        {children}
    </th>
);

const InfoCard = ({ title, right, children }) => (
    <div className="border rounded mb-4" style={{ fontFamily }}>
        <SectionHeader title={title}>{right}</SectionHeader>
        <div className="px-4 pb-3 pt-2">
            <div className="row g-4">{children}</div>
        </div>
    </div>
);

const TableCard = ({ title, right, children }) => (
    <div className="border rounded mb-4" style={{ fontFamily }}>
        <SectionHeader title={title}>{right}</SectionHeader>
        <div className="table-responsive">{children}</div>
    </div>
);

/* ---------- Page ---------- */
const AwardedRFQDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [rfq, setRFQ] = useState(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [activeTab, setActiveTab] = useState("overview");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const goBack = () => navigate(AWARDED_LIST_ROUTE);

    useEffect(() => {
        loadRFQ();
    }, [id]);

    const loadRFQ = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getAwardedRFQDetails(id);
            setRFQ(response?.data || null);
        } catch (err) {
            console.error(err);
            setError(
                err?.response?.data?.message ||
                "Unable to load awarded RFQ details."
            );
        } finally {
            setLoading(false);
        }
    };

    const awardedQuotation = useMemo(() => {
        if (!rfq) return null;

        const quotationId = rfq?.award?.quotation_id;

        return (
            rfq?.quotations?.find(
                (quotation) =>
                    String(quotation?.quotation_id ?? quotation?.id) ===
                    String(quotationId)
            ) ||
            rfq?.quotations?.find((quotation) => quotation?.status === "AWARDED") ||
            null
        );
    }, [rfq]);

    const quotedItems = awardedQuotation?.items || [];

    const quotedSubtotal = useMemo(
        () => quotedItems.reduce((sum, item) => sum + Number(item?.line_total || 0), 0),
        [quotedItems]
    );

    const handleGeneratePO = async () => {
        if (!rfq?.id || rfq.status !== "AWARDED") return;
        if (rfq?.purchase_order?.exists) return;

        const confirmed = window.confirm(
            `Generate a Purchase Order for ${rfq.rfq_number}?\n\nSupplier: ${rfq?.award?.supplier || awardedQuotation?.company_name || "-"
            }\nAwarded Amount: ${formatCurrency(
                rfq?.award?.amount || 0
            )}\n\nThe PO will be created as a DRAFT for review.`
        );

        if (!confirmed) return;

        try {
            setActionLoading(true);
            setError("");
            setSuccess("");

            const response = await generatePurchaseOrder(rfq.id);
            const generatedPO = response?.data;

            if (generatedPO?.id) {
                navigate(`/head/po/${generatedPO.id}`);
                return;
            }

            await loadRFQ();

            setSuccess(response?.message || "Purchase Order generated successfully.");
        } catch (err) {
            console.error(err);
            setError(
                err?.response?.data?.message ||
                "Unable to generate Purchase Order."
            );
        } finally {
            setActionLoading(false);
        }
    };

    /* ---------- Loading / not found ---------- */
    if (loading) {
        return (
            <ProcurementHeadLayout>
                <PageTitle onBack={goBack} />

                <div className="border rounded">
                    <div className="text-center py-5">
                        <div className="spinner-border" style={{ color: CRIMSON }} />
                    </div>
                </div>
            </ProcurementHeadLayout>
        );
    }

    if (!rfq) {
        return (
            <ProcurementHeadLayout>
                <PageTitle onBack={goBack} />

                <div
                    className="alert"
                    style={{
                        backgroundColor: "#FCE6E6",
                        border: "1px solid #F1C8C8",
                        color: "#A42B2B",
                        fontFamily,
                    }}
                >
                    {error || "Awarded RFQ not found."}
                </div>
            </ProcurementHeadLayout>
        );
    }

    /* ---------- Derived data ---------- */
    const award = rfq?.award || {};
    const purchaseOrder = rfq?.purchase_order || {};
    const purchaseRequest = rfq?.purchase_request || {};
    const recommendation = rfq?.recommendation || null;
    const summary = rfq?.summary || {};

    const currentStatus = getPillConfig(statusColors, rfq.status);
    const hasPO = Boolean(purchaseOrder?.exists);
    const canGeneratePO = rfq.status === "AWARDED" && !hasPO;

    const nextAction = hasPO
        ? {
            title: "Purchase Order generated",
            description:
                "A Purchase Order already exists for this award. Open it to review, issue, or track its progress.",
            tone: "active",
        }
        : {
            title: "Ready for Purchase Order generation",
            description:
                "The supplier award has been approved. Generate the Purchase Order, which will start in DRAFT status for review.",
            tone: "ready",
        };

    const noticeColors = {
        ready: { bg: "#E6F4EA", color: "#1E7E34" },
        active: { bg: "#E0F3F8", color: "#1E6F86" },
        waiting: { bg: "#FFF3CD", color: "#8A6D00" },
    }[nextAction.tone];

    const tabs = [
        ["overview", "Overview"],
        ["recommendation", "BAC Recommendation"],
        ["quotation", "Awarded Quotation"],
        ["po", "Purchase Order"],
    ];

    return (
        <ProcurementHeadLayout>

            <PageTitle onBack={goBack} />

            {error && (
                <div
                    className="alert"
                    style={{
                        backgroundColor: "#FCE6E6",
                        border: "1px solid #F1C8C8",
                        color: "#A42B2B",
                        fontFamily,
                    }}
                >
                    {error}
                </div>
            )}

            {success && (
                <div
                    className="alert"
                    style={{
                        backgroundColor: "#E6F4EA",
                        border: "1px solid #CDE7D5",
                        color: "#1E7E34",
                        fontFamily,
                    }}
                >
                    {success}
                </div>
            )}

            {/* Summary card (RFQ number, status, title + actions) */}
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
                        {rfq.rfq_number}
                    </h3>

                    <p className="mb-0 mt-1" style={{ fontSize: "0.88rem", color: MUTED, fontFamily }}>
                        {rfq.title || "Untitled RFQ"}
                    </p>
                </div>

                <div className="d-flex align-items-center gap-2 flex-wrap">
                    {canGeneratePO && (
                        <button
                            type="button"
                            style={{
                                ...styles.primaryBtn,
                                opacity: actionLoading ? 0.65 : 1,
                            }}
                            onClick={handleGeneratePO}
                            disabled={actionLoading}
                        >
                            {actionLoading ? "Generating..." : "Generate Purchase Order"}
                        </button>
                    )}

                    <StatusBadge config={currentStatus} />
                </div>
            </div>

            {/* Stage guidance (only before a PO exists) */}
            {!hasPO && (
            <div
                style={{
                    padding: "12px 16px",
                    borderRadius: "10px",
                    backgroundColor: noticeColors.bg,
                    color: noticeColors.color,
                    marginBottom: "16px",
                    fontFamily,
                }}
            >
                <div className="fw-bold" style={{ fontSize: "0.92rem" }}>
                    {nextAction.title}
                </div>
                <div style={{ fontSize: "0.85rem", marginTop: "2px", lineHeight: 1.5 }}>
                    {nextAction.description}
                </div>
            </div>
            )}

            {/* KPI cards */}
            <div style={styles.cardGrid} className="awarded-rfq-kpi-grid">

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconPeso />
                        <p style={styles.statLabel}>AWARDED AMOUNT</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{formatCurrency(award?.amount)}</p>
                    </div>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconDepartments />
                        <p style={styles.statLabel}>SUPPLIERS</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{Number(summary.supplier_count ?? 0)}</p>
                        <p style={styles.statSubtext}>Invited</p>
                    </div>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconFile />
                        <p style={styles.statLabel}>QUOTATIONS</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>
                            {Number(summary.quotation_count ?? rfq?.quotations?.length ?? 0)}
                        </p>
                        <p style={styles.statSubtext}>Submitted</p>
                    </div>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconClipboard />
                        <p style={styles.statLabel}>PURCHASE ORDER</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={{ ...styles.statValue, fontSize: hasPO ? "20px" : "24px" }}>
                            {hasPO ? purchaseOrder.po_number || "-" : "None"}
                        </p>
                        <p style={styles.statSubtext}>{hasPO ? "Generated" : "Not generated"}</p>
                    </div>
                </div>

            </div>

            {/* Tabs */}
            <div
                style={{
                    display: "flex",
                    gap: "4px",
                    borderBottom: `1px solid ${BORDER}`,
                    marginBottom: "16px",
                    flexWrap: "wrap",
                }}
            >
                {tabs.map(([key, label]) => (
                    <button
                        key={key}
                        type="button"
                        onClick={() => setActiveTab(key)}
                        style={{
                            background: "none",
                            border: "none",
                            borderBottom:
                                activeTab === key
                                    ? `2px solid ${CRIMSON}`
                                    : "2px solid transparent",
                            padding: "10px 16px",
                            fontSize: "14px",
                            fontWeight: 600,
                            color: activeTab === key ? CRIMSON : "#6B6B6B",
                            cursor: "pointer",
                            fontFamily,
                            marginBottom: "-1px",
                        }}
                    >
                        {label}
                    </button>
                ))}
            </div>

            {/* Overview */}
            {activeTab === "overview" && (
                <>
                    <InfoCard title="Procurement Information">
                        <InfoField label="Purchase Request">
                            {purchaseRequest?.pr_number || "-"}
                        </InfoField>

                        <InfoField label="Department">
                            {purchaseRequest?.department_name ||
                                purchaseRequest?.department ||
                                "-"}
                        </InfoField>

                        <InfoField label="RFQ Published">
                            {formatDate(rfq?.published_at, true)}
                        </InfoField>

                        <InfoField label="RFQ Closing">
                            {formatDate(rfq?.closing_date, true)}
                        </InfoField>

                        <InfoField label="Purpose" cols="col-12" plain>
                            {purchaseRequest?.purpose || "-"}
                        </InfoField>

                        {rfq?.description && (
                            <InfoField label="Description" cols="col-12" plain>
                                {rfq.description}
                            </InfoField>
                        )}
                    </InfoCard>

                    <InfoCard
                        title="Approved Award"
                        right={<StatusBadge config={getPillConfig(statusColors, "APPROVED")} />}
                    >
                        <InfoField label="Awarded Supplier" cols="col-md-6">
                            {award?.supplier || "-"}
                        </InfoField>

                        <InfoField label="Awarded Amount" cols="col-md-6">
                            <span style={{ color: CRIMSON }}>
                                {formatCurrency(award?.amount)}
                            </span>
                        </InfoField>

                        <InfoField label="Approved By" cols="col-md-6">
                            {award?.approved_by || "-"}
                        </InfoField>

                        <InfoField label="Approved Date" cols="col-md-6">
                            {formatDate(award?.awarded_at, true)}
                        </InfoField>

                        <InfoField label="Approval Remarks" cols="col-12" plain>
                            {award?.approval_remarks || "No approval remarks provided."}
                        </InfoField>
                    </InfoCard>
                </>
            )}

            {/* BAC Recommendation */}
            {activeTab === "recommendation" && (
                <InfoCard
                    title="BAC Recommendation"
                    right={
                        recommendation?.status && (
                            <StatusBadge config={getPillConfig(statusColors, recommendation.status)} />
                        )
                    }
                >
                    {recommendation ? (
                        <>
                            <InfoField label="Recommended Supplier">
                                {recommendation.supplier || "-"}
                            </InfoField>

                            <InfoField label="Recommended Amount">
                                {formatCurrency(recommendation.amount)}
                            </InfoField>

                            <InfoField label="Recommended By">
                                {recommendation.recommended_by || "-"}
                            </InfoField>

                            <InfoField label="Recommended Date">
                                {formatDate(recommendation.recommended_at, true)}
                            </InfoField>

                            <InfoField label="Evaluation Summary" cols="col-12" plain>
                                {recommendation.evaluation_summary || "No evaluation summary provided."}
                            </InfoField>

                            <InfoField label="Recommendation Remarks" cols="col-12" plain>
                                {recommendation.recommendation_remarks || "No recommendation remarks provided."}
                            </InfoField>
                        </>
                    ) : (
                        <div className="col-12 text-muted py-2">
                            No BAC recommendation details are available.
                        </div>
                    )}
                </InfoCard>
            )}

            {/* Awarded Quotation */}
            {activeTab === "quotation" && (
                !awardedQuotation ? (
                    <div className="border rounded mb-4" style={{ fontFamily }}>
                        <SectionHeader title="Awarded Supplier Quotation" />
                        <div className="px-4 pb-4 pt-2 text-muted">
                            The awarded quotation details are not available in this response.
                        </div>
                    </div>
                ) : (
                    <>
                        <InfoCard
                            title="Awarded Supplier Quotation"
                            right={
                                awardedQuotation?.file_url && (
                                    <a
                                        href={awardedQuotation.file_url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="btn btn-sm"
                                        style={styles.smallBtn}
                                    >
                                        View Quotation
                                    </a>
                                )
                            }
                        >
                            <InfoField label="Supplier">
                                {awardedQuotation.company_name || "-"}
                            </InfoField>

                            <InfoField label="Contact Person">
                                {awardedQuotation.contact_person || "-"}
                            </InfoField>

                            <InfoField label="Supplier Email">
                                {awardedQuotation.email || "-"}
                            </InfoField>

                            <InfoField label="Quotation Status">
                                <StatusBadge config={getPillConfig(statusColors, awardedQuotation.status)} />
                            </InfoField>

                            <InfoField label="Quotation Total">
                                {formatCurrency(awardedQuotation.total_amount || quotedSubtotal)}
                            </InfoField>

                            <InfoField label="Submitted" cols="col-md-9">
                                {formatDate(awardedQuotation.submitted_at, true)}
                            </InfoField>

                            <InfoField label="Supplier Remarks" cols="col-12" plain>
                                {awardedQuotation.remarks || "No supplier remarks provided."}
                            </InfoField>
                        </InfoCard>

                        <TableCard title="Quoted Items">
                            <table className="table align-middle mb-0" style={{ minWidth: "950px" }}>

                                <thead>
                                    <tr style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)" }}>
                                        <Th className="ps-3">#</Th>
                                        <Th>Requested Item</Th>
                                        <Th>Quoted Product</Th>
                                        <Th>Quoted Specifications</Th>
                                        <Th className="text-center">Qty</Th>
                                        <Th className="text-center">Unit</Th>
                                        <Th className="text-end">Unit Price</Th>
                                        <Th className="text-end pe-3">Line Total</Th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {quotedItems.length === 0 ? (
                                        <tr>
                                            <td colSpan="8" className="text-center py-4 text-muted">
                                                No quotation items found.
                                            </td>
                                        </tr>
                                    ) : (
                                        quotedItems.map((item, index) => (
                                            <tr key={item?.id || item?.pr_item_id || index}>

                                                <td className="ps-3">{index + 1}</td>

                                                <td style={{ minWidth: "220px" }}>
                                                    <div className="fw-semibold">
                                                        {item?.requested_item || "-"}
                                                    </div>
                                                    <div className="small text-muted mt-1">
                                                        {item?.requested_specification || "-"}
                                                    </div>
                                                </td>

                                                <td className="fw-semibold">{item?.item_name || "-"}</td>

                                                <td style={{ minWidth: "220px" }}>
                                                    {item?.specifications || "-"}
                                                </td>

                                                <td className="text-center">{item?.quantity ?? "-"}</td>

                                                <td className="text-center">{item?.unit || "-"}</td>

                                                <td className="text-end text-nowrap">
                                                    {formatCurrency(item?.unit_price)}
                                                </td>

                                                <td className="text-end text-nowrap fw-bold pe-3">
                                                    {formatCurrency(item?.line_total)}
                                                </td>

                                            </tr>
                                        ))
                                    )}
                                </tbody>

                                {quotedItems.length > 0 && (
                                    <tfoot>
                                        <tr>
                                            <td colSpan="7" className="text-end fw-bold py-3" style={{ color: CRIMSON }}>
                                                Quotation Total
                                            </td>
                                            <td className="text-end fw-bold py-3 pe-3 text-nowrap" style={{ color: CRIMSON }}>
                                                {formatCurrency(awardedQuotation.total_amount || quotedSubtotal)}
                                            </td>
                                        </tr>
                                    </tfoot>
                                )}

                            </table>
                        </TableCard>
                    </>
                )
            )}

            {/* Purchase Order */}
            {activeTab === "po" && (
                <div className="border rounded mb-4" style={{ fontFamily }}>

                    <SectionHeader title="Purchase Order">
                        {hasPO && (
                            <StatusBadge config={getPillConfig(statusColors, purchaseOrder.status)} />
                        )}
                    </SectionHeader>

                    {hasPO ? (
                        <div className="px-4 pb-4 pt-2">
                            <div className="row g-4 align-items-end">
                                <InfoField label="PO Number">
                                    {purchaseOrder.po_number || "-"}
                                </InfoField>

                                <InfoField label="PO Status">
                                    <StatusBadge config={getPillConfig(statusColors, purchaseOrder.status)} />
                                </InfoField>

                                <InfoField label="Awarded Amount">
                                    {formatCurrency(award?.amount)}
                                </InfoField>

                                <div className="col-md-3 text-md-end">
                                    <button
                                        type="button"
                                        className="btn btn-sm"
                                        style={styles.smallBtn}
                                        onClick={() => navigate(`/head/po/${purchaseOrder.id}`)}
                                    >
                                        Open Purchase Order
                                    </button>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="px-4 pb-4 pt-2">
                            <div className="d-flex flex-column flex-lg-row justify-content-between align-items-start align-items-lg-center gap-3">
                                <div>
                                    <div className="fw-bold mb-1" style={{ color: INK }}>
                                        No Purchase Order has been generated yet.
                                    </div>
                                    <div className="small text-muted">
                                        The approved award is ready for PO generation. The generated PO
                                        will start in DRAFT status for review.
                                    </div>
                                </div>

                                {canGeneratePO && (
                                    <button
                                        type="button"
                                        style={{
                                            ...styles.primaryBtn,
                                            opacity: actionLoading ? 0.65 : 1,
                                        }}
                                        onClick={handleGeneratePO}
                                        disabled={actionLoading}
                                    >
                                        {actionLoading ? "Generating..." : "Generate Purchase Order"}
                                    </button>
                                )}
                            </div>
                        </div>
                    )}

                </div>
            )}

            <style>{`
                @media (max-width: 1100px) {
                    .awarded-rfq-kpi-grid {
                        grid-template-columns: repeat(2, 1fr) !important;
                    }
                }

                @media (max-width: 600px) {
                    .awarded-rfq-kpi-grid {
                        grid-template-columns: 1fr !important;
                    }
                }
            `}</style>

        </ProcurementHeadLayout>
    );
};

export default AwardedRFQDetails;