import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    AlertCircle,
    CheckCircle2,
    ChevronLeft,
    Clock3,
    ExternalLink,
    FileText,
    Info,
    Loader2,
    XCircle,
} from "lucide-react";

import SupplierLayout from "../../layouts/SupplierLayout";

import AcceptPOModal from "../../components/supplier/modals/AcceptPOModal";
import RejectPOModal from "../../components/supplier/modals/RejectPOModal";

import {
    getSupplierPurchaseOrderDetails,
    acceptPurchaseOrder,
    rejectPurchaseOrder,
} from "../../services/purchaseOrderService";

const CRIMSON = "#7A1620";
const INK = "#2B2B2B";
const MUTED = "#777777";
const BORDER = "#E9E5E0";
const SOFT = "#FAF8F6";
const GREEN = "#1E8E4C";
const BLUE = "#1E6F86";

const fontFamily =
    "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";

const cardStyle = {
    backgroundColor: "#FFFFFF",
    border: `1px solid ${BORDER}`,
    borderRadius: "14px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.04)",
    overflow: "hidden",
};

const sectionHeaderStyle = {
    padding: "14px 18px",
    borderBottom: `1px solid ${BORDER}`,
};

const sectionTitleStyle = {
    margin: 0,
    color: CRIMSON,
    fontWeight: 700,
    fontSize: "15px",
    fontFamily,
};

const labelStyle = {
    display: "block",
    marginBottom: "4px",
    fontSize: "11px",
    fontWeight: 700,
    color: MUTED,
    textTransform: "uppercase",
    letterSpacing: "0.04em",
    fontFamily,
};

const valueStyle = {
    fontSize: "14px",
    fontWeight: 600,
    color: INK,
    fontFamily,
};

const softBoxStyle = {
    padding: "11px 12px",
    backgroundColor: SOFT,
    border: `1px solid ${BORDER}`,
    borderRadius: "9px",
};

const whiteBoxStyle = {
    ...softBoxStyle,
    backgroundColor: "#FFFFFF",
};

const primaryButton = {
    border: "none",
    borderRadius: "8px",
    backgroundColor: CRIMSON,
    color: "#FFFFFF",
    padding: "9px 15px",
    fontSize: "13px",
    fontWeight: 700,
    fontFamily,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "7px",
};

const secondaryButton = {
    border: `1px solid ${BORDER}`,
    borderRadius: "8px",
    backgroundColor: "#FFFFFF",
    color: INK,
    padding: "8px 14px",
    fontSize: "13px",
    fontWeight: 600,
    fontFamily,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "7px",
};

const backButtonStyle = {
    width: "36px",
    height: "36px",
    border: `1px solid ${BORDER}`,
    borderRadius: "8px",
    backgroundColor: "#FFFFFF",
    color: CRIMSON,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 0,
    flexShrink: 0,
};

const linkButtonStyle = {
    ...secondaryButton,
    color: CRIMSON,
    border: `1px solid ${CRIMSON}`,
    padding: "6px 12px",
    fontSize: "12px",
    fontWeight: 700,
    textDecoration: "none",
};

const thStyle = {
    backgroundColor: CRIMSON,
    color: "#FFFFFF",
    padding: "11px 14px",
};

const statusConfig = {
    ISSUED: { label: "Awaiting Your Response", bg: "#E0F3F8", color: BLUE },
    ACCEPTED: { label: "Accepted", bg: "#E3F6E8", color: GREEN },
    REJECTED: { label: "Rejected", bg: "#FCE6E6", color: "#C0392B" },
    CANCELLED: { label: "Cancelled", bg: "#F1F1F1", color: "#666666" },
    DRAFT: { label: "Draft", bg: "#F1F1F1", color: "#666666" },
};

const formatCurrency = (value) =>
    Number(value || 0).toLocaleString("en-PH", {
        style: "currency",
        currency: "PHP",
    });

const formatDateTime = (value) => {
    if (!value) return "-";

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "-";

    return date.toLocaleString("en-PH", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
};

const statusPill = (status) => {
    const config = statusConfig[status] || {
        label: String(status || "Unknown").replaceAll("_", " "),
        bg: "#F1F1F1",
        color: "#666666",
    };

    return (
        <span
            style={{
                display: "inline-flex",
                alignItems: "center",
                padding: "5px 11px",
                borderRadius: "20px",
                backgroundColor: config.bg,
                color: config.color,
                fontSize: "11px",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.02em",
                fontFamily,
            }}
        >
            {config.label}
        </span>
    );
};

const Field = ({ label, value, full = false }) => (
    <div style={full ? { gridColumn: "1 / -1" } : undefined}>
        <span style={labelStyle}>{label}</span>
        <div style={{ ...valueStyle, overflowWrap: "anywhere" }}>
            {value || "-"}
        </div>
    </div>
);

const SectionCard = ({ title, icon, right, children, style }) => (
    <div style={{ ...cardStyle, ...style }}>
        <div
            style={{
                ...sectionHeaderStyle,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "10px",
            }}
        >
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                {icon}
                <h5 style={sectionTitleStyle}>{title}</h5>
            </div>
            {right}
        </div>
        {children}
    </div>
);

const Panel = ({ bg, border, children, style }) => (
    <div
        style={{
            padding: "13px",
            borderRadius: "9px",
            backgroundColor: bg,
            border: `1px solid ${border}`,
            ...style,
        }}
    >
        {children}
    </div>
);

const TimelineItem = ({ done, tone = "default", title, meta }) => {
    const color = tone === "success" ? GREEN : tone === "danger" ? "#C0392B" : CRIMSON;
    const iconProps = {
        size: 17,
        style: { marginTop: "2px", flexShrink: 0 },
    };

    return (
        <div style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
            {done ? (
                tone === "danger" ? (
                    <XCircle {...iconProps} color={color} />
                ) : (
                    <CheckCircle2 {...iconProps} color={color} />
                )
            ) : (
                <Clock3 {...iconProps} color={MUTED} />
            )}

            <div>
                <div
                    style={{
                        fontSize: "13px",
                        fontWeight: 700,
                        color: INK,
                        fontFamily,
                    }}
                >
                    {title}
                </div>
                <div
                    style={{
                        fontSize: "12px",
                        color: MUTED,
                        marginTop: "2px",
                        fontFamily,
                    }}
                >
                    {meta}
                </div>
            </div>
        </div>
    );
};

const spinnerKeyframes = `
    @keyframes spin {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
    }
`;

const PurchaseOrderDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [purchaseOrder, setPurchaseOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");

    const [showAcceptModal, setShowAcceptModal] = useState(false);
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [acceptLoading, setAcceptLoading] = useState(false);
    const [rejectLoading, setRejectLoading] = useState(false);

    useEffect(() => {
        fetchPurchaseOrder();
    }, [id]);

    const fetchPurchaseOrder = async () => {
        try {
            setLoading(true);
            setErrorMessage("");

            const response = await getSupplierPurchaseOrderDetails(id);
            setPurchaseOrder(response?.data || null);
        } catch (error) {
            console.error(error);
            setPurchaseOrder(null);
            setErrorMessage(
                error?.response?.data?.message ||
                "Unable to load this Purchase Order."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleAcceptPO = async () => {
        try {
            setAcceptLoading(true);
            setErrorMessage("");

            await acceptPurchaseOrder(purchaseOrder.id);
            setShowAcceptModal(false);
            await fetchPurchaseOrder();
        } catch (error) {
            console.error(error);
            setErrorMessage(
                error?.response?.data?.message ||
                "Unable to accept this Purchase Order."
            );
        } finally {
            setAcceptLoading(false);
        }
    };

    const handleRejectPO = async ({ reason, remarks }) => {
        try {
            setRejectLoading(true);
            setErrorMessage("");

            await rejectPurchaseOrder(purchaseOrder.id, {
                remarks: `Reason: ${reason}\n\nRemarks: ${remarks}`,
            });

            setShowRejectModal(false);
            await fetchPurchaseOrder();
        } catch (error) {
            console.error(error);
            setErrorMessage(
                error?.response?.data?.message ||
                "Unable to reject this Purchase Order."
            );
        } finally {
            setRejectLoading(false);
        }
    };

    const BackButton = () => (
        <button
            type="button"
            onClick={() => navigate("/supplier/po")}
            style={backButtonStyle}
            aria-label="Back to Purchase Orders"
            title="Back"
        >
            <ChevronLeft size={20} color={CRIMSON} strokeWidth={2.5} />
        </button>
    );

    /* ---------- LOADING ---------- */
    if (loading) {
        return (
            <SupplierLayout>
                <div
                    style={{
                        minHeight: "55vh",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexDirection: "column",
                        gap: "10px",
                        color: MUTED,
                        fontFamily,
                    }}
                >
                    <Loader2
                        size={26}
                        color={CRIMSON}
                        style={{ animation: "spin 1s linear infinite" }}
                    />
                    Loading Purchase Order...
                </div>

                <style>{spinnerKeyframes}</style>
            </SupplierLayout>
        );
    }

    /* ---------- NOT FOUND / ERROR ---------- */
    if (!purchaseOrder) {
        return (
            <SupplierLayout>
                <div style={{ marginBottom: "18px" }}>
                    <BackButton />
                </div>

                <div
                    style={{
                        ...cardStyle,
                        padding: "24px",
                        textAlign: "center",
                    }}
                >
                    <AlertCircle size={34} color="#C0392B" />
                    <h5
                        style={{
                            margin: "12px 0 6px",
                            color: INK,
                            fontFamily,
                        }}
                    >
                        Unable to Load
                    </h5>
                    <p
                        style={{
                            margin: 0,
                            color: MUTED,
                            fontSize: "13px",
                            fontFamily,
                        }}
                    >
                        {errorMessage || "Purchase Order not found."}
                    </p>
                </div>
            </SupplierLayout>
        );
    }

    const items = purchaseOrder.items || [];
    const documents = purchaseOrder.documents || [];
    const isActionable = purchaseOrder.status === "ISSUED";
    const actionBusy = acceptLoading || rejectLoading;

    const quotationNumber = purchaseOrder.quotation_number;
    const quotationRemarks = purchaseOrder.quotation_remarks;
    const quotationFileUrl = purchaseOrder.quotation_file_url;

    return (
        <SupplierLayout>
            {/* PAGE TITLE */}
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    marginBottom: "18px",
                }}
            >
                <BackButton />

                <div>
                    <h4
                        style={{
                            margin: 0,
                            fontWeight: 700,
                            color: INK,
                            fontFamily,
                        }}
                    >
                        Purchase Order
                    </h4>

                    <div
                        style={{
                            marginTop: "2px",
                            fontSize: "12px",
                            color: MUTED,
                            fontFamily,
                        }}
                    >
                        Review your awarded Purchase Order and submit your
                        response.
                    </div>
                </div>
            </div>

            {errorMessage && (
                <div
                    className="alert d-flex align-items-start gap-2"
                    style={{
                        backgroundColor: "#FCE6E6",
                        border: "1px solid #F1C8C8",
                        color: "#A42B2B",
                        fontFamily,
                    }}
                >
                    <AlertCircle size={17} style={{ marginTop: "2px" }} />
                    <span>{errorMessage}</span>
                </div>
            )}

            {/* PO HEADER */}
            <div style={{ ...cardStyle, marginBottom: "16px" }}>
                <div
                    style={{
                        padding: "18px",
                        display: "flex",
                        justifyContent: "space-between",
                        gap: "16px",
                        alignItems: "flex-start",
                        flexWrap: "wrap",
                    }}
                >
                    <div>
                        <h3
                            style={{
                                margin: 0,
                                fontSize: "22px",
                                fontWeight: 700,
                                color: INK,
                                fontFamily,
                            }}
                        >
                            {purchaseOrder.po_number}
                        </h3>

                        <div
                            style={{
                                marginTop: "10px",
                                display: "flex",
                                flexDirection: "column",
                                gap: "4px",
                            }}
                        >
                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "16px",
                                    flexWrap: "wrap",
                                }}
                            >
                                <span style={{ ...valueStyle, color: MUTED }} title="RFQ Number">
                                    {purchaseOrder.rfq_number || "-"}
                                </span>
                                <span style={{ ...valueStyle, color: MUTED }} title="Purchase Request">
                                    {purchaseOrder.pr_number || "-"}
                                </span>
                            </div>

                            <span style={{ ...valueStyle, color: MUTED }} title="Generated">
                                {formatDateTime(purchaseOrder.created_at)}
                            </span>
                        </div>
                    </div>

                    <div
                        style={{
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "flex-end",
                            gap: "12px",
                        }}
                    >
                        {statusPill(purchaseOrder.status)}

                        {isActionable && (
                            <div
                                style={{
                                    display: "flex",
                                    gap: "8px",
                                    flexWrap: "wrap",
                                    justifyContent: "flex-end",
                                }}
                            >
                                <button
                                    type="button"
                                    onClick={() => setShowRejectModal(true)}
                                    disabled={actionBusy}
                                    style={{
                                        ...secondaryButton,
                                        opacity: actionBusy ? 0.55 : 1,
                                        cursor: actionBusy
                                            ? "not-allowed"
                                            : "pointer",
                                    }}
                                >
                                    <XCircle size={14} />
                                    Reject
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setShowAcceptModal(true)}
                                    disabled={actionBusy}
                                    style={{
                                        ...primaryButton,
                                        opacity: actionBusy ? 0.55 : 1,
                                        cursor: actionBusy
                                            ? "not-allowed"
                                            : "pointer",
                                    }}
                                >
                                    <CheckCircle2 size={14} />
                                    Accept Purchase Order
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* INFORMATION + SUMMARY */}
            <div
                className="protrack-po-grid"
                style={{
                    display: "grid",
                    gridTemplateColumns:
                        "minmax(0, 1.55fr) minmax(260px, 0.8fr)",
                    gap: "16px",
                    marginBottom: "16px",
                }}
            >
                <div style={cardStyle}>
                    <div style={sectionHeaderStyle}>
                        <h5 style={sectionTitleStyle}>
                            Purchase Order Information
                        </h5>
                    </div>

                    <div style={{ padding: "18px" }}>
                        <div
                            style={{
                                display: "grid",
                                gridTemplateColumns: "1fr 1fr",
                                gap: "16px",
                            }}
                        >
                            <Field label="Department" value={purchaseOrder.department} />
                            <Field label="Supplier" value={purchaseOrder.supplier} />
                            <Field label="Contact Person" value={purchaseOrder.supplier_contact} />
                            <Field label="Supplier Email" value={purchaseOrder.supplier_email} />
                            <Field label="RFQ Number" value={purchaseOrder.rfq_number} />
                            <Field label="Purchase Request" value={purchaseOrder.pr_number} />
                            <Field
                                label="Date Issued"
                                value={formatDateTime(purchaseOrder.issued_at)}
                                full
                            />
                        </div>
                    </div>
                </div>

                <div style={cardStyle}>
                    <div style={sectionHeaderStyle}>
                        <h5 style={sectionTitleStyle}>Order Summary</h5>
                    </div>

                    <div
                        style={{
                            padding: "14px",
                            display: "grid",
                            gap: "9px",
                        }}
                    >
                        <div style={whiteBoxStyle}>
                            <span style={labelStyle}>PO Amount</span>
                            <div
                                style={{
                                    ...valueStyle,
                                    color: CRIMSON,
                                    fontSize: "16px",
                                }}
                            >
                                {formatCurrency(purchaseOrder.amount)}
                            </div>
                        </div>

                        <div style={whiteBoxStyle}>
                            <span style={labelStyle}>Items</span>
                            <div style={valueStyle}>
                                {items.length}{" "}
                                {items.length === 1 ? "Item" : "Items"}
                            </div>
                        </div>

                        <div style={whiteBoxStyle}>
                            <span style={labelStyle}>Status</span>
                            {statusPill(purchaseOrder.status)}
                        </div>
                    </div>
                </div>
            </div>

            {/* AWARDED QUOTATION */}
            <SectionCard
                title="Awarded Quotation"
                style={{ marginBottom: "16px" }}
            >
                <div style={{ padding: "18px" }}>
                    <div
                        style={{
                            display: "grid",
                            gridTemplateColumns: "1fr 1fr auto",
                            gap: "16px",
                            alignItems: "center",
                        }}
                    >
                        <Field label="Quotation Number" value={quotationNumber} />
                        <Field
                            label="Amount"
                            value={formatCurrency(purchaseOrder.amount)}
                        />

                        {quotationFileUrl ? (
                            <a
                                href={quotationFileUrl}
                                target="_blank"
                                rel="noreferrer"
                                style={linkButtonStyle}
                            >
                                <FileText size={14} />
                                View Quotation
                            </a>
                        ) : (
                            <span />
                        )}
                    </div>

                    {quotationRemarks && (
                        <div style={{ marginTop: "16px" }}>
                            <span style={labelStyle}>
                                Supplier Quotation Remarks
                            </span>
                            <div
                                style={{
                                    ...softBoxStyle,
                                    padding: "12px 14px",
                                    color: INK,
                                    whiteSpace: "pre-line",
                                    fontSize: "12.5px",
                                    lineHeight: 1.55,
                                    fontFamily,
                                }}
                            >
                                {quotationRemarks}
                            </div>
                        </div>
                    )}
                </div>
            </SectionCard>

            {/* ORDER ITEMS */}
            <SectionCard
                title="Order Items"
                style={{ marginBottom: "16px" }}
                right={
                    <span
                        style={{
                            padding: "5px 10px",
                            borderRadius: "20px",
                            backgroundColor: SOFT,
                            border: `1px solid ${BORDER}`,
                            color: MUTED,
                            fontSize: "11px",
                            fontWeight: 700,
                            fontFamily,
                        }}
                    >
                        {items.length} {items.length === 1 ? "Item" : "Items"}
                    </span>
                }
            >
                {items.length === 0 ? (
                    <div
                        style={{
                            padding: "36px 18px",
                            textAlign: "center",
                            color: MUTED,
                            fontSize: "13px",
                            fontFamily,
                        }}
                    >
                        No awarded quotation items available.
                    </div>
                ) : (
                    <div className="table-responsive">
                        <table className="table align-middle mb-0">
                            <thead>
                                <tr>
                                    <th
                                        className="small text-uppercase"
                                        style={{ ...thStyle, minWidth: 180 }}
                                    >
                                        Awarded Product
                                    </th>
                                    <th
                                        className="small text-uppercase"
                                        style={{ ...thStyle, minWidth: 240 }}
                                    >
                                        Awarded Specifications
                                    </th>
                                    <th
                                        className="small text-uppercase"
                                        style={{ ...thStyle, minWidth: 200 }}
                                    >
                                        Requested Specification
                                    </th>
                                    <th
                                        className="small text-uppercase text-center"
                                        style={{ ...thStyle, minWidth: 90 }}
                                    >
                                        Qty
                                    </th>
                                    <th
                                        className="small text-uppercase text-end"
                                        style={{ ...thStyle, minWidth: 120 }}
                                    >
                                        Unit Price
                                    </th>
                                    <th
                                        className="small text-uppercase text-end"
                                        style={{ ...thStyle, minWidth: 125 }}
                                    >
                                        Line Total
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {items.map((item) => (
                                    <tr key={item.id}>
                                        <td style={{ padding: "12px 14px" }}>
                                            <div
                                                style={{
                                                    fontWeight: 600,
                                                    color: INK,
                                                    fontFamily,
                                                }}
                                            >
                                                {item.item_name || "-"}
                                            </div>
                                            {item.requested_item &&
                                                item.requested_item !==
                                                item.item_name && (
                                                    <div
                                                        style={{
                                                            marginTop: "3px",
                                                            fontSize: "12px",
                                                            color: MUTED,
                                                            fontFamily,
                                                        }}
                                                    >
                                                        Requested:{" "}
                                                        {item.requested_item}
                                                    </div>
                                                )}
                                        </td>
                                        <td
                                            style={{
                                                padding: "12px 14px",
                                                fontSize: "13px",
                                                color: "#4B4B4B",
                                                whiteSpace: "pre-line",
                                                lineHeight: 1.5,
                                                fontFamily,
                                            }}
                                        >
                                            {item.specifications || "-"}
                                        </td>
                                        <td
                                            style={{
                                                padding: "12px 14px",
                                                fontSize: "12.5px",
                                                color: MUTED,
                                                whiteSpace: "pre-line",
                                                lineHeight: 1.5,
                                                fontFamily,
                                            }}
                                        >
                                            {item.requested_specification ||
                                                "-"}
                                        </td>
                                        <td
                                            className="text-center"
                                            style={{
                                                padding: "12px 14px",
                                                fontFamily,
                                            }}
                                        >
                                            {item.quantity || "-"}{" "}
                                            {item.unit || ""}
                                        </td>
                                        <td
                                            className="text-end"
                                            style={{
                                                padding: "12px 14px",
                                                whiteSpace: "nowrap",
                                                fontFamily,
                                            }}
                                        >
                                            {formatCurrency(item.unit_price)}
                                        </td>
                                        <td
                                            className="text-end"
                                            style={{
                                                padding: "12px 14px",
                                                whiteSpace: "nowrap",
                                                fontWeight: 600,
                                                color: INK,
                                                fontFamily,
                                            }}
                                        >
                                            {formatCurrency(item.line_total)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>

                            <tfoot>
                                <tr>
                                    <td
                                        colSpan="5"
                                        className="text-end"
                                        style={{
                                            padding: "12px 14px",
                                            fontWeight: 700,
                                            color: INK,
                                            fontFamily,
                                        }}
                                    >
                                        Purchase Order Total
                                    </td>
                                    <td
                                        className="text-end"
                                        style={{
                                            padding: "12px 14px",
                                            fontWeight: 700,
                                            color: CRIMSON,
                                            whiteSpace: "nowrap",
                                            fontFamily,
                                        }}
                                    >
                                        {formatCurrency(purchaseOrder.amount)}
                                    </td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                )}
            </SectionCard>

            {/* SUPPLIER RESPONSE */}
            <SectionCard
                title="Supplier Response"
                icon={<FileText size={17} color={CRIMSON} />}
                style={{ marginBottom: "16px" }}
            >
                <div style={{ padding: "18px" }}>
                    <div
                        style={{
                            display: "grid",
                            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                            gap: "10px",
                            marginBottom: "18px",
                        }}
                    >
                        <div style={{ ...whiteBoxStyle, padding: "12px" }}>
                            <span style={labelStyle}>PO Status</span>
                            {statusPill(purchaseOrder.status)}
                        </div>

                        <div style={{ ...whiteBoxStyle, padding: "12px" }}>
                            <span style={labelStyle}>PO Amount</span>
                            <div style={valueStyle}>
                                {formatCurrency(purchaseOrder.amount)}
                            </div>
                        </div>
                    </div>

                    {isActionable && (
                        <Panel bg="#F2FAFD" border="#CFE9F0">
                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "8px",
                                    color: BLUE,
                                    fontWeight: 700,
                                    fontSize: "13px",
                                    fontFamily,
                                }}
                            >
                                <Info size={15} />
                                Review before responding
                            </div>
                            <div
                                style={{
                                    marginTop: "5px",
                                    color: MUTED,
                                    fontSize: "12.5px",
                                    lineHeight: 1.55,
                                    fontFamily,
                                }}
                            >
                                Verify the awarded products, specifications,
                                quantities, pricing, and Purchase Order amount
                                before choosing Accept or Reject.
                            </div>
                        </Panel>
                    )}

                    {purchaseOrder.status === "ACCEPTED" && (
                        <Panel bg="#F7FBF8" border="#CFE4D5">
                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "8px",
                                    color: GREEN,
                                    fontWeight: 700,
                                    fontSize: "13px",
                                    fontFamily,
                                }}
                            >
                                <CheckCircle2 size={15} />
                                Purchase Order accepted
                            </div>
                            <div
                                style={{
                                    marginTop: "5px",
                                    color: MUTED,
                                    fontSize: "12.5px",
                                    fontFamily,
                                }}
                            >
                                Your response has been recorded successfully.
                                No further action is required from you in the
                                current workflow.
                            </div>
                            <div
                                style={{
                                    marginTop: "6px",
                                    color: MUTED,
                                    fontSize: "12px",
                                    fontFamily,
                                }}
                            >
                                Accepted: {formatDateTime(purchaseOrder.accepted_at)}
                            </div>
                        </Panel>
                    )}

                    {purchaseOrder.status === "REJECTED" && (
                        <Panel bg="#FFF8F8" border="#F1C8C8">
                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "8px",
                                    color: "#C0392B",
                                    fontWeight: 700,
                                    fontSize: "13px",
                                    fontFamily,
                                }}
                            >
                                <XCircle size={15} />
                                Purchase Order rejected
                            </div>
                            <div
                                style={{
                                    marginTop: "5px",
                                    color: MUTED,
                                    fontSize: "12.5px",
                                    fontFamily,
                                }}
                            >
                                Your rejection has been recorded. No further
                                action is required from you in the current
                                workflow.
                            </div>
                            <div
                                style={{
                                    marginTop: "10px",
                                    padding: "11px 12px",
                                    borderRadius: "8px",
                                    backgroundColor: "#FFFFFF",
                                    border: "1px solid #F1C8C8",
                                    whiteSpace: "pre-line",
                                    fontSize: "12.5px",
                                    color: INK,
                                    lineHeight: 1.55,
                                    fontFamily,
                                }}
                            >
                                {purchaseOrder.rejection_remarks ||
                                    "No rejection remarks provided."}
                            </div>
                            <div
                                style={{
                                    marginTop: "6px",
                                    color: MUTED,
                                    fontSize: "12px",
                                    fontFamily,
                                }}
                            >
                                Rejected: {formatDateTime(purchaseOrder.rejected_at)}
                            </div>
                        </Panel>
                    )}

                    {purchaseOrder.status === "CANCELLED" && (
                        <Panel bg={SOFT} border={BORDER}>
                            <div
                                style={{
                                    fontWeight: 700,
                                    color: INK,
                                    fontSize: "13px",
                                    fontFamily,
                                }}
                            >
                                Purchase Order cancelled
                            </div>
                            <div
                                style={{
                                    marginTop: "5px",
                                    color: MUTED,
                                    fontSize: "12.5px",
                                    fontFamily,
                                }}
                            >
                                No further action is required.
                            </div>
                        </Panel>
                    )}

                    {purchaseOrder.status === "DRAFT" && (
                        <Panel bg="#FFF9F0" border="#F0DFC0">
                            <div
                                style={{
                                    fontWeight: 700,
                                    color: "#B8860B",
                                    fontSize: "13px",
                                    fontFamily,
                                }}
                            >
                                Purchase Order not yet issued
                            </div>
                            <div
                                style={{
                                    marginTop: "5px",
                                    color: MUTED,
                                    fontSize: "12.5px",
                                    fontFamily,
                                }}
                            >
                                The procurement office is still preparing this
                                Purchase Order. Supplier response is not yet
                                available.
                            </div>
                        </Panel>
                    )}
                </div>
            </SectionCard>

            {/* DOCUMENTS */}
            <SectionCard
                title="Documents"
                style={{ marginBottom: "16px" }}
                right={
                    <span
                        style={{
                            padding: "5px 10px",
                            borderRadius: "20px",
                            backgroundColor: SOFT,
                            border: `1px solid ${BORDER}`,
                            color: MUTED,
                            fontSize: "11px",
                            fontWeight: 700,
                            fontFamily,
                        }}
                    >
                        {documents.length}{" "}
                        {documents.length === 1 ? "File" : "Files"}
                    </span>
                }
            >
                {documents.length === 0 ? (
                    <div
                        style={{
                            padding: "36px 18px",
                            textAlign: "center",
                            color: MUTED,
                            fontSize: "13px",
                            fontFamily,
                        }}
                    >
                        No documents attached to this Purchase Order.
                    </div>
                ) : (
                    <div className="table-responsive">
                        <table className="table align-middle mb-0">
                            <thead>
                                <tr>
                                    <th className="small text-uppercase" style={thStyle}>
                                        Document
                                    </th>
                                    <th className="small text-uppercase" style={thStyle}>
                                        Reference
                                    </th>
                                    <th className="small text-uppercase" style={thStyle}>
                                        Uploaded
                                    </th>
                                    <th
                                        className="small text-uppercase text-end"
                                        style={thStyle}
                                    >
                                        Action
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {documents.map((doc) => (
                                    <tr key={doc.id}>
                                        <td
                                            style={{
                                                padding: "12px 14px",
                                                fontWeight: 600,
                                                color: INK,
                                                fontFamily,
                                            }}
                                        >
                                            {doc.document_type_display ||
                                                doc.document_type ||
                                                "Document"}
                                        </td>
                                        <td
                                            style={{
                                                padding: "12px 14px",
                                                fontSize: "13px",
                                                color: "#4B4B4B",
                                                fontFamily,
                                            }}
                                        >
                                            {doc.reference_number || "-"}
                                        </td>
                                        <td
                                            style={{
                                                padding: "12px 14px",
                                                fontSize: "13px",
                                                color: "#4B4B4B",
                                                fontFamily,
                                            }}
                                        >
                                            {formatDateTime(doc.uploaded_at)}
                                        </td>
                                        <td
                                            className="text-end"
                                            style={{ padding: "12px 14px" }}
                                        >
                                            {doc.file_url ? (
                                                <a
                                                    href={doc.file_url}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    style={linkButtonStyle}
                                                >
                                                    <ExternalLink size={13} />
                                                    View
                                                </a>
                                            ) : (
                                                "-"
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </SectionCard>

            {/* TIMELINE */}
            <SectionCard title="Order History" style={{ marginBottom: "16px" }}>
                <div style={{ padding: "18px" }}>
                    <div style={{ display: "grid", gap: "14px" }}>
                        <TimelineItem
                            done={Boolean(purchaseOrder.created_at)}
                            title="PO Generated"
                            meta={
                                purchaseOrder.created_at
                                    ? formatDateTime(purchaseOrder.created_at)
                                    : "Pending"
                            }
                        />

                        <TimelineItem
                            done={Boolean(purchaseOrder.issued_at)}
                            title="PO Issued"
                            meta={
                                purchaseOrder.issued_at
                                    ? formatDateTime(purchaseOrder.issued_at)
                                    : "Pending"
                            }
                        />

                        {purchaseOrder.status === "ACCEPTED" ? (
                            <TimelineItem
                                done
                                tone="success"
                                title="Supplier Accepted"
                                meta={formatDateTime(purchaseOrder.accepted_at)}
                            />
                        ) : purchaseOrder.status === "REJECTED" ? (
                            <TimelineItem
                                done
                                tone="danger"
                                title="Supplier Rejected"
                                meta={formatDateTime(purchaseOrder.rejected_at)}
                            />
                        ) : (
                            <TimelineItem
                                done={false}
                                title="Supplier Response"
                                meta="Pending"
                            />
                        )}
                    </div>
                </div>
            </SectionCard>

            <AcceptPOModal
                show={showAcceptModal}
                purchaseOrder={purchaseOrder}
                loading={acceptLoading}
                onClose={() => setShowAcceptModal(false)}
                onConfirm={handleAcceptPO}
            />

            <RejectPOModal
                show={showRejectModal}
                purchaseOrder={purchaseOrder}
                loading={rejectLoading}
                onClose={() => setShowRejectModal(false)}
                onConfirm={handleRejectPO}
            />

            <style>{`
                ${spinnerKeyframes}

                @media (max-width: 900px) {
                    .protrack-po-grid {
                        grid-template-columns: 1fr !important;
                    }
                }
            `}</style>
        </SupplierLayout>
    );
};

export default PurchaseOrderDetails;