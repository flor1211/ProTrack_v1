import SupplierLayout from "../../../../layouts/SupplierLayout";
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";

import {
    FileText,
    ClipboardList,
    FolderOpen,
    Send,
    Download,
} from "lucide-react";

import { getRFQDetails } from "../../../../services/supplierRFQService";

/* ---------- Design tokens (mirrors the Procurement Staff RFQDetails) ---------- */
const CRIMSON = "var(--brand-primary)";
const TABLE_RED = "var(--brand-primary)";
const BORDER = "#F0F0F0";

// Change this if your RFQ list route is different
const BACK_PATH = "/supplier/rfqs";

const fontFamily =
    "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";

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

/* Quick info: same label/value look as RFQ Information; value row has fixed height so all cells line up */
const infoValueBoxStyle = {
    minHeight: "30px",
    display: "flex",
    alignItems: "center",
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

const pillBase = {
    display: "inline-block",
    borderRadius: "20px",
    fontWeight: 700,
    letterSpacing: "0.3px",
    textTransform: "uppercase",
    whiteSpace: "nowrap",
};

const renderStatusPill = (status, size = "md") => {
    const colors = statusColors[status] || { bg: "#F1F1F1", color: "#6B6B6B" };
    return (
        <span
            style={{
                ...pillBase,
                padding: size === "lg" ? "7px 16px" : "5px 14px",
                fontSize: size === "lg" ? "13px" : "12px",
                backgroundColor: colors.bg,
                color: colors.color,
            }}
        >
            {status?.replaceAll("_", " ")}
        </span>
    );
};

const renderSupplierPill = (status) => {
    const colors = supplierStatusColors[status] || { bg: "#F1F1F1", color: "#6B6B6B" };
    return (
        <span
            style={{
                ...pillBase,
                padding: "5px 14px",
                fontSize: "12px",
                backgroundColor: colors.bg,
                color: colors.color,
            }}
        >
            {status}
        </span>
    );
};

const daysLeftPill = (daysLeft) => {
    const label =
        daysLeft < 0 ? "Closed" :
            daysLeft === 0 ? "Closes Today" :
                daysLeft === 1 ? "1 Day Left" :
                    `${daysLeft} Days Left`;

    const colors = daysLeft < 0
        ? { bg: "#F1F1F1", color: "#6B6B6B" }
        : daysLeft <= 3
            ? { bg: "#FCE6E6", color: "#C0392B" }
            : { bg: "#FFF4DA", color: "#B8860B" };

    return (
        <span
            style={{
                ...pillBase,
                padding: "7px 16px",
                fontSize: "13px",
                backgroundColor: colors.bg,
                color: colors.color,
            }}
        >
            {label}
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
    color: "var(--brand-primary-foreground)",
    border: "none",
    borderRadius: "8px",
    padding: "9px 16px",
    fontWeight: 700,
    fontSize: "12.5px",
    cursor: "pointer",
    fontFamily,
};

const primaryBtnDisabledStyle = {
    ...primaryBtnStyle,
    backgroundColor: "#C9A2A6",
    cursor: "not-allowed",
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
    textDecoration: "none",
};

const thStyle = { backgroundColor: TABLE_RED, color: "var(--brand-primary-foreground)", whiteSpace: "nowrap" };
const thClass = "text-uppercase small fw-semibold py-3";

const getSubmissionState = (rfq) => {
    if (!rfq) {
        return {
            canSubmit: false,
            title: "Quotation submission unavailable",
            message: "The RFQ details are not available.",
        };
    }

    if (rfq.has_submitted) {
        return {
            canSubmit: false,
            title: "Quotation already submitted",
            message: "You have already submitted your quotation for this RFQ.",
        };
    }

    if (rfq.status !== "PUBLISHED") {
        return {
            canSubmit: false,
            title: "Quotation submission is not available",
            message: `This RFQ is currently ${String(rfq.status || "not published").replaceAll("_", " ").toLowerCase()}. Suppliers can submit quotations only while the RFQ is published.`,
        };
    }

    if (rfq.can_submit === false) {
        return {
            canSubmit: false,
            title: "Quotation submission is closed",
            message: "The quotation submission period has ended for this RFQ.",
        };
    }

    return {
        canSubmit: true,
        title: "Quotation submission is open",
        message: "Review the RFQ requirements and submit your quotation before the closing date.",
    };
};

const formatDateTime = (date) => {
    if (!date) return "-";
    const d = new Date(date);
    if (Number.isNaN(d.getTime())) return "-";
    return d.toLocaleString("en-PH", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
};

const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-PH", {
        style: "currency",
        currency: "PHP",
    }).format(Number(amount) || 0);

const responsiveCss = `
.rfqd-info-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 18px;
}
@media (max-width: 768px) {
    .rfqd-info-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 520px) {
    .rfqd-info-grid { grid-template-columns: 1fr; }
    .rfqd-two-col { grid-template-columns: 1fr !important; }
}
`;

const RFQDetails = () => {

    const navigate = useNavigate();

    const { rfqId } = useParams();
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("overview");
    const [rfq, setRFQ] = useState(null);

    useEffect(() => {
        loadRFQ();
    }, []);

    const loadRFQ = async () => {
        try {
            const response = await getRFQDetails(rfqId);
            setRFQ(response.data.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const closingDate = rfq ? new Date(rfq.closing_date) : null;

    const daysLeft = closingDate
        ? Math.ceil((closingDate - new Date()) / (1000 * 60 * 60 * 24))
        : 0;

    const submissionState = getSubmissionState(rfq);

    const items = rfq?.items || [];
    const isConsolidatedRFQ = items.length > 0 && items.every(
        (item) => !Object.prototype.hasOwnProperty.call(item, "estimated_unit_cost")
    );
    const grandTotal = items.reduce(
        (total, item) =>
            total + Number(item.estimated_unit_cost || 0) * Number(item.quantity || 0),
        0
    );

    // Back button + title row, same pattern as the staff RFQDetails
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
                onClick={() => navigate(BACK_PATH)}
                aria-label="Back to RFQs"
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
                    <path d="M8 2L2 8L8 14" stroke="var(--brand-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            </button>

            <div>
                <h4 style={{ margin: 0, fontWeight: 700, fontSize: "1.4rem", color: "#1F2329" }}>
                    RFQ Details
                </h4>
                <p style={{ margin: 0, color: "#6B6B6B", fontSize: "0.88rem" }}>
                    {subtitle}
                </p>
            </div>
        </div>
    );

    return (
        <SupplierLayout>
            <style>{responsiveCss}</style>

            {loading ? (
                <div style={{ textAlign: "center", padding: "80px 0" }}>
                    <div className="spinner-border" style={{ color: CRIMSON }} />
                </div>
            ) : rfq === null ? (
                <>
                    <PageTitleRow subtitle="Review the Request for Quotation and submit your quotation." />
                    <div style={{ ...cardStyle, padding: "18px 20px", color: "#C0392B", fontWeight: 600, fontFamily }}>
                        RFQ not found.
                    </div>
                </>
            ) : (
                <>
                    <PageTitleRow subtitle="Review the Request for Quotation and submit your quotation." />

                    {/* ========================= */}
                    {/* Submission notice */}
                    {/* ========================= */}

                    <div
                        style={{
                            ...cardStyle,
                            marginBottom: "16px",
                            backgroundColor: submissionState.canSubmit ? "#F7FCF8" : "#FFF9F9",
                            borderColor: submissionState.canSubmit ? "#D9EBDD" : "#F3DCDF",
                        }}
                    >
                        <div style={{ padding: "12px 16px" }}>
                            <div
                                style={{
                                    color: submissionState.canSubmit ? "#1E8E4C" : "#7A1620",
                                    fontSize: "11px",
                                    fontWeight: 800,
                                    letterSpacing: "0.04em",
                                    textTransform: "uppercase",
                                    fontFamily,
                                }}
                            >
                                {submissionState.title}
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
                                {submissionState.message}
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

                                        {daysLeftPill(daysLeft)}
                                    </div>

                                    <div style={{ color: "#6B6B6B", fontSize: "14px" }}>
                                        {rfq.title}
                                    </div>
                                </div>

                                <div style={{ display: "flex", gap: "10px" }}>
                                    <button
                                        type="button"
                                        style={!submissionState.canSubmit ? primaryBtnDisabledStyle : primaryBtnStyle}
                                        disabled={!submissionState.canSubmit}
                                        title={submissionState.message}
                                        onClick={() => navigate(`/supplier/rfqs/${rfq.id}/submit`)}
                                    >
                                        <Send size={14} strokeWidth={2.5} />
                                        {rfq.has_submitted
                                            ? "Quotation Submitted"
                                            : submissionState.canSubmit
                                                ? "Submit Quotation"
                                                : "Submission Unavailable"}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* ========================= */}
                    {/* Quick info */}
                    {/* ========================= */}

                    <div style={{ ...cardStyle, marginTop: "16px", marginBottom: "16px" }}>
                        <div style={{ padding: "16px 18px" }}>
                            <div className="rfqd-info-grid">

                                <div>
                                    <span style={labelStyle}>Status</span>
                                    <div style={infoValueBoxStyle}>{renderStatusPill(rfq.status)}</div>
                                </div>

                                <div>
                                    <span style={labelStyle}>Supplier Status</span>
                                    <div style={infoValueBoxStyle}>{renderSupplierPill(rfq.supplier_status)}</div>
                                </div>

                                <div>
                                    <span style={labelStyle}>Closing Date</span>
                                    <div style={{ ...infoValueBoxStyle, ...valueStyle }}>
                                        {formatDateTime(rfq.closing_date)}
                                    </div>
                                </div>

                                <div>
                                    <span style={labelStyle}>Quotation</span>
                                    <div style={{ ...infoValueBoxStyle, ...valueStyle }}>
                                        {rfq.has_submitted ? "Submitted" : "Not Submitted"}
                                    </div>
                                </div>

                            </div>
                        </div>
                    </div>

                    {/* ========================= */}
                    {/* Tabs */}
                    {/* ========================= */}

                    <div style={tabBarStyle}>
                        <button style={tabBtnStyle(activeTab === "overview")} onClick={() => setActiveTab("overview")}>
                            Overview
                        </button>
                        <button style={tabBtnStyle(activeTab === "items")} onClick={() => setActiveTab("items")}>
                            Items ({items.length})
                        </button>
                        <button style={tabBtnStyle(activeTab === "requirements")} onClick={() => setActiveTab("requirements")}>
                            Requirements
                        </button>
                        <button style={tabBtnStyle(activeTab === "documents")} onClick={() => setActiveTab("documents")}>
                            Documents ({rfq.documents?.length || 0})
                        </button>
                    </div>

                    {/* ========================= */}
                    {/* Overview */}
                    {/* ========================= */}

                    {activeTab === "overview" && (
                        <>
                            <div style={{ ...cardStyle, marginBottom: "16px" }}>
                                <div style={cardHeaderStyle}>
                                    <h5 style={cardTitleStyle}>RFQ Information</h5>
                                </div>

                                <div style={{ padding: "16px 18px" }}>
                                    <div
                                        className="rfqd-two-col"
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
                                            <div style={valueStyle}>{formatDateTime(rfq.closing_date)}</div>
                                        </div>

                                        <div>
                                            <span style={labelStyle}>Invitation Status</span>
                                            <div>{renderSupplierPill(rfq.supplier_status)}</div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div style={{ ...cardStyle, marginBottom: "16px" }}>
                                <div style={cardHeaderStyle}>
                                    <h5 style={cardTitleStyle}>Procurement Description</h5>
                                </div>

                                <div style={{ padding: "16px 18px" }}>
                                    <div style={{ fontSize: "14px", color: "#3A3A3A", lineHeight: 1.6 }}>
                                        {rfq.description || "-"}
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    {/* ========================= */}
                    {/* Items */}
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
                                    {items.length} Items
                                </span>
                            </div>

                            <div className="table-responsive">
                                <table className="table align-middle mb-0">
                                    <thead>
                                        <tr style={{ backgroundColor: TABLE_RED }}>
                                            <th className={`${thClass} ps-3`} style={thStyle}>#</th>
                                            <th className={thClass} style={{ ...thStyle, whiteSpace: "normal" }}>Item Name</th>
                                            <th className={thClass} style={{ ...thStyle, whiteSpace: "normal" }}>Specifications</th>
                                            <th className={thClass} style={thStyle}>Unit</th>
                                            <th className={`${thClass} text-center`} style={thStyle}>Quantity</th>
                                            {!isConsolidatedRFQ && <th className={`${thClass} text-end`} style={thStyle}>Estimated Unit Cost</th>}
                                            {!isConsolidatedRFQ && <th className={`${thClass} text-end`} style={{ ...thStyle, paddingRight: "18px" }}>Estimated Total</th>}
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {items.map((item, index) => (
                                            <tr key={item.id}>
                                                <td className="ps-3">{index + 1}</td>

                                                <td className="fw-semibold" style={{ color: "#2B2B2B" }}>
                                                    {item.requested_item}
                                                </td>

                                                <td>{item.requested_specification}</td>

                                                <td>{item.unit}</td>

                                                <td className="text-center">{item.quantity}</td>

                                                {!isConsolidatedRFQ && <td className="text-end">
                                                    {formatCurrency(item.estimated_unit_cost)}
                                                </td>}

                                                {!isConsolidatedRFQ && <td className="text-end fw-bold" style={{ color: "#2B2B2B", paddingRight: "18px" }}>
                                                    {formatCurrency(
                                                        Number(item.estimated_unit_cost || 0) * Number(item.quantity || 0)
                                                    )}
                                                </td>}
                                            </tr>
                                        ))}
                                    </tbody>

                                    {!isConsolidatedRFQ && <tfoot>
                                        <tr style={{ borderTop: "2px solid #F0F0F0" }}>
                                            <td
                                                colSpan="6"
                                                style={{
                                                    padding: "16px 18px",
                                                    textAlign: "right",
                                                    fontWeight: 700,
                                                    fontSize: "14px",
                                                    color: TABLE_RED,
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
                                                    color: TABLE_RED,
                                                }}
                                            >
                                                {formatCurrency(grandTotal)}
                                            </td>
                                        </tr>
                                    </tfoot>}
                                </table>
                            </div>
                        </div>
                    )}

                    {/* ========================= */}
                    {/* Requirements */}
                    {/* ========================= */}

                    {activeTab === "requirements" && (
                        <div style={{ ...cardStyle, marginBottom: "16px" }}>
                            <div style={cardHeaderStyle}>
                                <h5 style={cardTitleStyle}>Requirements</h5>
                            </div>

                            {(!rfq.requirements || rfq.requirements.length === 0) ? (
                                <div style={{ textAlign: "center", padding: "48px 0", color: "#9A9A9A" }}>
                                    <ClipboardList size={36} strokeWidth={1.5} style={{ marginBottom: "12px" }} />
                                    <h6 style={{ fontWeight: 700, color: "#3A3A3A", marginBottom: "4px" }}>
                                        No requirements listed
                                    </h6>
                                    <p style={{ margin: 0, fontSize: "13px" }}>
                                        There are no additional requirements for this RFQ.
                                    </p>
                                </div>
                            ) : (
                                <div>
                                    {rfq.requirements.map((requirement, idx) => (
                                        <div
                                            key={requirement.id}
                                            style={{
                                                padding: "14px 18px",
                                                fontSize: "14px",
                                                color: "#2B2B2B",
                                                borderTop: idx === 0 ? "none" : `1px solid ${BORDER}`,
                                            }}
                                        >
                                            {requirement.name}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* ========================= */}
                    {/* Documents */}
                    {/* ========================= */}

                    {activeTab === "documents" && (
                        <div style={{ ...cardStyle, marginBottom: "16px" }}>
                            <div
                                style={{
                                    ...cardHeaderStyle,
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                }}
                            >
                                <h5 style={cardTitleStyle}>Documents</h5>
                                <span style={{ color: "#9A9A9A", fontSize: "12.5px", fontWeight: 600 }}>
                                    {rfq.documents?.length || 0} Files
                                </span>
                            </div>

                            {(!rfq.documents || rfq.documents.length === 0) ? (
                                <div style={{ textAlign: "center", padding: "48px 0", color: "#9A9A9A" }}>
                                    <FolderOpen size={36} strokeWidth={1.5} style={{ marginBottom: "12px" }} />
                                    <h6 style={{ fontWeight: 700, color: "#3A3A3A", marginBottom: "4px" }}>
                                        No documents attached
                                    </h6>
                                    <p style={{ margin: 0, fontSize: "13px" }}>
                                        No files were attached to this RFQ.
                                    </p>
                                </div>
                            ) : (
                                <div>
                                    {rfq.documents.map((document, idx) => (
                                        <div
                                            key={document.id}
                                            style={{
                                                padding: "14px 18px",
                                                borderTop: idx === 0 ? "none" : `1px solid ${BORDER}`,
                                                display: "flex",
                                                justifyContent: "space-between",
                                                alignItems: "center",
                                                gap: "12px",
                                                flexWrap: "wrap",
                                            }}
                                        >
                                            <div
                                                style={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                    gap: "10px",
                                                    color: "#2B2B2B",
                                                    fontSize: "14px",
                                                    fontWeight: 600,
                                                }}
                                            >
                                                <FileText size={16} color={CRIMSON} strokeWidth={2} />
                                                {document.file_name}
                                            </div>

                                            <a
                                                href={document.file_url}
                                                target="_blank"
                                                rel="noreferrer"
                                                style={outlineBtnStyle}
                                            >
                                                <Download size={13} strokeWidth={2} />
                                                Download
                                            </a>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </>
            )}
        </SupplierLayout>
    );
};

export default RFQDetails;
