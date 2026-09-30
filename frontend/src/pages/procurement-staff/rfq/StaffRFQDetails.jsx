import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import {
    FileText,
    Building2,
    MailCheck,
    FileCheck2,
    Eye,
    UserPlus,
    ShieldCheck,
} from "lucide-react";

import ProcurementStaffLayout from "../../../layouts/ProcurementStaffLayout";
// Page title row (back button + title + subtitle), mirrors PRApprove
import InviteSuppliersModal from "../../../components/department/modals/InviteSupplierModal";

import ViewQuotationModal from "../../../components/bac/modals/ViewQuotationModal";

import {
    getRFQDetails
} from "../../../services/rfqService";

import {
    getQuotationDetails
} from "../../../services/quotationEvaluationService";

const CRIMSON = "#7A1620";
const BORDER = "#F0F0F0";

const fontFamily =
    "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";

/* -------------------------------------------------- */
/* Shared style tokens (mirrors PurchaseRequestDetails) */
/* -------------------------------------------------- */

const cardStyle = {
    backgroundColor: "#FFFFFF",
    borderRadius: "14px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.06)",
    border: `1px solid ${BORDER}`,
    overflow: "hidden",
};

const cardHeaderStyle = {
    padding: "12px 18px",
    borderBottom: `1px solid ${BORDER}`,
};

const cardTitleStyle = {
    margin: 0,
    fontWeight: 700,
    color: CRIMSON,
    fontSize: "15px",
};

const labelStyle = {
    fontSize: "12px",
    color: "#7A7A7A",
    fontWeight: 500,
    display: "block",
    marginBottom: "4px",
};

const valueStyle = {
    fontSize: "14px",
    fontWeight: 600,
    color: "#2B2B2B",
};

/* KPI card styles - same visual language as RFQList */
const styles = {
    cardGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
        gap: "16px",
        marginTop: "16px",
        marginBottom: "16px",
        width: "100%",
        boxSizing: "border-box",
    },
    statCard: {
        borderRadius: "12px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#ffffff",
        padding: "14px 16px",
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
    },
    statValueRow: {
        display: "flex",
        alignItems: "baseline",
        gap: "8px",
    },
    statValue: {
        fontSize: "28px",
        fontWeight: 800,
        color: "#1a1a1a",
        lineHeight: 1.1,
        margin: 0,
    },
    statSubtext: {
        fontSize: "12.5px",
        color: "#6b7280",
        margin: 0,
    },
};

/* Status badge color maps */
const statusColors = {
    DRAFT: { bg: "#F1F1F1", color: "#6B6B6B" },
    PUBLISHED: { bg: "#E0F3F8", color: "#1E86A8" },
    CLOSED: { bg: "#FFF4DA", color: "#B8860B" },
    UNDER_EVALUATION: { bg: "#E0F3F8", color: "#1E86A8" },
    AWARDED: { bg: "#E3F6E8", color: "#1E8E4C" },
    CANCELLED: { bg: "#FCE6E6", color: "#C0392B" },
    RECOMMENDED: { bg: "#FDE9D7", color: "#9A4B0E" },
};

const supplierStatusColors = {
    INVITED: { bg: "#E0F3F8", color: "#1E86A8" },
    VIEWED: { bg: "#FFF4DA", color: "#B8860B" },
    RESPONDED: { bg: "#E3F6E8", color: "#1E8E4C" },
    DECLINED: { bg: "#FCE6E6", color: "#C0392B" },
};

const renderStatusPill = (status, size = "md") => {
    const colors = statusColors[status] || { bg: "#F1F1F1", color: "#6B6B6B" };
    return (
        <span
            style={{
                display: "inline-block",
                padding: size === "lg" ? "7px 16px" : "5px 14px",
                borderRadius: "20px",
                fontSize: size === "lg" ? "13px" : "12px",
                fontWeight: 700,
                letterSpacing: "0.3px",
                textTransform: "uppercase",
                backgroundColor: colors.bg,
                color: colors.color,
                whiteSpace: "nowrap",
            }}
        >
            {status.replaceAll("_", " ")}
        </span>
    );
};

const renderSupplierPill = (status) => {
    const colors = supplierStatusColors[status] || { bg: "#F1F1F1", color: "#6B6B6B" };
    return (
        <span
            style={{
                display: "inline-block",
                padding: "5px 14px",
                borderRadius: "20px",
                fontSize: "12px",
                fontWeight: 700,
                letterSpacing: "0.3px",
                textTransform: "uppercase",
                backgroundColor: colors.bg,
                color: colors.color,
                whiteSpace: "nowrap",
            }}
        >
            {status}
        </span>
    );
};

/* Tabs */
const tabBarStyle = {
    display: "flex",
    gap: "4px",
    borderBottom: `1px solid ${BORDER}`,
    marginBottom: "16px",
    flexWrap: "wrap",
};

const tabBtnStyle = (active) => ({
    background: "none",
    border: "none",
    borderBottom: active ? `2px solid ${CRIMSON}` : "2px solid transparent",
    padding: "10px 16px",
    fontSize: "13.5px",
    fontWeight: 700,
    color: active ? CRIMSON : "#6B6B6B",
    cursor: "pointer",
    fontFamily,
    marginBottom: "-1px",
});

const primaryBtnStyle = {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    backgroundColor: CRIMSON,
    color: "#FFFFFF",
    border: "none",
    borderRadius: "8px",
    padding: "9px 16px",
    fontWeight: 700,
    fontSize: "12.5px",
    cursor: "pointer",
    fontFamily,
};

const warningBtnStyle = {
    ...primaryBtnStyle,
    backgroundColor: CRIMSON,
    color: "#FFFFFF",
};

const outlineBtnStyle = {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    backgroundColor: "#FFFFFF",
    color: CRIMSON,
    border: `1px solid ${CRIMSON}`,
    borderRadius: "8px",
    padding: "6px 12px",
    fontWeight: 700,
    fontSize: "11.5px",
    cursor: "pointer",
    fontFamily,
};

const RFQDetails = () => {

    const navigate = useNavigate();
    const { id } = useParams();
    const [rfq, setRFQ] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("overview");
    const [showQuotationModal, setShowQuotationModal] = useState(false);
    const [selectedQuotation, setSelectedQuotation] = useState(null);
    const [loadingQuotation, setLoadingQuotation] = useState(false);

    const [showInviteModal, setShowInviteModal] = useState(false);

    // Back button + title row, same pattern as PRApprove
    const PageTitleRow = ({ subtitle }) => (

        <div
            style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                marginBottom: "20px",
            }}
        >

            <button
                type="button"
                onClick={() => navigate("/staff/rfq")}
                style={{
                    background: "none",
                    border: "1px solid #D1D5DB",
                    borderRadius: "6px",
                    width: "34px",
                    height: "34px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    flexShrink: 0,
                }}
            >
                <svg width="10" height="16" viewBox="0 0 10 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M8 2L2 8L8 14" stroke="#7A1620" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            </button>

            <div>

                <h4
                    style={{
                        margin: 0,
                        fontWeight: 700,
                        fontSize: "1.4rem",
                        color: "#1F2329",
                    }}
                >

                    RFQ Details

                </h4>

                <p
                    style={{
                        margin: 0,
                        color: "#6B6B6B",
                        fontSize: "0.88rem",
                    }}
                >

                    {subtitle}

                </p>

            </div>

        </div>

    );

    useEffect(() => {
        fetchRFQ();
    }, []);

    const fetchRFQ = async () => {
        try {
            setLoading(true);
            const response = await getRFQDetails(id);
            setRFQ(response.data.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (date) => {
        if (!date) return "-";
        return new Date(date).toLocaleDateString(
            "en-PH",
            {
                year: "numeric",
                month: "long",
                day: "numeric",
            }
        );
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat("en-PH", {
            style: "currency",
            currency: "PHP",
        }).format(amount);
    };

    const grandTotal = rfq
        ? rfq.items.reduce(
            (total, item) =>
                total + Number(item.estimated_total),
            0
        )
        : 0;

    if (loading) {
        return (
            <ProcurementStaffLayout>
                <div style={{ textAlign: "center", padding: "80px 0" }}>
                    <div className="spinner-border" style={{ color: CRIMSON }} />
                </div>
            </ProcurementStaffLayout>
        );
    }


    const handleViewQuotation = async (quotationId) => {
        try {
            setLoadingQuotation(true);
            const response = await getQuotationDetails(
                quotationId
            );
            setSelectedQuotation(response.data.data);
            setShowQuotationModal(true);
        } catch (error) {
            console.error(error);
            alert(
                "Unable to load quotation details."
            );
        } finally {
            setLoadingQuotation(false);
        }
    };

    return (
        <ProcurementStaffLayout>

            <PageTitleRow subtitle="Review the Request for Quotation and manage supplier preparation." />
            <div
                style={{
                    ...cardStyle,
                    marginBottom: "16px",
                    backgroundColor: "#FFF9F9",
                }}
            >
                <div
                    style={{
                        padding: "12px 16px",
                        display: "flex",
                        alignItems: "flex-start",
                        gap: "10px",
                    }}
                >
                    <div
                        style={{
                            width: "32px",
                            height: "32px",
                            borderRadius: "9px",
                            backgroundColor: "#FBE9EB",
                            color: CRIMSON,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexShrink: 0,
                        }}
                    >
                        <ShieldCheck size={16} />
                    </div>
                    <div>
                        <div
                            style={{
                                color: CRIMSON,
                                fontSize: "11px",
                                fontWeight: 800,
                                letterSpacing: "0.04em",
                                textTransform: "uppercase",
                                fontFamily,
                            }}
                        >
                            Procurement Staff Workspace
                        </div>
                        <div
                            style={{
                                marginTop: "2px",
                                color: "#64676D",
                                fontSize: "11.5px",
                                lineHeight: 1.5,
                                fontFamily,
                            }}
                        >
                            Staff prepares the RFQ and supplier invitations. Publication, closing, quotation evaluation, and supplier award processing are handled by the BAC and Procurement Head.
                        </div>
                    </div>
                </div>
            </div>


            {/* ========================= */}
            {/* RFQ Number Header */}
            {/* ========================= */}

            <div style={{ ...cardStyle, marginTop: "16px" }}>

                <div style={{ padding: "18px 20px" }}>

                    <div
                        style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "flex-start",
                            flexWrap: "wrap",
                            gap: "12px",
                        }}
                    >

                        <div>

                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "12px",
                                    marginBottom: "4px",
                                    flexWrap: "wrap",
                                }}
                            >
                                <h3
                                    style={{
                                        fontWeight: 700,
                                        margin: 0,
                                        color: "#2B2B2B",
                                        fontSize: "22px",
                                    }}
                                >
                                    {rfq.rfq_number}
                                </h3>

                                {renderStatusPill(rfq.status, "lg")}
                            </div>

                            <div style={{ color: "#6B6B6B", fontSize: "14px" }}>
                                {rfq.title}
                            </div>

                        </div>

                        <div style={{ display: "flex", gap: "10px" }}>

                            {rfq.status === "DRAFT" && (
                                <button
                                    style={primaryBtnStyle}
                                    onClick={() => setShowInviteModal(true)}
                                >
                                    <UserPlus size={14} strokeWidth={2.5} />
                                    Invite Suppliers
                                </button>
                            )}

                            {rfq.status !== "DRAFT" && (
                                <span
                                    style={{
                                        display: "inline-flex",
                                        alignItems: "center",
                                        gap: "7px",
                                        padding: "8px 12px",
                                        borderRadius: "8px",
                                        backgroundColor: "#F8F7F5",
                                        border: `1px solid ${BORDER}`,
                                        color: "#6B7280",
                                        fontSize: "11.5px",
                                        fontWeight: 700,
                                        fontFamily,
                                    }}
                                >
                                    <ShieldCheck size={14} />
                                    Next action: BAC / Head
                                </span>
                            )}

                        </div>

                    </div>

                </div>

            </div>

            {/* ========================= */}
            {/* KPI cards - same style as RFQList */}
            {/* ========================= */}

            <div style={styles.cardGrid}>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <FileText size={16} color={CRIMSON} strokeWidth={2} />
                        <p style={styles.statLabel}>PROCUREMENT ITEMS</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{rfq.items.length}</p>
                    </div>
                    <p style={styles.statSubtext}>{formatCurrency(grandTotal)} estimated</p>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <Building2 size={16} color={CRIMSON} strokeWidth={2} />
                        <p style={styles.statLabel}>INVITED SUPPLIERS</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{rfq.summary.invited_suppliers}</p>
                    </div>
                    <p style={styles.statSubtext}>Suppliers invited</p>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <MailCheck size={16} color={CRIMSON} strokeWidth={2} />
                        <p style={styles.statLabel}>RESPONDED SUPPLIERS</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{rfq.summary.responded_suppliers}</p>
                    </div>
                    <p style={styles.statSubtext}>Have responded</p>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <FileCheck2 size={16} color={CRIMSON} strokeWidth={2} />
                        <p style={styles.statLabel}>QUOTATIONS</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{rfq.summary.quotation_count}</p>
                    </div>
                    <p style={styles.statSubtext}>Submitted</p>
                </div>

            </div>

            {/* ========================= */}
            {/* Tabs */}
            {/* ========================= */}

            <div style={tabBarStyle}>

                <button
                    style={tabBtnStyle(activeTab === "overview")}
                    onClick={() => setActiveTab("overview")}
                >
                    Overview
                </button>

                <button
                    style={tabBtnStyle(activeTab === "items")}
                    onClick={() => setActiveTab("items")}
                >
                    Procurement Items
                </button>

                <button
                    style={tabBtnStyle(activeTab === "suppliers")}
                    onClick={() => setActiveTab("suppliers")}
                >
                    Suppliers
                </button>

                <button
                    style={tabBtnStyle(activeTab === "quotations")}
                    onClick={() => setActiveTab("quotations")}
                >
                    Quotations
                </button>

            </div>

            {/* ========================= */}
            {/* Overview: RFQ Info + PR Info */}
            {/* ========================= */}

            {activeTab === "overview" && (

                <>

                    <div style={{ ...cardStyle, marginBottom: "16px" }}>

                        <div style={cardHeaderStyle}>
                            <h5 style={cardTitleStyle}>RFQ Information</h5>
                        </div>

                        <div style={{ padding: "16px 18px" }}>

                            <div
                                style={{
                                    display: "grid",
                                    gridTemplateColumns: "1fr 1fr",
                                    gap: "14px",
                                }}
                            >

                                <div>
                                    <span style={labelStyle}>RFQ Number</span>
                                    <div style={valueStyle}>{rfq.rfq_number}</div>
                                </div>

                                <div>
                                    <span style={labelStyle}>Status</span>
                                    <div>{renderStatusPill(rfq.status)}</div>
                                </div>

                                <div style={{ gridColumn: "1 / -1" }}>
                                    <span style={labelStyle}>Title</span>
                                    <div style={{ fontSize: "14px", color: "#3A3A3A" }}>
                                        {rfq.title}
                                    </div>
                                </div>

                                <div>
                                    <span style={labelStyle}>Closing Date</span>
                                    <div style={valueStyle}>{formatDate(rfq.closing_date)}</div>
                                </div>

                                <div>
                                    <span style={labelStyle}>Published Date</span>
                                    <div style={valueStyle}>{formatDate(rfq.published_at)}</div>
                                </div>

                            </div>

                        </div>

                    </div>

                    <div style={{ ...cardStyle, marginBottom: "16px" }}>

                        <div style={cardHeaderStyle}>
                            <h5 style={cardTitleStyle}>Purchase Request Information</h5>
                        </div>

                        <div style={{ padding: "16px 18px" }}>

                            <div
                                style={{
                                    display: "grid",
                                    gridTemplateColumns: "1fr 1fr",
                                    gap: "14px",
                                }}
                            >

                                <div>
                                    <span style={labelStyle}>PR Number</span>
                                    <div style={valueStyle}>{rfq.purchase_request.pr_number}</div>
                                </div>

                                <div>
                                    <span style={labelStyle}>Department</span>
                                    <div style={valueStyle}>{rfq.purchase_request.department}</div>
                                </div>

                                <div style={{ gridColumn: "1 / -1" }}>
                                    <span style={labelStyle}>Purpose</span>
                                    <div style={{ fontSize: "14px", color: "#3A3A3A" }}>
                                        {rfq.purchase_request.purpose}
                                    </div>
                                </div>

                                <div>
                                    <span style={labelStyle}>Total Budget</span>
                                    <div style={{ ...valueStyle, color: CRIMSON }}>
                                        {formatCurrency(rfq.purchase_request.total_amount)}
                                    </div>
                                </div>

                            </div>

                        </div>

                    </div>

                </>

            )}

            {/* ========================= */}
            {/* Procurement Items */}
            {/* ========================= */}

            {activeTab === "items" && (

                <div style={{ ...cardStyle, marginBottom: "16px" }}>

                    <div
                        style={{
                            ...cardHeaderStyle,
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                        }}
                    >
                        <h5 style={cardTitleStyle}>Procurement Items</h5>
                        <span style={{ color: "#9A9A9A", fontSize: "12.5px", fontWeight: 600 }}>
                            {rfq.items.length} Items
                        </span>
                    </div>

                    <div className="table-responsive">

                        <table className="table align-middle mb-0">

                            <thead>
                                <tr style={{ backgroundColor: "#8B0000" }}>
                                    <th className="text-uppercase small fw-semibold py-3 ps-3 text-white" style={{ backgroundColor: "#8B0000", whiteSpace: "nowrap" }}>#</th>
                                    <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000" }}>Item Name</th>
                                    <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000" }}>Specifications</th>
                                    <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000", whiteSpace: "nowrap" }}>Unit</th>
                                    <th className="text-uppercase small fw-semibold py-3 text-white text-center" style={{ backgroundColor: "#8B0000", whiteSpace: "nowrap" }}>Quantity</th>
                                    <th className="text-uppercase small fw-semibold py-3 text-white text-end" style={{ backgroundColor: "#8B0000", whiteSpace: "nowrap" }}>Estimated Unit Cost</th>
                                    <th className="text-uppercase small fw-semibold py-3 text-white text-end" style={{ backgroundColor: "#8B0000", whiteSpace: "nowrap", paddingRight: "18px" }}>Estimated Total</th>
                                </tr>
                            </thead>

                            <tbody>

                                {rfq.items.map((item, index) => (

                                    <tr key={item.id}>

                                        <td className="ps-3">{index + 1}</td>

                                        <td className="fw-semibold" style={{ color: "#2B2B2B" }}>
                                            {item.item_name}
                                        </td>

                                        <td>{item.specification}</td>

                                        <td>{item.unit}</td>

                                        <td className="text-center">{item.quantity}</td>

                                        <td className="text-end">
                                            {formatCurrency(item.unit_cost)}
                                        </td>

                                        <td className="text-end fw-bold" style={{ color: "#2B2B2B", paddingRight: "18px" }}>
                                            {formatCurrency(item.estimated_total)}
                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                            <tfoot>

                                <tr style={{ borderTop: "2px solid #F0F0F0" }}>

                                    <td
                                        colSpan="6"
                                        style={{
                                            padding: "16px 18px",
                                            textAlign: "right",
                                            fontWeight: 700,
                                            fontSize: "14px",
                                            color: "#8B0000",
                                        }}
                                    >
                                        Grand Total
                                    </td>

                                    <td
                                        className="text-end"
                                        style={{
                                            padding: "16px 18px",
                                            fontWeight: 700,
                                            fontSize: "15px",
                                            color: "#8B0000",
                                        }}
                                    >
                                        {formatCurrency(grandTotal)}
                                    </td>

                                </tr>

                            </tfoot>

                        </table>

                    </div>

                </div>

            )}

            {/* ========================= */}
            {/* Suppliers */}
            {/* ========================= */}

            {activeTab === "suppliers" && (

                <div style={{ ...cardStyle, marginBottom: "16px" }}>

                    <div
                        style={{
                            ...cardHeaderStyle,
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                        }}
                    >
                        <h5 style={cardTitleStyle}>Supplier Invitations</h5>

                        {rfq.status === "DRAFT" && (
                            <button
                                style={primaryBtnStyle}
                                onClick={() => setShowInviteModal(true)}
                            >
                                <UserPlus size={14} strokeWidth={2.5} />
                                Invite Suppliers
                            </button>
                        )}
                    </div>

                    {rfq.suppliers.length === 0 ? (

                        <div style={{ textAlign: "center", padding: "48px 0", color: "#9A9A9A" }}>
                            <Building2 size={36} strokeWidth={1.5} style={{ marginBottom: "12px" }} />
                            <h6 style={{ fontWeight: 700, color: "#3A3A3A", marginBottom: "4px" }}>
                                No suppliers invited yet
                            </h6>
                            <p style={{ margin: 0, fontSize: "13px" }}>
                                Invite verified suppliers before the BAC publishes the RFQ.
                            </p>
                        </div>

                    ) : (

                        <div className="table-responsive">

                            <table className="table align-middle mb-0">

                                <thead>
                                    <tr style={{ backgroundColor: "#8B0000" }}>
                                        <th className="text-uppercase small fw-semibold py-3 ps-3 text-white" style={{ backgroundColor: "#8B0000", whiteSpace: "nowrap" }}>Company</th>
                                        <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000", whiteSpace: "nowrap" }}>Contact Person</th>
                                        <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000" }}>Email</th>
                                        <th className="text-uppercase small fw-semibold py-3 text-white text-center" style={{ backgroundColor: "#8B0000", whiteSpace: "nowrap" }}>Status</th>
                                        <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000", whiteSpace: "nowrap" }}>Invited</th>
                                        <th className="text-uppercase small fw-semibold py-3 text-white text-center" style={{ backgroundColor: "#8B0000", whiteSpace: "nowrap", paddingRight: "18px" }}>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {rfq.suppliers.map((supplier) => (

                                        <tr key={supplier.supplier_id}>

                                            <td className="ps-3 fw-semibold" style={{ color: "#2B2B2B" }}>
                                                {supplier.company_name}
                                            </td>

                                            <td>{supplier.contact_person}</td>

                                            <td>{supplier.email}</td>

                                            <td className="text-center">{renderSupplierPill(supplier.status)}</td>

                                            <td>{formatDate(supplier.invited_at)}</td>

                                            <td className="text-center" style={{ paddingRight: "18px" }}>
                                                <button
                                                    style={{
                                                        ...primaryBtnStyle,
                                                        padding: "6px 12px",
                                                        fontSize: "11.5px",
                                                        gap: "6px",
                                                    }}
                                                >
                                                    View
                                                </button>
                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        </div>

                    )}

                </div>

            )}

            {/* ========================= */}
            {/* Quotations */}
            {/* ========================= */}

            {activeTab === "quotations" && (

                <div style={{ ...cardStyle, marginBottom: "16px" }}>

                    <div style={cardHeaderStyle}>
                        <h5 style={cardTitleStyle}>Submitted Quotations</h5>
                    </div>

                    {rfq.quotations.length === 0 ? (

                        <div style={{ textAlign: "center", padding: "48px 0", color: "#9A9A9A" }}>
                            <FileCheck2 size={36} strokeWidth={1.5} style={{ marginBottom: "12px" }} />
                            <h6 style={{ fontWeight: 700, color: "#3A3A3A", marginBottom: "4px" }}>
                                No quotations submitted yet.
                            </h6>
                            <p style={{ margin: 0, fontSize: "13px" }}>
                                Invited suppliers will appear here once they submit their quotations.
                            </p>
                        </div>

                    ) : (

                        <div className="table-responsive">

                            <table className="table align-middle mb-0">

                                <thead>
                                    <tr style={{ backgroundColor: "#8B0000" }}>
                                        <th className="text-uppercase small fw-semibold py-3 ps-3 text-white" style={{ backgroundColor: "#8B0000", whiteSpace: "nowrap" }}>Supplier</th>
                                        <th className="text-uppercase small fw-semibold py-3 text-white text-end" style={{ backgroundColor: "#8B0000", whiteSpace: "nowrap" }}>Total Amount</th>
                                        <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000", whiteSpace: "nowrap" }}>Submitted</th>
                                        <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000", whiteSpace: "nowrap" }}>Status</th>
                                        <th className="text-uppercase small fw-semibold py-3 text-white text-center" style={{ backgroundColor: "#8B0000", whiteSpace: "nowrap", paddingRight: "18px" }}>Action</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {rfq.quotations.map((quotation) => (

                                        <tr key={quotation.quotation_id}>

                                            <td className="ps-3">
                                                <div className="fw-semibold" style={{ color: "#2B2B2B" }}>
                                                    {quotation.company_name}
                                                </div>
                                                <div style={{ fontSize: "12px", color: "#9A9A9A" }}>
                                                    {quotation.email}
                                                </div>
                                            </td>

                                            <td className="text-end fw-semibold">
                                                {formatCurrency(quotation.total_amount)}
                                            </td>

                                            <td>{formatDate(quotation.submitted_at)}</td>

                                            <td>
                                                {renderStatusPill(quotation.status)}
                                            </td>

                                            <td className="text-center" style={{ paddingRight: "18px" }}>
                                                <button
                                                    style={outlineBtnStyle}
                                                    onClick={() => handleViewQuotation(quotation.quotation_id)}
                                                    disabled={loadingQuotation}
                                                >
                                                    <Eye size={13} strokeWidth={2} />
                                                    View
                                                </button>
                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        </div>

                    )}

                </div>

            )}

            <InviteSuppliersModal
                show={showInviteModal}
                onClose={() => setShowInviteModal(false)}
                rfqId={id}
                procurementMethod={rfq.procurement_method}
                onSuccess={() => {
                    setShowInviteModal(false);
                    fetchRFQ();
                }}
            />

            <ViewQuotationModal
                show={showQuotationModal}
                quotation={selectedQuotation}
                onClose={() => {
                    setShowQuotationModal(false);
                    setSelectedQuotation(null);
                }}
            />

        </ProcurementStaffLayout>
    )

}

export default RFQDetails;