import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAlert } from "../../../contexts/useAlert";

import ProcurementHeadLayout from "../../../layouts/ProcurementHeadLayout";
import IssuePurchaseOrderModal from "../../../components/procurement/modals/IssuePurchaseOrderModal";

import {
    getPurchaseOrderDetails,
    issuePurchaseOrder,
    downloadPurchaseOrderPdf,
    downloadPurchaseOrderDocx
} from "../../../services/purchaseOrderService";

import {
    FileText,
    FileDown,
    FileCheck2,
    LoaderCircle,
    Send,
} from "lucide-react";

/* Route of the Head PO list page. Change here if your route differs. */
const PO_LIST_ROUTE = "/head/po";

/* ---------- Design tokens (same as RFQDetails) ---------- */
const CRIMSON = "var(--brand-primary)";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";
const TIMELINE_LINE = "#EBD3D6";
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
};

/* ---------- Status palettes (same colors as RFQDetails) ---------- */
const statusColors = {
    DRAFT: { bg: "#EAEAEA", color: "#555555", label: "Draft" },
    ISSUED: { bg: "#E0F3F8", color: "#1E6F86", label: "Issued" },
    ACCEPTED: { bg: "#E6F4EA", color: "#1E7E34", label: "Accepted" },
    REJECTED: { bg: "#FCE6E6", color: "#C0392B", label: "Rejected" },
    CANCELLED: { bg: "#FCE6E6", color: "#C0392B", label: "Cancelled" },
};

const getPillConfig = (map, status) =>
    map[status] || {
        bg: "#EAEAEA",
        color: "#555555",
        label: String(status || "Unknown")
            .replaceAll("_", " ")
            .replace(/\b\w/g, (letter) => letter.toUpperCase()),
    };

/* ---------- Icons (inline SVG, same style as RFQDetails) ---------- */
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

const IconPeso = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <path d="M9 8h4.5a2.5 2.5 0 0 1 0 5H9m0 0V7m0 4v6m-1.5-8H14M7.5 12H14" stroke="var(--brand-primary)" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
);

const IconClipboard = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="5" y="4" width="14" height="17" rx="2" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <rect x="9" y="2.5" width="6" height="3.5" rx="1" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <path d="M8 12h8M8 16h5" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
);

const IconCheckCircle = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <path d="M8 12.5l2.5 2.5L16 9.5" stroke="var(--brand-primary)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const IconFile = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M6 3h8l4 4v14H6V3z" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M14 3v4h4M9 12h6M9 16h4" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

/* ---------- Helpers ---------- */
const formatCurrency = (amount) =>
    Number(amount || 0).toLocaleString("en-PH", {
        style: "currency",
        currency: "PHP",
    });

/* Letter month, same as the other pages */
const formatDate = (date, includeTime = false, emptyLabel = "-") => {
    if (!date) return emptyLabel;

    const parsed = new Date(date);
    if (Number.isNaN(parsed.getTime())) return "-";

    return parsed.toLocaleString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
        ...(includeTime ? { hour: "2-digit", minute: "2-digit" } : {}),
    });
};

const getItemUnitPrice = (item) =>
    item?.unit_price ?? item?.quoted_unit_price ?? item?.unit_cost ?? 0;

const getItemLineTotal = (item) => {
    if (item?.line_total != null) return item.line_total;
    if (item?.total != null) return item.total;
    if (item?.estimated_total != null) return item.estimated_total;

    const quantity = Number(item?.quantity || 0);
    const unitPrice = Number(getItemUnitPrice(item) || 0);
    return quantity * unitPrice;
};

const getItemName = (item) =>
    item?.quoted_item_name ||
    item?.offered_item_name ||
    item?.item_name ||
    item?.product_name ||
    "-";

const getItemSpecification = (item) =>
    item?.offered_specifications ||
    item?.quoted_specifications ||
    item?.specifications ||
    item?.specification ||
    "-";

const getItemRequestedSpecification = (item) =>
    item?.requested_specification ||
    item?.pr_specification ||
    null;

const getTimelineSteps = (purchaseOrder) => [
    {
        key: "generated",
        label: "Purchase Order Generated",
        date: purchaseOrder?.created_at,
    },
    {
        key: "issued",
        label: "Purchase Order Issued",
        date: purchaseOrder?.issued_at,
    },
    {
        key: "accepted",
        label: "Supplier Accepted",
        date: purchaseOrder?.accepted_at,
    },
    {
        key: "rejected",
        label: "Supplier Rejected",
        date: purchaseOrder?.rejected_at,
    },
];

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

const Th = ({ children, className = "" }) => (
    <th
        className={`text-uppercase small fw-semibold py-3  ${className}`}
        style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)", whiteSpace: "nowrap" }}
    >
        {children}
    </th>
);

const PageTitle = ({ onBack }) => (
    <div className="d-flex align-items-center gap-3 mb-4">
        <BackButton onClick={onBack} />
        <div>
            <h4 className="mb-0 fw-bold" style={{ fontSize: "1.4rem", color: "#1F2329", fontFamily }}>
                Purchase Order Details
            </h4>
            <p className="mb-0 text-muted" style={{ fontSize: "0.88rem", fontFamily }}>
                Manage and track the Purchase Order through supplier response.
            </p>
        </div>
    </div>
);

const SectionHeader = ({ title, right }) => (
    <div
        className="d-flex justify-content-between align-items-center px-3 py-3"
        style={{ backgroundColor: "#ffffff", color: CRIMSON, borderRadius: "0.375rem 0.375rem 0 0" }}
    >
        <span className="fw-bold">{title}</span>
        {right}
    </div>
);

const InfoCard = ({ title, right, children }) => (
    <div className="border rounded mb-4" style={{ fontFamily }}>
        <SectionHeader title={title} right={right} />
        <div className="px-4 pb-3 pt-2">
            <div className="row g-4">{children}</div>
        </div>
    </div>
);

const TableCard = ({ title, right, children }) => (
    <div className="border rounded mb-4" style={{ fontFamily }}>
        <SectionHeader title={title} right={right} />
        <div className="table-responsive">{children}</div>
    </div>
);

/* ---------- Page ---------- */
const PurchaseOrderDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { showAlert } = useAlert();

    const [purchaseOrder, setPurchaseOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    const [activeTab, setActiveTab] = useState("overview");
    const [showIssueModal, setShowIssueModal] = useState(false);
    const [issuing, setIssuing] = useState(false);

    const goBack = () => navigate(PO_LIST_ROUTE);

    const [downloadingPdf, setDownloadingPdf] = useState(false);

    const handleDownloadPdf = async () => {
        try {
            setDownloadingPdf(true);
            await downloadPurchaseOrderPdf(id);
        } catch (error) {
            console.error(error);
            showAlert({ type: "error", message: "Failed to download the Purchase Order PDF." });
        } finally {
            setDownloadingPdf(false);
        }
    };

    const [downloadingDocx, setDownloadingDocx] = useState(false);

    const handleDownloadDocx = async () => {
        try {
            setDownloadingDocx(true);
            await downloadPurchaseOrderDocx(id);
        } catch (error) {
            console.error(error);
            showAlert({ type: "error", message: "Failed to download the Purchase Order docx." });
        } finally {
            setDownloadingDocx(false);
        }
    };

    useEffect(() => {
        fetchPurchaseOrder();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    const fetchPurchaseOrder = async () => {
        setLoading(true);
        setErrorMessage("");

        try {
            const response = await getPurchaseOrderDetails(id);
            setPurchaseOrder(response?.data || null);
        } catch (error) {
            console.error(error);
            setPurchaseOrder(null);
            setErrorMessage(
                error?.response?.data?.message ||
                "Failed to load the Purchase Order. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };


    const handleIssuePurchaseOrder = async (details) => {
        try {
            setIssuing(true);
            await issuePurchaseOrder(id, details);
            await fetchPurchaseOrder();
            setShowIssueModal(false);

        } catch (error) {
            console.error("Failed to issue Purchase Order:", error);

            // The issue modal displays this error inline after it catches the rethrown error.
            throw error;
        } finally {
            setIssuing(false);
        }
    };


    const timelineSteps = useMemo(
        () => getTimelineSteps(purchaseOrder),
        [purchaseOrder]
    );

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

    if (!purchaseOrder) {
        return (
            <ProcurementHeadLayout>
                <PageTitle onBack={goBack} />

                <div
                    className="alert d-flex justify-content-between align-items-center gap-3"
                    style={{
                        backgroundColor: "#FCE6E6",
                        border: "1px solid #F1C8C8",
                        color: "#A42B2B",
                        fontFamily,
                    }}
                >
                    <span>
                        {errorMessage || "Purchase Order not found."}
                    </span>

                    <button
                        type="button"
                        className="btn btn-sm"
                        style={styles.smallBtn}
                        onClick={fetchPurchaseOrder}
                    >
                        Retry
                    </button>
                </div>
            </ProcurementHeadLayout>
        );
    }

    /* ---------- Derived data ---------- */
    const items = purchaseOrder.items || [];
    const documents = purchaseOrder.documents || [];
    const timeline = purchaseOrder.timeline || {};
    const status = purchaseOrder.status;

    const currentStatus = getPillConfig(statusColors, status);

    const isDraft = status === "DRAFT";

    const hasSupplierResponse = Boolean(
        purchaseOrder.accepted_at || purchaseOrder.rejected_at
    );

    const supplierResponse = hasSupplierResponse
        ? purchaseOrder.accepted_at
            ? "Accepted"
            : "Rejected"
        : status === "ISSUED"
            ? "Awaiting"
            : "Not issued";

    const supplierResponseConfig = hasSupplierResponse
        ? getPillConfig(statusColors, purchaseOrder.accepted_at ? "ACCEPTED" : "REJECTED")
        : status === "ISSUED"
            ? { bg: "#E0F3F8", color: "#1E6F86", label: "Awaiting Response" }
            : { bg: "#EAEAEA", color: "#555555", label: "Not Yet Issued" };

    /* One guidance message for the current stage (no notice once ACCEPTED) */
    const showNotice = status !== "ACCEPTED";

    const nextAction = {
        DRAFT: {
            title: "Ready for issuance",
            description:
                "Review the Purchase Order details, then issue it to the awarded supplier.",
            tone: "ready",
        },
        ISSUED: {
            title: "Awaiting supplier response",
            description:
                "The Purchase Order has been issued. The supplier can now accept or reject it.",
            tone: "active",
        },
        REJECTED: {
            title: "Supplier rejected the Purchase Order",
            description:
                "The supplier rejected the Purchase Order. The procurement activity has been cancelled.",
            tone: "danger",
        },
        CANCELLED: {
            title: "Purchase Order cancelled",
            description:
                "No further action is available for this Purchase Order.",
            tone: "danger",
        },
    }[status] || {
        title: "Review the Purchase Order",
        description:
            "Review the current Purchase Order status and available actions.",
        tone: "waiting",
    };

    const noticeColors = {
        ready: { bg: "#E6F4EA", color: "#1E7E34" },
        active: { bg: "#E0F3F8", color: "#1E6F86" },
        waiting: { bg: "#FFF3CD", color: "#8A6D00" },
        danger: { bg: "#FCE6E6", color: "#A42B2B" },
    }[nextAction.tone];

    const tabs = [
        ["overview", "Overview"],
        ["items", "PO Items"],
        ["documents", "Documents"],
        ["timeline", "Timeline"],
    ];

    return (
        <ProcurementHeadLayout>

            <PageTitle onBack={goBack} />

            {/* Summary card (PO number + source on the left, status + actions on the right) */}

            <div
                style={{
                    ...styles.statCard,
                    marginBottom: "16px",
                    overflow: "hidden",
                }}
            >
                {/* Main Header */}
                <div
                    style={{
                        padding: "20px",
                        display: "flex",
                        alignItems: "flex-start",
                        justifyContent: "space-between",
                        gap: "20px",
                        flexWrap: "wrap",
                    }}
                >
                    {/* Purchase Order Information */}
                    <div
                        style={{
                            display: "flex",
                            alignItems: "flex-start",
                            gap: "14px",
                            flex: "1 1 280px",
                            minWidth: 0,
                        }}
                    >
                        <div
                            style={{
                                width: "46px",
                                height: "46px",
                                minWidth: "46px",
                                borderRadius: "12px",
                                background: "rgba(185, 28, 28, 0.08)",
                                color: CRIMSON,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                            }}
                        >
                            <FileText size={23} />
                        </div>

                        <div style={{ minWidth: 0 }}>
                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    flexWrap: "wrap",
                                    gap: "10px",
                                }}
                            >
                                <h3
                                    className="mb-0 fw-bold"
                                    style={{
                                        fontSize: "1.35rem",
                                        color: INK,
                                        fontFamily,
                                        overflowWrap: "anywhere",
                                    }}
                                >
                                    {purchaseOrder.po_number || "Purchase Order"}
                                </h3>

                                <StatusBadge config={currentStatus} />
                            </div>

                            <p
                                className="mb-0 mt-2"
                                style={{
                                    fontSize: "0.86rem",
                                    color: MUTED,
                                    fontFamily,
                                    lineHeight: 1.6,
                                }}
                            >
                                Generated from{" "}
                                <span style={{ color: INK, fontWeight: 600 }}>
                                    {purchaseOrder.rfq_number || "-"}
                                </span>
                                {" "}for{" "}
                                <span style={{ color: INK, fontWeight: 600 }}>
                                    {purchaseOrder.pr_number || "-"}
                                </span>
                            </p>

                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "6px",
                                    marginTop: "8px",
                                    color: MUTED,
                                    fontSize: "0.78rem",
                                    fontFamily,
                                }}
                            >
                            </div>
                        </div>
                    </div>

                    {/* Header Actions */}
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "flex-end",
                            gap: "8px",
                            flexWrap: "wrap",
                            flex: "0 1 auto",
                        }}
                    >
                        {isDraft && (
                            <button
                                type="button"
                                style={{
                                    ...styles.primaryBtn,
                                    display: "inline-flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    gap: "8px",
                                    opacity: issuing ? 0.65 : 1,
                                    cursor: issuing ? "not-allowed" : "pointer",
                                }}
                                onClick={() => setShowIssueModal(true)}
                                disabled={issuing}
                            >
                                {issuing ? (
                                    <LoaderCircle
                                        size={16}
                                        style={{ animation: "spin 1s linear infinite" }}
                                    />
                                ) : (
                                    <Send size={16} />
                                )}
                                {issuing ? "Issuing..." : "Issue Purchase Order"}
                            </button>
                        )}

                        <button
                            type="button"
                            style={{
                                ...styles.primaryBtn,
                                display: "inline-flex",
                                alignItems: "center",
                                justifyContent: "center",
                                gap: "8px",
                                backgroundColor: "#FFFFFF",
                                color: CRIMSON,
                                border: `1px solid ${CRIMSON}`,
                                opacity: downloadingPdf ? 0.65 : 1,
                                cursor: downloadingPdf ? "not-allowed" : "pointer",
                            }}
                            onClick={handleDownloadPdf}
                            disabled={downloadingPdf || downloadingDocx}
                        >
                            {downloadingPdf ? (
                                <LoaderCircle
                                    size={16}
                                    style={{ animation: "spin 1s linear infinite" }}
                                />
                            ) : (
                                <FileDown size={16} />
                            )}
                            {downloadingPdf ? "Preparing PDF..." : "Export PDF"}
                        </button>

                        <button
                            type="button"
                            style={{
                                ...styles.primaryBtn,
                                display: "inline-flex",
                                alignItems: "center",
                                justifyContent: "center",
                                gap: "8px",
                                backgroundColor: "#FFFFFF",
                                color: CRIMSON,
                                border: `1px solid ${CRIMSON}`,
                                opacity: downloadingDocx ? 0.65 : 1,
                                cursor: downloadingDocx ? "not-allowed" : "pointer",
                            }}
                            onClick={handleDownloadDocx}
                            disabled={downloadingDocx || downloadingPdf}
                        >
                            {downloadingDocx ? (
                                <LoaderCircle
                                    size={16}
                                    style={{ animation: "spin 1s linear infinite" }}
                                />
                            ) : (
                                <FileText size={16} />
                            )}
                            {downloadingDocx ? "Preparing Word..." : "Export Word"}
                        </button>
                    </div>
                </div>
            </div>

            {/* Stage guidance */}
            {showNotice && (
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
            <div style={styles.cardGrid} className="head-po-kpi-grid">

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconPeso />
                        <p style={styles.statLabel}>PO AMOUNT</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{formatCurrency(purchaseOrder.amount)}</p>
                    </div>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconClipboard />
                        <p style={styles.statLabel}>PO ITEMS</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{items.length}</p>
                        <p style={styles.statSubtext}>Line items</p>
                    </div>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconCheckCircle />
                        <p style={styles.statLabel}>SUPPLIER RESPONSE</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p
                            style={{
                                ...styles.statValue,
                                color: hasSupplierResponse
                                    ? supplierResponseConfig.color
                                    : INK,
                            }}
                        >
                            {supplierResponse}
                        </p>
                    </div>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconFile />
                        <p style={styles.statLabel}>DOCUMENTS</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{documents.length}</p>
                        <p style={styles.statSubtext}>Attached</p>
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
                    <InfoCard title="Purchase Order Information">
                        <InfoField label="PO Number">
                            {purchaseOrder.po_number || "-"}
                        </InfoField>

                        <InfoField label="Status">
                            <StatusBadge config={currentStatus} />
                        </InfoField>

                        <InfoField label="RFQ Number">
                            {purchaseOrder.rfq_number || "-"}
                        </InfoField>

                        <InfoField label="Purchase Request">
                            {purchaseOrder.pr_number || "-"}
                        </InfoField>

                        <InfoField label="Department" cols="col-md-6">
                            {purchaseOrder.department || "-"}
                        </InfoField>

                        <InfoField label="PO Amount" cols="col-md-6">
                            <span style={{ color: CRIMSON }}>
                                {formatCurrency(purchaseOrder.amount)}
                            </span>
                        </InfoField>

                        <InfoField label="Generated" cols="col-md-6">
                            {formatDate(purchaseOrder.created_at, true)}
                        </InfoField>

                        <InfoField label="Issued" cols="col-md-6">
                            {formatDate(purchaseOrder.issued_at, true, "Pending")}
                        </InfoField>
                    </InfoCard>

                    <InfoCard title="Awarded Supplier">
                        <InfoField label="Supplier" cols="col-md-6">
                            {purchaseOrder.supplier || "-"}
                        </InfoField>

                        <InfoField label="Contact Person" cols="col-md-6">
                            {purchaseOrder.supplier_contact || "-"}
                        </InfoField>

                        <InfoField label="Supplier Email" cols="col-md-6">
                            {purchaseOrder.supplier_email || "-"}
                        </InfoField>

                        <InfoField label="Supplier Response" cols="col-md-6">
                            <StatusBadge config={supplierResponseConfig} />
                        </InfoField>
                    </InfoCard>

                    <InfoCard title="Delivery & Payment Terms">
                        <InfoField label="Delivery Term" cols="col-md-6" plain>
                            {purchaseOrder.delivery_term || "Not specified"}
                        </InfoField>

                        <InfoField label="Delivery Date" cols="col-md-6" plain>
                            {purchaseOrder.delivery_date
                                ? formatDate(purchaseOrder.delivery_date)
                                : "Not specified"}
                        </InfoField>

                        <InfoField label="Payment Terms" cols="col-md-6" plain>
                            {purchaseOrder.payment_terms || "Not specified"}
                        </InfoField>

                        <InfoField label="Delivery Address" cols="col-md-6" plain>
                            {purchaseOrder.delivery_address || "Not specified"}
                        </InfoField>
                    </InfoCard>

                    {status === "REJECTED" && purchaseOrder.rejection_remarks && (
                        <InfoCard
                            title="Supplier Rejection"
                            right={<StatusBadge config={getPillConfig(statusColors, "REJECTED")} />}
                        >
                            <InfoField label="Rejection Remarks" cols="col-12" plain>
                                {purchaseOrder.rejection_remarks}
                            </InfoField>
                        </InfoCard>
                    )}
                </>
            )}

            {/* Items */}
            {activeTab === "items" && (
                <>
                <TableCard
                    title="Purchase Order Items"
                    right={
                        <span className="small text-muted fw-normal">
                            {items.length} Item{items.length !== 1 ? "s" : ""}
                        </span>
                    }
                >
                    <table className="table align-middle mb-0">

                        <thead>

                            <tr style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)" }}>

                                <Th className="ps-3">Product</Th>
                                <Th>Specification</Th>
                                <Th className="text-center">Qty</Th>
                                <Th className="text-center">Unit</Th>
                                <Th className="text-end">Unit Price</Th>
                                <Th className="text-end pe-3">Line Total</Th>

                            </tr>

                        </thead>

                        <tbody>

                            {items.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="text-center py-4 text-muted">
                                        No PO items available.
                                    </td>
                                </tr>
                            ) : (
                                items.map((item, index) => {
                                    const requestedSpecification = getItemRequestedSpecification(item);
                                    const specification = getItemSpecification(item);

                                    return (
                                        <tr key={item.id ?? index}>

                                            <td className="ps-3" style={{ minWidth: "210px" }}>
                                                <div className="fw-semibold">
                                                    {getItemName(item)}
                                                </div>

                                                {item?.product_code && (
                                                    <div className="small text-muted mt-1">
                                                        {item.product_code}
                                                    </div>
                                                )}
                                            </td>

                                            <td style={{ minWidth: "280px", lineHeight: 1.5 }}>
                                                <div>{specification}</div>

                                                {requestedSpecification &&
                                                    requestedSpecification !== specification && (
                                                        <div className="small text-muted mt-1">
                                                            <strong>Requested:</strong>{" "}
                                                            {requestedSpecification}
                                                        </div>
                                                    )}
                                            </td>

                                            <td className="text-center">{item.quantity ?? "-"}</td>

                                            <td className="text-center">{item.unit || "-"}</td>

                                            <td className="text-end text-nowrap">
                                                {formatCurrency(getItemUnitPrice(item))}
                                            </td>

                                            <td className="text-end text-nowrap fw-bold pe-3">
                                                {formatCurrency(getItemLineTotal(item))}
                                            </td>

                                        </tr>
                                    );
                                })
                            )}

                        </tbody>

                        {items.length > 0 && (
                            <tfoot>
                                <tr>
                                    <td colSpan="5" className="text-end fw-bold py-3" style={{ color: CRIMSON }}>
                                        PO Total
                                    </td>
                                    <td className="text-end fw-bold py-3 pe-3 text-nowrap" style={{ color: CRIMSON }}>
                                        {formatCurrency(purchaseOrder.amount)}
                                    </td>
                                </tr>
                            </tfoot>
                        )}

                    </table>
                </TableCard>
                {purchaseOrder.budget_allocations?.length > 0 && <TableCard title="Internal Departmental Budget Allocation" right={<span className="small text-muted">Procurement internal</span>}>
                    <div className="table-responsive">
                        <table className="table align-middle mb-0">
                            <thead><tr style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)" }}>
                                <Th className="ps-3">Department</Th><Th>Source PR</Th><Th>Item</Th><Th className="text-end">Allocated Qty</Th><Th className="text-end pe-3">Allocated Amount</Th>
                            </tr></thead>
                            <tbody>{purchaseOrder.budget_allocations.map((allocation) => <tr key={allocation.id}>
                                <td className="ps-3">{allocation.department}</td><td>{allocation.pr_number}</td><td>{items.find((item) => String(item.rfq_item_id) === String(allocation.rfq_item_id))?.requested_item || "-"}</td>
                                <td className="text-end">{allocation.quantity}</td><td className="text-end pe-3 fw-semibold">{formatCurrency(allocation.amount)}</td>
                            </tr>)}</tbody>
                            <tfoot><tr><td colSpan="4" className="text-end fw-bold">Departmental total</td><td className="text-end pe-3 fw-bold">{formatCurrency(purchaseOrder.budget_allocations.reduce((sum, row) => sum + Number(row.amount || 0), 0))}</td></tr></tfoot>
                        </table>
                    </div>
                </TableCard>}
                </>
            )}

            {/* Documents */}
            {activeTab === "documents" && (
                <TableCard
                    title="Purchase Order Documents"
                    right={
                        <span className="small text-muted fw-normal">
                            {documents.length} Document{documents.length !== 1 ? "s" : ""}
                        </span>
                    }
                >
                    <table className="table align-middle mb-0">

                        <thead>

                            <tr style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)" }}>

                                <Th className="ps-3">Document</Th>
                                <Th>Uploaded</Th>
                                <Th>Remarks</Th>
                                <Th className="text-center pe-3">Action</Th>

                            </tr>

                        </thead>

                        <tbody>

                            {documents.length === 0 ? (
                                <tr>
                                    <td colSpan="4" className="text-center py-4 text-muted">
                                        No documents uploaded. Documents attached to this Purchase Order will appear here.
                                    </td>
                                </tr>
                            ) : (
                                documents.map((document, index) => (
                                    <tr key={document.id ?? document.file_url ?? index}>

                                        <td className="ps-3 fw-semibold">
                                            {document.document_type
                                                ? String(document.document_type)
                                                    .replaceAll("_", " ")
                                                    .replace(/\b\w/g, (letter) => letter.toUpperCase())
                                                : "Document"}
                                        </td>

                                        <td className="text-nowrap">
                                            {formatDate(document.uploaded_at, true)}
                                        </td>

                                        <td style={{ minWidth: "220px", lineHeight: 1.5 }}>
                                            {document.remarks || "-"}
                                        </td>

                                        <td className="text-center pe-3">
                                            {document.file_url ? (
                                                <a
                                                    href={document.file_url}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="btn btn-sm"
                                                    style={styles.smallBtn}
                                                >
                                                    VIEW
                                                </a>
                                            ) : (
                                                <span className="small text-muted">-</span>
                                            )}
                                        </td>

                                    </tr>
                                ))
                            )}

                        </tbody>

                    </table>
                </TableCard>
            )}

            {/* Timeline */}
            {activeTab === "timeline" && (
                <div className="border rounded mb-4" style={{ fontFamily }}>

                    <SectionHeader title="Activity Timeline" />

                    <div
                        style={{
                            borderTop: `1px solid ${BORDER}`,
                            padding: "24px 24px 20px",
                        }}
                    >

                        {timelineSteps.map((step, index) => {
                            const isCompleted = Boolean(step.date);
                            const isLast = index === timelineSteps.length - 1;

                            return (
                                <div
                                    key={step.key}
                                    style={{ display: "flex", gap: "16px" }}
                                >
                                    {/* Dot + connector line */}
                                    <div
                                        style={{
                                            display: "flex",
                                            flexDirection: "column",
                                            alignItems: "center",
                                            width: "14px",
                                            flexShrink: 0,
                                            paddingTop: "5px",
                                        }}
                                    >
                                        <span
                                            style={{
                                                width: "14px",
                                                height: "14px",
                                                borderRadius: "50%",
                                                backgroundColor: isCompleted ? CRIMSON : "#D1D5DB",
                                                flexShrink: 0,
                                            }}
                                        />

                                        {!isLast && (
                                            <span
                                                style={{
                                                    width: "2px",
                                                    flexGrow: 1,
                                                    backgroundColor: TIMELINE_LINE,
                                                    marginTop: "4px",
                                                }}
                                            />
                                        )}
                                    </div>

                                    {/* Event */}
                                    <div style={{ paddingBottom: isLast ? 0 : "26px" }}>
                                        <div
                                            className="fw-bold"
                                            style={{
                                                fontSize: "1.05rem",
                                                lineHeight: 1.3,
                                                color: isCompleted ? "#000000" : MUTED,
                                            }}
                                        >
                                            {step.label}
                                        </div>

                                        <div
                                            style={{
                                                fontSize: "0.95rem",
                                                color: MUTED,
                                                marginTop: "6px",
                                            }}
                                        >
                                            {isCompleted
                                                ? formatDate(step.date, true)
                                                : "Pending"}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}

                        {timeline.rejected_at && purchaseOrder.rejection_remarks && (
                            <div
                                className="mt-4"
                                style={{
                                    padding: "12px 16px",
                                    borderRadius: "10px",
                                    backgroundColor: "#FCE6E6",
                                    color: "#A42B2B",
                                }}
                            >
                                <div className="fw-bold" style={{ fontSize: "0.92rem" }}>
                                    Supplier Rejection Remarks
                                </div>
                                <div style={{ fontSize: "0.85rem", marginTop: "2px", lineHeight: 1.5 }}>
                                    {purchaseOrder.rejection_remarks}
                                </div>
                            </div>
                        )}

                    </div>

                </div>
            )}

            <IssuePurchaseOrderModal
                show={showIssueModal}
                purchaseOrder={purchaseOrder}
                onClose={() => setShowIssueModal(false)}
                onConfirm={handleIssuePurchaseOrder}
            />

            <style>{`
                @media (max-width: 1100px) {
                    .head-po-kpi-grid {
                        grid-template-columns: repeat(2, 1fr) !important;
                    }
                }

                @media (max-width: 600px) {
                    .head-po-kpi-grid {
                        grid-template-columns: 1fr !important;
                    }
                }
            `}</style>

        </ProcurementHeadLayout>
    );
};

export default PurchaseOrderDetails;
