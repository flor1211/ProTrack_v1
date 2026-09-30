import SupplierLayout from "../../../../layouts/SupplierLayout";
import { useState, useEffect } from "react";
import { useParams, useNavigate } from 'react-router-dom';

import {
    FileText,
    ClipboardList,
    FolderOpen,
    Send,
    Download,
} from "lucide-react";

import { getRFQDetails } from "../../../../services/supplierRFQService";

/* ---------- Design tokens (matches the Procurement Head RFQDetails design system) ---------- */
const CRIMSON = "#7A1620";
const TABLE_RED = "#8B0000";
const BORDER = "#F0F0F0";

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

/* Status badge color maps - same palette used across the supplier & procurement head portals */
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
            {status?.replaceAll("_", " ")}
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
            {label}
        </span>
    );
};

/* Tabs - underline style, matches the Procurement Head RFQDetails design system */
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

/* ---------- Responsive CSS ----------
   Handles breakpoints inline styles can't (media queries) without touching
   any logic, API calls, or state. Column percentages are always on (not
   viewport-gated) so the Items table sizes against its own container and
   can never overflow, whatever the surrounding layout looks like. */
const responsiveCss = `
.rfqd-header-row {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    flex-wrap: wrap;
    gap: 12px;
}
.rfqd-title-row {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
}

.rfqd-info-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 14px;
}
@media (max-width: 768px) {
    .rfqd-info-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
}
@media (max-width: 420px) {
    .rfqd-info-grid {
        grid-template-columns: 1fr;
    }
}

.rfqd-overview-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 14px;
}
@media (max-width: 768px) {
    .rfqd-overview-grid {
        grid-template-columns: 1fr;
    }
}

.rfqd-doc-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
}

/* ---------- Items table: fits its own container, never scrolls sideways ---------- */
.rfqd-table {
    table-layout: fixed;
    width: 100%;
}
.rfqd-col-no   { width: 6%; }
.rfqd-col-item { width: 17%; }
.rfqd-col-desc { width: 35%; }
.rfqd-col-qty  { width: 12%; }
.rfqd-col-unit { width: 12%; }
.rfqd-col-cost { width: 18%; }

.rfqd-table th {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}
.rfqd-table td {
    overflow-wrap: break-word;
}
.rfqd-table .rfqd-label-short {
    display: none;
}
.rfqd-table th:last-child,
.rfqd-table td:last-child {
    padding-right: 18px !important;
}

@media (max-width: 992px) {
    .rfqd-table th, .rfqd-table td {
        padding-left: 10px !important;
        padding-right: 10px !important;
        font-size: 0.82rem;
    }
    .rfqd-table th:last-child,
    .rfqd-table td:last-child {
        padding-right: 14px !important;
    }
}

@media (max-width: 768px) {
    .rfqd-col-no   { width: 8%; }
    .rfqd-col-item { width: 17%; }
    .rfqd-col-desc { width: 27%; }
    .rfqd-col-qty  { width: 15%; }
    .rfqd-col-unit { width: 15%; }
    .rfqd-col-cost { width: 18%; }

    .rfqd-table th, .rfqd-table td {
        padding-left: 6px !important;
        padding-right: 6px !important;
        font-size: 0.74rem;
    }
    .rfqd-table th:last-child,
    .rfqd-table td:last-child {
        padding-right: 10px !important;
    }
    .rfqd-table .rfqd-label-full {
        display: none;
    }
    .rfqd-table .rfqd-label-short {
        display: inline;
    }
}

@media (max-width: 480px) {
    .rfqd-col-no   { width: 9%; }
    .rfqd-col-item { width: 19%; }
    .rfqd-col-desc { width: 22%; }
    .rfqd-col-qty  { width: 17%; }
    .rfqd-col-unit { width: 17%; }
    .rfqd-col-cost { width: 16%; }

    .rfqd-table th, .rfqd-table td {
        padding-left: 4px !important;
        padding-right: 4px !important;
        font-size: 0.64rem;
    }
    .rfqd-table th:last-child,
    .rfqd-table td:last-child {
        padding-right: 8px !important;
    }
}
`;

const RFQDetails = () => {

    const navigate = useNavigate();

    const { rfqId } = useParams();
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('overview');
    const [rfq, setRFQ] = useState(null);

    useEffect(() => {
        loadRFQ();
    }, [])

    const loadRFQ = async () => {
        try {
            const response = await getRFQDetails(rfqId);
            console.log(response.data.data);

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

    return (
        <SupplierLayout>
            <style>{responsiveCss}</style>
            <div className="container-fluid p-0">

                {loading ? (
                    <div className="text-center py-5">
                        <div className="spinner-border" style={{ color: TABLE_RED }} />
                    </div>
                ) : rfq === null ? (
                    <div style={{ ...cardStyle, padding: "18px 20px", color: "#C0392B", fontWeight: 600, fontFamily }}>
                        RFQ not found.
                    </div>

                ) : (
                    <>
                        <nav className="mb-3" style={{ fontSize: "13px", color: "#8A8A8A", fontFamily }}>
                            RFQs <span style={{ margin: "0 6px" }}>/</span>
                            <span style={{ color: CRIMSON, fontWeight: 700 }}>{rfq.rfq_number}</span>
                        </nav>

                        {/* ========================= */}
                        {/* RFQ Header */}
                        {/* ========================= */}

                        <div style={cardStyle}>

                            <div style={{ padding: "18px 20px" }}>

                                <div className="rfqd-header-row">

                                    <div>

                                        <div className="rfqd-title-row" style={{ marginBottom: "6px" }}>
                                            <h3 style={{ fontWeight: 700, margin: 0, color: "#2B2B2B", fontSize: "22px", fontFamily }}>
                                                {rfq.title}
                                            </h3>
                                            {daysLeftPill(daysLeft)}
                                        </div>

                                        <p style={{ color: "#6B6B6B", fontSize: "14px", marginTop: 0, marginBottom: 0, fontFamily }}>
                                            {rfq.description}
                                        </p>

                                    </div>

                                    <button
                                        type="button"
                                        style={!submissionState.canSubmit ? primaryBtnDisabledStyle : primaryBtnStyle}
                                        disabled={!submissionState.canSubmit}
                                        title={submissionState.message}
                                        onClick={() =>
                                            navigate(
                                                `/supplier/rfqs/${rfq.id}/submit`
                                            )
                                        }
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

                        {/* ========================= */}
                        {/* Quick info grid */}
                        {/* ========================= */}

                        <div style={{ ...cardStyle, marginTop: "16px", marginBottom: "16px" }}>

                            <div style={{ padding: "16px 18px" }}>

                                <div className="rfqd-info-grid">

                                    <div>
                                        <span style={labelStyle}>Status</span>
                                        <div>{renderStatusPill(rfq.status)}</div>
                                    </div>

                                    <div>
                                        <span style={labelStyle}>Supplier Status</span>
                                        <div>{renderSupplierPill(rfq.supplier_status)}</div>
                                    </div>

                                    <div>
                                        <span style={labelStyle}>Closing Date</span>
                                        <div style={valueStyle}>{closingDate.toLocaleString()}</div>
                                    </div>

                                    <div>
                                        <span style={labelStyle}>Quotation</span>
                                        <div style={valueStyle}>
                                            {rfq.has_submitted ? "Submitted" : "Not Submitted"}
                                        </div>
                                    </div>

                                </div>

                            </div>

                        </div>

                        <div
                            style={{
                                ...cardStyle,
                                marginBottom: "16px",
                                borderColor: submissionState.canSubmit ? "#D9EBDD" : "#E9D0D3",
                                backgroundColor: submissionState.canSubmit ? "#F7FCF8" : "#FFF8F8",
                            }}
                        >
                            <div
                                style={{
                                    padding: "13px 16px",
                                    display: "flex",
                                    alignItems: "flex-start",
                                    gap: "10px",
                                }}
                            >
                                <div
                                    style={{
                                        width: "8px",
                                        height: "8px",
                                        borderRadius: "50%",
                                        backgroundColor: submissionState.canSubmit ? "#1E8E4C" : "#C0392B",
                                        marginTop: "5px",
                                        flexShrink: 0,
                                    }}
                                />
                                <div>
                                    <div style={{ fontSize: "13px", fontWeight: 700, color: "#2B2B2B", marginBottom: "2px" }}>
                                        {submissionState.title}
                                    </div>
                                    <div style={{ fontSize: "12.5px", color: "#6B6B6B", lineHeight: 1.5 }}>
                                        {submissionState.message}
                                    </div>
                                </div>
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
                                Items ({rfq.items?.length || 0})
                            </button>

                            <button
                                style={tabBtnStyle(activeTab === "requirements")}
                                onClick={() => setActiveTab("requirements")}
                            >
                                Requirements
                            </button>

                            <button
                                style={tabBtnStyle(activeTab === "documents")}
                                onClick={() => setActiveTab("documents")}
                            >
                                Documents ({rfq.documents?.length || 0})
                            </button>

                        </div>

                        {/* ========================= */}
                        {/* Tab content */}
                        {/* ========================= */}

                        {activeTab === "overview" && (

                            <div style={{ ...cardStyle, marginBottom: "16px" }}>

                                <div style={cardHeaderStyle}>
                                    <h5 style={cardTitleStyle}>Procurement Description</h5>
                                </div>

                                <div style={{ padding: "16px 18px" }}>

                                    <p style={{ fontSize: "14px", color: "#3A3A3A", marginBottom: "16px" }}>
                                        {rfq.description}
                                    </p>

                                    <div className="rfqd-overview-grid">

                                        <div>
                                            <span style={labelStyle}>RFQ Number</span>
                                            <div style={valueStyle}>{rfq.rfq_number}</div>
                                        </div>

                                        <div>
                                            <span style={labelStyle}>Invitation Status</span>
                                            <div>{renderSupplierPill(rfq.supplier_status)}</div>
                                        </div>

                                        <div>
                                            <span style={labelStyle}>Closing Date</span>
                                            <div style={valueStyle}>{closingDate.toLocaleString()}</div>
                                        </div>

                                    </div>

                                </div>

                            </div>

                        )}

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

                                <div>
                                    <table className="table align-middle mb-0 rfqd-table">
                                        <colgroup>
                                            <col className="rfqd-col-no" />
                                            <col className="rfqd-col-item" />
                                            <col className="rfqd-col-desc" />
                                            <col className="rfqd-col-qty" />
                                            <col className="rfqd-col-unit" />
                                            <col className="rfqd-col-cost" />
                                        </colgroup>

                                        <thead>
                                            <tr style={{ backgroundColor: TABLE_RED }}>
                                                <th className="text-uppercase small fw-semibold py-3 ps-3 text-white" style={{ backgroundColor: TABLE_RED }}>#</th>
                                                <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: TABLE_RED }}>Item</th>
                                                <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: TABLE_RED }}>Specifications</th>
                                                <th className="text-uppercase small fw-semibold py-3 text-white text-center" style={{ backgroundColor: TABLE_RED }}>Qty</th>
                                                <th className="text-uppercase small fw-semibold py-3 text-white text-center" style={{ backgroundColor: TABLE_RED }}>Unit</th>
                                                <th className="text-uppercase small fw-semibold py-3 text-white text-center" style={{ backgroundColor: TABLE_RED }}>
                                                    <span className="rfqd-label-full">Estimated Unit Cost</span>
                                                    <span className="rfqd-label-short">Unit Cost</span>
                                                </th>
                                            </tr>
                                        </thead>

                                        <tbody>

                                            {rfq.items.map((item, index) => (

                                                <tr key={item.id}>

                                                    <td className="ps-3">{index + 1}</td>

                                                    <td className="fw-semibold" style={{ color: "#2B2B2B" }}>
                                                        {item.requested_item}
                                                    </td>

                                                    <td>{item.requested_specification}</td>

                                                    <td className="text-center">{item.quantity}</td>

                                                    <td className="text-center">{item.unit}</td>

                                                    <td className="text-center fw-semibold" style={{ color: "#2B2B2B" }}>
                                                        ₱ {Number(item.estimated_unit_cost).toLocaleString()}
                                                    </td>

                                                </tr>

                                            ))}

                                        </tbody>
                                    </table>
                                </div>

                            </div>

                        )}

                        {activeTab === "requirements" && (

                            <div style={{ ...cardStyle, marginBottom: "16px" }}>

                                <div style={cardHeaderStyle}>
                                    <h5 style={cardTitleStyle}>Requirements</h5>
                                </div>

                                {(!rfq.requirements || rfq.requirements.length === 0) ? (

                                    <div style={{ textAlign: "center", padding: "48px 0", color: "#9A9A9A" }}>
                                        <ClipboardList size={36} strokeWidth={1.5} style={{ marginBottom: "12px" }} />
                                        <p style={{ margin: 0, fontSize: "13px" }}>No requirements listed for this RFQ.</p>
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

                        {activeTab === "documents" && (

                            <div style={{ ...cardStyle, marginBottom: "16px" }}>

                                <div style={cardHeaderStyle}>
                                    <h5 style={cardTitleStyle}>Documents</h5>
                                </div>

                                {(!rfq.documents || rfq.documents.length === 0) ? (

                                    <div style={{ textAlign: "center", padding: "48px 0", color: "#9A9A9A" }}>
                                        <FolderOpen size={36} strokeWidth={1.5} style={{ marginBottom: "12px" }} />
                                        <p style={{ margin: 0, fontSize: "13px" }}>No documents attached to this RFQ.</p>
                                    </div>

                                ) : (

                                    <div>
                                        {rfq.documents.map((document, idx) => (
                                            <a
                                                key={document.id}
                                                href={document.file_url}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="rfqd-doc-row"
                                                style={{
                                                    padding: "14px 18px",
                                                    borderTop: idx === 0 ? "none" : `1px solid ${BORDER}`,
                                                    textDecoration: "none",
                                                }}
                                            >
                                                <div style={{ display: "flex", alignItems: "center", gap: "10px", color: "#2B2B2B", fontSize: "14px", fontWeight: 600 }}>
                                                    <FileText size={16} color={CRIMSON} strokeWidth={2} />
                                                    {document.file_name}
                                                </div>

                                                <span style={outlineBtnStyle}>
                                                    <Download size={13} strokeWidth={2} />
                                                    Download
                                                </span>
                                            </a>
                                        ))}
                                    </div>

                                )}

                            </div>

                        )}
                    </>
                )}

            </div>
        </SupplierLayout>

    );

}

export default RFQDetails;