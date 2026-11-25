import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import ProcurementHeadLayout from "../../../layouts/ProcurementHeadLayout";
import PublishRFQModal from "../../../components/department/modals/PublishRFQModal";
import InviteSuppliersModal from "../../../components/department/modals/InviteSupplierModal";
import CloseRFQModal from "../../../components/procurement/modals/CloseRFQModal";
import ViewQuotationModal from "../../../components/bac/modals/ViewQuotationModal";

import {
    getRFQDetails,
    publishRFQ,
    closeRFQ,
} from "../../../services/rfqService";

import { getQuotationDetails } from "../../../services/quotationEvaluationService";

/* Route of the Head RFQ list page. Change here if your route differs. */
const RFQ_LIST_ROUTE = "/head/rfq";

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

/* ---------- Status palettes (same colors as BACRFQDetails) ---------- */
const statusColors = {
    DRAFT: { bg: "#EAEAEA", color: "#555555", label: "Draft" },
    PUBLISHED: { bg: "#E0F3F8", color: "#1E6F86", label: "Published" },
    CLOSED: { bg: "#FFF3CD", color: "#8A6D00", label: "Closed" },
    UNDER_EVALUATION: { bg: "#E0F3F8", color: "#1E6F86", label: "Under Evaluation" },
    RECOMMENDED: { bg: "#FDE9D7", color: "#9A4B0E", label: "Recommended" },
    AWARDED: { bg: "#E6F4EA", color: "#1E7E34", label: "Awarded" },
    CANCELLED: { bg: "#FCE6E6", color: "#C0392B", label: "Cancelled" },
};

const supplierStatusColors = {
    INVITED: { bg: "#E0F3F8", color: "#1E6F86", label: "Invited" },
    VIEWED: { bg: "#FFF3CD", color: "#8A6D00", label: "Viewed" },
    RESPONDED: { bg: "#E6F4EA", color: "#1E7E34", label: "Responded" },
    DECLINED: { bg: "#FCE6E6", color: "#C0392B", label: "Declined" },
};

const quotationStatusColors = {
    SUBMITTED: { bg: "#E0F3F8", color: "#1E6F86", label: "Submitted" },
    UNDER_EVALUATION: { bg: "#FFF3CD", color: "#8A6D00", label: "Under Evaluation" },
    AWARDED: { bg: "#E6F4EA", color: "#1E7E34", label: "Awarded" },
    NOT_AWARDED: { bg: "#EAEAEA", color: "#555555", label: "Not Awarded" },
    REJECTED: { bg: "#FCE6E6", color: "#C0392B", label: "Rejected" },
};

const getPillConfig = (map, status) =>
    map[status] || {
        bg: "#EAEAEA",
        color: "#555555",
        label: String(status || "Unknown")
            .replaceAll("_", " ")
            .replace(/\b\w/g, (letter) => letter.toUpperCase()),
    };

/* ---------- Icons (inline SVG, same style as BACRFQDetails) ---------- */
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

const IconClipboard = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="5" y="4" width="14" height="17" rx="2" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <rect x="9" y="2.5" width="6" height="3.5" rx="1" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <path d="M8 12h8M8 16h5" stroke="var(--brand-primary)" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
);

const IconDepartments = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="3" y="10" width="6" height="10" rx="1" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <rect x="9.5" y="4" width="6" height="16" rx="1" stroke="var(--brand-primary)" strokeWidth="1.7" />
        <rect x="16" y="8" width="5" height="12" rx="1" stroke="var(--brand-primary)" strokeWidth="1.7" />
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

const getItemTotal = (item) =>
    Number(item?.estimated_total ?? item?.line_total ?? 0);

const getItemUnitCost = (item) =>
    Number(item?.unit_cost ?? item?.estimated_unit_cost ?? item?.unit_price ?? 0);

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
            style={{ color: "#000000", lineHeight: 1.6 }}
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
                RFQ Details
            </h4>
            <p className="mb-0 text-muted" style={{ fontSize: "0.88rem", fontFamily }}>
                Review and manage the Request for Quotation.
            </p>
        </div>
    </div>
);

const TableCard = ({ title, right, children }) => (
    <div className="border rounded mb-4">
        <div
            className="d-flex justify-content-between align-items-center px-3 py-3"
            style={{ backgroundColor: "#ffffff", borderRadius: "0.375rem 0.375rem 0 0" }}
        >
            <span className="fw-bold" style={{ color: CRIMSON }}>{title}</span>
            {right}
        </div>

        <div className="table-responsive">{children}</div>
    </div>
);

/* ---------- Page ---------- */
const RFQDetails = () => {
    const navigate = useNavigate();
    const { id } = useParams();

    const [rfq, setRFQ] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("overview");

    const [showPublishModal, setShowPublishModal] = useState(false);
    const [publishing, setPublishing] = useState(false);

    const [showCloseModal, setShowCloseModal] = useState(false);
    const [closing, setClosing] = useState(false);

    const [showInviteModal, setShowInviteModal] = useState(false);

    const [showQuotationModal, setShowQuotationModal] = useState(false);
    const [selectedQuotation, setSelectedQuotation] = useState(null);
    const [loadingQuotation, setLoadingQuotation] = useState(false);

    const [error, setError] = useState("");

    const goBack = () => navigate(RFQ_LIST_ROUTE);

    const fetchRFQ = async () => {
        const response = await getRFQDetails(id);
        const data = response?.data?.data ?? response?.data;
        setRFQ(data);
        return data;
    };

    useEffect(() => {
        const load = async () => {
            try {
                setLoading(true);
                setError("");
                await fetchRFQ();
            } catch (err) {
                console.error(err);
                setError(
                    err?.response?.data?.message ||
                    err?.response?.data?.detail ||
                    "Unable to load the RFQ."
                );
            } finally {
                setLoading(false);
            }
        };

        load();
    }, [id]);

    const items = rfq?.items ?? [];
    const participatingPRs = rfq?.purchase_requests ?? [];
    const isConsolidated = Boolean(
        rfq && (
            rfq.is_consolidated === true ||
            rfq.rfq_type === "CONSOLIDATED" ||
            !rfq.purchase_request ||
            participatingPRs.length > 1
        )
    );
    const suppliers = rfq?.suppliers ?? [];
    const quotations = rfq?.quotations ?? [];
    const summary = rfq?.summary ?? {};

    const grandTotal = useMemo(
        () => items.reduce((total, item) => total + getItemTotal(item), 0),
        [items]
    );

    const invitedCount = Number(summary.invited_suppliers ?? suppliers.length ?? 0);
    const respondedCount = Number(summary.responded_suppliers ?? 0);

    const isDraft = rfq?.status === "DRAFT";
    const isPublished = rfq?.status === "PUBLISHED";

    /* ---------- Handlers ---------- */

    const handleViewQuotation = async (quotationId) => {
        if (!quotationId) return;

        try {
            setLoadingQuotation(true);
            setError("");

            const response = await getQuotationDetails(quotationId);
            setSelectedQuotation(response?.data?.data ?? response?.data);
            setShowQuotationModal(true);
        } catch (err) {
            console.error(err);
            setError(
                err?.response?.data?.message ||
                "Unable to load quotation details."
            );
        } finally {
            setLoadingQuotation(false);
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
                    {error || "RFQ not found."}
                </div>
            </ProcurementHeadLayout>
        );
    }

    const currentStatus = getPillConfig(statusColors, rfq.status);

    const tabs = [
        ["overview", "Overview"],
        ["items", "Procurement Items"],
        ["suppliers", "Suppliers"],
        ["quotations", "Quotations"],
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
                    <div className="d-flex align-items-center gap-3 flex-wrap">
                        <h3
                            className="mb-0 fw-bold"
                            style={{ fontSize: "1.4rem", color: INK, fontFamily }}
                        >
                            {rfq.rfq_number}
                        </h3>
                        <StatusBadge config={currentStatus} />
                    </div>

                    <p className="mb-0 mt-1" style={{ fontSize: "0.88rem", color: MUTED, fontFamily }}>
                        {rfq.title || "Request for Quotation"}
                    </p>
                </div>
            </div>

            {/* KPI cards */}
            <div style={styles.cardGrid} className="head-rfq-kpi-grid">

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconClipboard />
                        <p style={styles.statLabel}>PROCUREMENT ITEMS</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{items.length}</p>
                        <p style={styles.statSubtext}>{formatCurrency(grandTotal)} estimated</p>
                    </div>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconDepartments />
                        <p style={styles.statLabel}>INVITED SUPPLIERS</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{invitedCount}</p>
                        <p style={styles.statSubtext}>Suppliers invited</p>
                    </div>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconCheckCircle />
                        <p style={styles.statLabel}>RESPONDED SUPPLIERS</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{respondedCount}</p>
                        <p style={styles.statSubtext}>Have responded</p>
                    </div>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconFile />
                        <p style={styles.statLabel}>QUOTATIONS</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>
                            {Number(summary.quotation_count ?? quotations.length ?? 0)}
                        </p>
                        <p style={styles.statSubtext}>Submitted</p>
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

                    {/* RFQ Information */}
                    <div className="border rounded mb-4">

                        <div
                            className="d-flex align-items-center gap-2 px-3 py-3"
                            style={{ backgroundColor: "#ffffff", color: CRIMSON, borderRadius: "0.375rem 0.375rem 0 0" }}
                        >
                            <span className="fw-bold">RFQ Information</span>
                        </div>

                        <div className="px-4 pb-3 pt-2">

                            <div className="row g-4">

                                <InfoField label="RFQ Number">
                                    {rfq.rfq_number || "-"}
                                </InfoField>

                                <InfoField label="Status">
                                    <StatusBadge config={currentStatus} />
                                </InfoField>

                                <InfoField label="Published Date">
                                    {formatDate(rfq.published_at, true)}
                                </InfoField>

                                <InfoField label="Closing Date">
                                    {formatDate(rfq.closing_date, true)}
                                </InfoField>

                                <InfoField label="Title" cols="col-12" plain>
                                    {rfq.title || "-"}
                                </InfoField>

                            </div>

                        </div>

                    </div>

                    {/* Purchase Request Information */}
                    <div className="border rounded mb-4">

                        <div
                            className="d-flex align-items-center gap-2 px-3 py-3"
                            style={{ backgroundColor: "#ffffff", color: CRIMSON, borderRadius: "0.375rem 0.375rem 0 0" }}
                        >
                            <span className="fw-bold">Purchase Request Information</span>
                        </div>

                        <div className="px-4 pb-3 pt-2">

                            {isConsolidated ? (
                                <div className="table-responsive">
                                    {participatingPRs.length > 0 ? (
                                        <table className="table table-sm table-hover align-middle mb-0">
                                            <thead>
                                                <tr>
                                                    <th scope="col">PR Number</th>
                                                    <th scope="col">Department</th>
                                                    <th scope="col">APP ID</th>
                                                    <th scope="col">Fiscal Year</th>
                                                    <th scope="col">APP Status</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {participatingPRs.map((pr) => (
                                                    <tr key={pr.id}>
                                                        <td className="fw-semibold text-nowrap">{pr.pr_number || "-"}</td>
                                                        <td>{pr.department || pr.department_name || "-"}</td>
                                                        <td className="text-nowrap">{pr.app?.id || "Unavailable"}</td>
                                                        <td>{pr.fiscal_year ?? pr.app?.fiscal_year ?? "Unavailable"}</td>
                                                        <td>{pr.app?.status || "Unavailable"}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    ) : (
                                        <div className="text-muted py-2">No participating purchase requests are available.</div>
                                    )}
                                </div>
                            ) : (
                                <div className="row g-4">
                                    <InfoField label="PR Number">
                                        {rfq.purchase_request?.pr_number || "-"}
                                    </InfoField>
                                    <InfoField label="Department">
                                        {rfq.purchase_request?.department ||
                                            rfq.purchase_request?.department_name ||
                                            "-"}
                                    </InfoField>
                                    <InfoField label="Total Budget" cols="col-md-6">
                                        <span style={{ color: CRIMSON }}>
                                            {formatCurrency(rfq.purchase_request?.total_amount)}
                                        </span>
                                    </InfoField>
                                    <InfoField label="Purpose" cols="col-12" plain>
                                        {rfq.purchase_request?.purpose || "-"}
                                    </InfoField>
                                </div>
                            )}

                        </div>

                    </div>

                </>
            )}

            {/* Items */}
            {activeTab === "items" && (
                <TableCard
                    title="Procurement Items"
                    right={
                        <span className="small text-muted fw-normal">
                            {items.length} Item{items.length !== 1 ? "s" : ""}
                        </span>
                    }
                >
                    <table className="table align-middle mb-0">

                        <thead>

                            <tr style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)" }}>

                                <Th className="ps-3">#</Th>
                                <Th>Item Name</Th>
                                <Th>Specifications</Th>
                                <Th>Unit</Th>
                                <Th className="text-center">Quantity</Th>
                                <Th className="text-end">Estimated Unit Cost</Th>
                                <Th className="text-end pe-3">Estimated Total</Th>

                            </tr>

                        </thead>

                        <tbody>

                            {items.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="text-center py-4 text-muted">
                                        No procurement items found.
                                    </td>
                                </tr>
                            ) : (
                                items.map((item, index) => (
                                    <tr key={item.id ?? index}>

                                        <td className="ps-3">{index + 1}</td>

                                        <td className="fw-semibold">{item.item_name || item.requested_item || "-"}</td>

                                        <td style={{ minWidth: "250px" }}>{item.specification || item.requested_specification || "-"}</td>

                                        <td>{item.unit || "-"}</td>

                                        <td className="text-center">{item.quantity ?? "-"}</td>

                                        <td className="text-end text-nowrap">
                                            {formatCurrency(getItemUnitCost(item))}
                                        </td>

                                        <td className="text-end text-nowrap fw-bold pe-3">
                                            {formatCurrency(getItemTotal(item))}
                                        </td>

                                    </tr>
                                ))
                            )}

                        </tbody>

                        {items.length > 0 && (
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
                        )}

                    </table>
                </TableCard>
            )}

            {/* Suppliers */}
            {activeTab === "suppliers" && (
                <TableCard
                    title="Invited Suppliers"
                    right={
                        isDraft && (
                            <button
                                type="button"
                                className="btn btn-sm"
                                onClick={() => setShowInviteModal(true)}
                                style={{
                                    backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)",
                                    color: "#fff",
                                    borderRadius: "6px",
                                    padding: "0.35rem 1.0rem",
                                    fontSize: "0.8rem",
                                    fontWeight: 600,
                                    whiteSpace: "nowrap",
                                }}
                            >
                                Invite Suppliers
                            </button>
                        )
                    }
                >
                    <table className="table align-middle mb-0">

                        <thead>

                            <tr style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)" }}>

                                <Th className="ps-3">Company</Th>
                                <Th>Contact Person</Th>
                                <Th>Email</Th>
                                <Th className="text-center">Status</Th>
                                <Th className="pe-3">Invited</Th>

                            </tr>

                        </thead>

                        <tbody>

                            {suppliers.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="text-center py-4 text-muted">
                                        No suppliers invited yet.
                                    </td>
                                </tr>
                            ) : (
                                suppliers.map((supplier, index) => (
                                    <tr key={supplier.supplier_id ?? supplier.id ?? index}>

                                        <td className="ps-3 fw-semibold">
                                            {supplier.company_name || "Unnamed Supplier"}
                                        </td>

                                        <td>{supplier.contact_person || "-"}</td>

                                        <td>{supplier.email || "-"}</td>

                                        <td className="text-center">
                                            <StatusBadge
                                                config={getPillConfig(supplierStatusColors, supplier.status)}
                                            />
                                        </td>

                                        <td className="text-nowrap pe-3">
                                            {formatDate(supplier.invited_at, true)}
                                        </td>

                                    </tr>
                                ))
                            )}

                        </tbody>

                    </table>
                </TableCard>
            )}

            {/* Quotations */}
            {activeTab === "quotations" && (
                <TableCard title="Submitted Quotations">
                    <table className="table align-middle mb-0">

                        <thead>

                            <tr style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)" }}>

                                <Th className="ps-3">Supplier</Th>
                                <Th className="text-end">Total Amount</Th>
                                <Th>Submitted</Th>
                                <Th className="text-center">Status</Th>
                                <Th className="text-center pe-3">Action</Th>

                            </tr>

                        </thead>

                        <tbody>

                            {quotations.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="text-center py-4 text-muted">
                                        No quotations submitted yet.
                                    </td>
                                </tr>
                            ) : (
                                quotations.map((quotation, index) => (
                                    <tr key={quotation.quotation_id ?? quotation.id ?? index}>

                                        <td className="ps-3">
                                            <div className="fw-semibold">
                                                {quotation.company_name || "Unnamed Supplier"}
                                            </div>
                                            <div className="small text-muted">
                                                {quotation.email || "No email"}
                                            </div>
                                        </td>

                                        <td className="text-end text-nowrap fw-semibold">
                                            {formatCurrency(quotation.total_amount)}
                                        </td>

                                        <td className="text-nowrap">
                                            {formatDate(quotation.submitted_at, true)}
                                        </td>

                                        <td className="text-center">
                                            <StatusBadge
                                                config={getPillConfig(quotationStatusColors, quotation.status)}
                                            />
                                        </td>

                                        <td className="text-center pe-3">
                                            <button
                                                className="btn btn-sm"
                                                onClick={() =>
                                                    handleViewQuotation(
                                                        quotation.quotation_id ?? quotation.id
                                                    )
                                                }
                                                disabled={loadingQuotation}
                                                style={{
                                                    backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)",
                                                    color: "#fff",
                                                    borderRadius: "6px",
                                                    padding: "0.35rem 1.0rem",
                                                    fontSize: "0.8rem",
                                                    fontWeight: 600,
                                                    whiteSpace: "nowrap",
                                                }}
                                            >
                                                VIEW
                                            </button>
                                        </td>

                                    </tr>
                                ))
                            )}

                        </tbody>

                    </table>
                </TableCard>
            )}

            <InviteSuppliersModal
                tenantTheme
                show={showInviteModal}
                onClose={() => setShowInviteModal(false)}
                rfqId={id}
                onSuccess={fetchRFQ}
            />

            <ViewQuotationModal
                tenantTheme
                show={showQuotationModal}
                quotation={selectedQuotation}
                onClose={() => {
                    setShowQuotationModal(false);
                    setSelectedQuotation(null);
                }}
            />

            <style>{`
                @media (max-width: 1100px) {
                    .head-rfq-kpi-grid {
                        grid-template-columns: repeat(2, 1fr) !important;
                    }
                }

                @media (max-width: 600px) {
                    .head-rfq-kpi-grid {
                        grid-template-columns: 1fr !important;
                    }
                }
            `}</style>

        </ProcurementHeadLayout>
    );
};

export default RFQDetails;
