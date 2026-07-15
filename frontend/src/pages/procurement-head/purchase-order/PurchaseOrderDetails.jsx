import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import ProcurementHeadLayout from "../../../layouts/ProcurementHeadLayout";

import IssuePurchaseOrderModal from "../../../components/procurement/modals/IssuePurchaseOrderModal";

import {
    getPurchaseOrderDetails,
    issuePurchaseOrder,
} from "../../../services/purchaseOrderService";

/* ---------- Design tokens (exact match to EvaluationDetails.jsx) ---------- */
const CRIMSON = "#8B0000";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";
const fontFamily = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

const styles = {
    /* ---------- Header info card ---------- */
    headerCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: "14px",
        border: `1px solid ${BORDER}`,
        padding: "20px 22px",
        marginBottom: "16px",
    },
    infoLabel: {
        fontSize: "11px",
        fontWeight: 700,
        letterSpacing: "0.05em",
        color: MUTED,
        textTransform: "uppercase",
        margin: "0 0 4px 0",
        fontFamily,
    },
    infoValue: {
        fontSize: "14.5px",
        fontWeight: 700,
        color: INK,
        margin: 0,
        fontFamily,
    },

    /* ---------- Tabs ---------- */
    tabBar: {
        display: "flex",
        gap: "4px",
        borderBottom: `2px solid ${BORDER}`,
        marginBottom: "16px",
        flexWrap: "wrap",
    },
    tabBtn: (active) => ({
        border: "none",
        background: "none",
        padding: "10px 16px",
        fontSize: "14px",
        fontWeight: 600,
        fontFamily,
        color: active ? CRIMSON : MUTED,
        borderBottom: active ? `2px solid ${CRIMSON}` : "2px solid transparent",
        marginBottom: "-2px",
        cursor: "pointer",
    }),

    /* ---------- Section card ---------- */
    sectionCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: "14px",
        border: `1px solid ${BORDER}`,
        marginBottom: "16px",
        overflow: "hidden",
    },
    sectionHeader: {
        padding: "14px 20px",
        borderBottom: `1px solid ${BORDER}`,
        fontWeight: 700,
        color: CRIMSON,
        fontFamily,
        fontSize: "15px",
    },
    sectionBody: {
        padding: "20px",
    },

    actionBtn: {
        border: "none",
        borderRadius: "6px",
        padding: "0.35rem 1.0rem",
        fontSize: "0.8rem",
        fontWeight: 600,
        color: "#FFFFFF",
        backgroundColor: CRIMSON,
        whiteSpace: "nowrap",
        cursor: "pointer",
        fontFamily,
    },
    actionBtnDisabled: {
        border: "none",
        borderRadius: "6px",
        padding: "0.35rem 1.0rem",
        fontSize: "0.8rem",
        fontWeight: 600,
        color: "#8A8A8A",
        backgroundColor: "#EAEAEA",
        whiteSpace: "nowrap",
        cursor: "not-allowed",
        fontFamily,
    },
};

/* ---------- Icons (exact match to EvaluationDetails.jsx) ---------- */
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

/* ---------- Badge helper (pastel pills, same pattern as EvaluationDetails.jsx) ---------- */
const poStatusBadge = (status) => {
    switch (status) {
        case "DRAFT":
            return { label: "Draft", bg: "#EAEAEA", color: "#555555" };
        case "ISSUED":
            return { label: "Issued", bg: "#E3F0FF", color: "#1560BD" };
        case "ACCEPTED":
            return { label: "Accepted", bg: "#E3F0FF", color: "#1560BD" };
        case "DELIVERED":
            return { label: "Delivered", bg: "#FFF3CD", color: "#8A6D00" };
        case "RECEIVED":
            return { label: "Received", bg: "#E6F4EA", color: "#1E7E34" };
        case "COMPLETED":
            return { label: "Completed", bg: "#EAEAEA", color: "#1A1A1A" };
        case "CANCELLED":
            return { label: "Cancelled", bg: "#FDEAEA", color: "#B00020" };
        default:
            return { label: status ? status.replaceAll("_", " ") : "-", bg: "#EAEAEA", color: "#555555" };
    }
};

const PurchaseOrderDetails = () => {

    const { id } = useParams();
    const navigate = useNavigate();

    const [purchaseOrder, setPurchaseOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("overview");

    const [showIssueModal, setShowIssueModal] = useState(false);
    const [issuing, setIssuing] = useState(false);

    useEffect(() => {
        fetchPurchaseOrder();
    }, [id]);

    const fetchPurchaseOrder = async () => {
        try {
            const response = await getPurchaseOrderDetails(id);
            setPurchaseOrder(response.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (value) =>
        `₱${Number(value || 0).toLocaleString("en-PH", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })}`;

    const handleIssuePurchaseOrder = async () => {
        try {
            setIssuing(true);
            await issuePurchaseOrder(id);
            await fetchPurchaseOrder();
            setShowIssueModal(false);
        } catch (error) {
            console.error(error);
            alert(
                error?.response?.data?.message ||
                "Failed to issue Purchase Order."
            );
        } finally {
            setIssuing(false);
        }
    };

    if (loading) {
        return (
            <ProcurementHeadLayout>
                <div className="d-flex align-items-center gap-3 mb-4">
                    <BackButton onClick={() => navigate("/head/po")} />
                    <div>
                        <h4 className="mb-0 fw-bold" style={{ fontSize: "1.4rem", color: "#1F2329", fontFamily }}>
                            Purchase Order
                        </h4>
                        <p className="mb-0 text-muted" style={{ fontSize: "0.88rem", fontFamily }}>
                            Track the full life cycle of this procurement request.
                        </p>
                    </div>
                </div>

                <div className="text-center py-5">
                    <div className="spinner-border" style={{ color: "#8B0000" }} />
                </div>
            </ProcurementHeadLayout>
        );
    }

    if (!purchaseOrder) {
        return (
            <ProcurementHeadLayout>
                <div className="d-flex align-items-center gap-3 mb-4">
                    <BackButton onClick={() => navigate("/head/po")} />
                    <div>
                        <h4 className="mb-0 fw-bold" style={{ fontSize: "1.4rem", color: "#1F2329", fontFamily }}>
                            Purchase Order
                        </h4>
                    </div>
                </div>
                <div style={styles.sectionCard}>
                    <div className="text-center py-5" style={{ fontFamily, color: MUTED }}>
                        Purchase Order not found.
                    </div>
                </div>
            </ProcurementHeadLayout>
        );
    }

    const badge = poStatusBadge(purchaseOrder.status);
    const items = purchaseOrder.items || [];
    const documents = purchaseOrder.documents || [];
    const timeline = purchaseOrder.timeline || {};

    return (
        <ProcurementHeadLayout>
            <div className="d-flex align-items-center gap-3 mb-4">
                <BackButton onClick={() => navigate("/head/po")} />
                <div>
                    <h4 className="mb-0 fw-bold" style={{ fontSize: "1.4rem", color: "#1F2329", fontFamily }}>
                        Purchase Order
                    </h4>
                    <p className="mb-0 text-muted" style={{ fontSize: "0.88rem", fontFamily }}>
                        Track the full life cycle of this procurement request.
                    </p>
                </div>
            </div>

            {/* PO header card */}
            <div style={styles.headerCard}>

                <div className="d-flex justify-content-between align-items-start flex-wrap" style={{ gap: "10px" }}>
                    <div>
                        <div className="d-flex align-items-center mb-2" style={{ gap: "10px" }}>
                            <h4 style={{ fontWeight: 800, color: INK, margin: 0, fontFamily }}>
                                {purchaseOrder.po_number}
                            </h4>

                            <span
                                className="badge rounded-pill px-3 py-2"
                                style={{
                                    backgroundColor: badge.bg,
                                    color: badge.color,
                                    fontWeight: 600,
                                    fontSize: "0.75rem",
                                }}
                            >
                                {badge.label}
                            </span>
                        </div>

                        <p style={{ color: MUTED, margin: 0, fontFamily, fontSize: "14px" }}>
                            Purchase Order Information
                        </p>
                    </div>
                </div>

            </div>

            {/* Tabs */}
            <div style={styles.tabBar}>

                <button
                    style={styles.tabBtn(activeTab === "overview")}
                    onClick={() => setActiveTab("overview")}
                >
                    Overview
                </button>

                <button
                    style={styles.tabBtn(activeTab === "items")}
                    onClick={() => setActiveTab("items")}
                >
                    Items
                </button>

                <button
                    style={styles.tabBtn(activeTab === "documents")}
                    onClick={() => setActiveTab("documents")}
                >
                    Documents
                </button>

                <button
                    style={styles.tabBtn(activeTab === "timeline")}
                    onClick={() => setActiveTab("timeline")}
                >
                    Timeline
                </button>

            </div>

            {activeTab === "overview" && (

                <>
                    {/* Purchase Order Information */}
                    <div style={styles.sectionCard}>

                        <div style={styles.sectionHeader}>Purchase Order Information</div>

                        <div style={styles.sectionBody}>

                            <div className="row g-4">

                                <div className="col-md-6">
                                    <p style={styles.infoLabel}>RFQ Number</p>
                                    <p style={styles.infoValue}>{purchaseOrder.rfq_number || "-"}</p>
                                </div>

                                <div className="col-md-6">
                                    <p style={styles.infoLabel}>Purchase Request</p>
                                    <p style={styles.infoValue}>{purchaseOrder.pr_number || "-"}</p>
                                </div>

                                <div className="col-md-6">
                                    <p style={styles.infoLabel}>Department</p>
                                    <p style={{ ...styles.infoValue, fontWeight: 500 }}>{purchaseOrder.department || "-"}</p>
                                </div>

                                <div className="col-md-6">
                                    <p style={styles.infoLabel}>Amount</p>
                                    <p style={styles.infoValue}>{formatCurrency(purchaseOrder.amount)}</p>
                                </div>

                                <div className="col-md-6">
                                    <p style={styles.infoLabel}>Purchase Order Status</p>
                                    <span
                                        className="badge rounded-pill px-3 py-2"
                                        style={{
                                            backgroundColor: badge.bg,
                                            color: badge.color,
                                            fontWeight: 600,
                                            fontSize: "0.75rem",
                                        }}
                                    >
                                        {badge.label}
                                    </span>
                                </div>

                                <div className="col-md-6">
                                    <p style={styles.infoLabel}>Delivery Receipt Number</p>
                                    <p style={{ ...styles.infoValue, fontWeight: 500 }}>{purchaseOrder.delivery_receipt_number || "-"}</p>
                                </div>

                            </div>

                        </div>

                    </div>

                    {/* Supplier Information */}
                    <div style={styles.sectionCard}>

                        <div style={styles.sectionHeader}>Supplier Information</div>

                        <div style={styles.sectionBody}>

                            <div className="row g-4">

                                <div className="col-md-6">
                                    <p style={styles.infoLabel}>Supplier</p>
                                    <p style={{ ...styles.infoValue, fontWeight: 500 }}>{purchaseOrder.supplier || "-"}</p>
                                </div>

                                <div className="col-md-6">
                                    <p style={styles.infoLabel}>Contact Person</p>
                                    <p style={{ ...styles.infoValue, fontWeight: 500 }}>{purchaseOrder.supplier_contact || "-"}</p>
                                </div>

                                <div className="col-md-6">
                                    <p style={styles.infoLabel}>Supplier Email</p>
                                    <p style={{ ...styles.infoValue, fontWeight: 500 }}>{purchaseOrder.supplier_email || "-"}</p>
                                </div>

                                <div className="col-md-6">
                                    <p style={styles.infoLabel}>Inspection Remarks</p>
                                    <p style={{ ...styles.infoValue, fontWeight: 500 }}>{purchaseOrder.inspection_remarks || "-"}</p>
                                </div>

                            </div>

                        </div>

                    </div>
                </>

            )}

            {activeTab === "items" && (

                <div style={styles.sectionCard}>

                    <div style={styles.sectionHeader}>Items</div>

                    <div className="table-responsive">

                        <table className="table align-middle mb-0">

                            <thead>

                                <tr style={{ backgroundColor: "#8B0000" }}>

                                    <th className="text-uppercase small fw-semibold py-3 ps-3 text-white" style={{ backgroundColor: "#8B0000" }}>Item</th>

                                    <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000" }}>Specification</th>

                                    <th className="text-uppercase small fw-semibold py-3 text-white text-center" style={{ backgroundColor: "#8B0000" }}>Qty</th>

                                    <th className="text-uppercase small fw-semibold py-3 text-white text-center" style={{ backgroundColor: "#8B0000" }}>Unit</th>

                                    <th className="text-uppercase small fw-semibold py-3 text-white text-center" style={{ backgroundColor: "#8B0000" }}>Unit Cost</th>

                                    <th className="text-uppercase small fw-semibold py-3 pe-3 text-white text-center" style={{ backgroundColor: "#8B0000" }}>Total</th>

                                </tr>

                            </thead>

                            <tbody>

                                {items.length > 0 ? (

                                    items.map((item) => (

                                        <tr key={item.id}>

                                            <td className="ps-3 fw-semibold">{item.item_name}</td>

                                            <td>{item.specification}</td>

                                            <td className="text-center">{item.quantity}</td>

                                            <td className="text-center">{item.unit}</td>

                                            <td className="text-center">{formatCurrency(item.unit_cost)}</td>

                                            <td className="text-center fw-semibold pe-3">{formatCurrency(item.estimated_total)}</td>

                                        </tr>

                                    ))

                                ) : (

                                    <tr>
                                        <td colSpan="6" className="text-center py-4 text-muted">
                                            No items available.
                                        </td>
                                    </tr>

                                )}

                            </tbody>

                        </table>

                    </div>

                </div>

            )}

            {activeTab === "documents" && (

                <div style={styles.sectionCard}>

                    <div style={styles.sectionHeader}>Documents</div>

                    <div style={styles.sectionBody}>

                        <div className="row g-3">

                            {[
                                "DELIVERY_RECEIPT",
                                "INSPECTION_REPORT",
                                "ACCEPTANCE_REPORT",
                                "INVOICE",
                                "OFFICIAL_RECEIPT",
                                "WARRANTY",
                                "OTHER",
                            ].map((type) => {

                                const document = documents.find((doc) => doc.document_type === type);

                                return (

                                    <div className="col-md-6" key={type}>

                                        <div className="rounded-3 h-100" style={{ border: `1px solid ${BORDER}`, backgroundColor: "#fff" }}>

                                            <div className="p-3">

                                                <div className="d-flex justify-content-between align-items-start gap-3 mb-3">

                                                    <p style={{ ...styles.infoValue, margin: 0 }}>
                                                        {type.replaceAll("_", " ")}
                                                    </p>

                                                    <span
                                                        className="badge rounded-pill px-3 py-2"
                                                        style={{
                                                            backgroundColor: document ? "#E6F4EA" : "#EAEAEA",
                                                            color: document ? "#1E7E34" : "#555555",
                                                            fontWeight: 600,
                                                            fontSize: "0.7rem",
                                                        }}
                                                    >
                                                        {document ? "Uploaded" : "Pending"}
                                                    </span>

                                                </div>

                                                {document ? (

                                                    <>
                                                        <p style={styles.infoLabel}>Uploaded</p>
                                                        <p style={{ ...styles.infoValue, fontWeight: 500, marginBottom: "12px" }}>
                                                            {new Date(document.uploaded_at).toLocaleString()}
                                                        </p>

                                                        {document.remarks && (
                                                            <>
                                                                <p style={styles.infoLabel}>Remarks</p>
                                                                <p style={{ ...styles.infoValue, fontWeight: 500, marginBottom: "12px" }}>
                                                                    {document.remarks}
                                                                </p>
                                                            </>
                                                        )}

                                                        <a
                                                            href={document.file_url}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            style={{
                                                                display: "inline-block",
                                                                border: `1px solid ${CRIMSON}`,
                                                                color: CRIMSON,
                                                                backgroundColor: "#fff",
                                                                borderRadius: "6px",
                                                                fontWeight: 600,
                                                                fontFamily,
                                                                fontSize: "0.8rem",
                                                                padding: "0.35rem 1.0rem",
                                                                textDecoration: "none",
                                                            }}
                                                        >
                                                            View Document
                                                        </a>
                                                    </>

                                                ) : (

                                                    <div className="text-center py-3">
                                                        <p className="text-muted mb-0" style={{ fontFamily, fontSize: "13px" }}>No document uploaded.</p>
                                                    </div>

                                                )}

                                            </div>

                                        </div>

                                    </div>

                                );

                            })}

                        </div>

                    </div>

                </div>

            )}

            {activeTab === "timeline" && (

                <div style={styles.sectionCard}>

                    <div style={styles.sectionHeader}>Timeline</div>

                    <div style={styles.sectionBody}>

                        {[
                            { label: "Purchase Order Generated", date: purchaseOrder.created_at },
                            { label: "Purchase Order Issued", date: timeline.issued_at },
                            { label: "Supplier Accepted", date: timeline.accepted_at },
                            { label: "Items Delivered", date: timeline.delivered_at },
                            { label: "Department Received", date: timeline.received_at },
                            { label: "Procurement Completed", date: timeline.completed_at },
                        ].map((step, index, array) => (

                            <div key={step.label} className="d-flex align-items-start position-relative pb-4">

                                <div className="me-3 d-flex flex-column align-items-center">

                                    <div
                                        className="rounded-circle d-flex align-items-center justify-content-center"
                                        style={{
                                            width: 36,
                                            height: 36,
                                            backgroundColor: step.date ? "#E6F4EA" : "#EAEAEA",
                                            border: step.date ? "none" : "1px solid #D1D5DB",
                                            flexShrink: 0,
                                        }}
                                    >
                                        {step.date ? (
                                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <path d="M5 12.5l4.5 4.5L19 7" stroke="#1E7E34" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                                            </svg>
                                        ) : (
                                            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <circle cx="12" cy="12" r="9" stroke="#B0B0B0" strokeWidth="2" />
                                            </svg>
                                        )}
                                    </div>

                                    {index !== array.length - 1 && (
                                        <div style={{ width: 2, height: 45, backgroundColor: BORDER }} />
                                    )}

                                </div>

                                <div>
                                    <p style={{ ...styles.infoValue, marginBottom: "2px" }}>
                                        {step.label}
                                    </p>
                                    {step.date ? (
                                        <p style={{ ...styles.infoLabel, color: "#1E7E34", margin: 0, textTransform: "none", letterSpacing: 0, fontWeight: 600 }}>
                                            {new Date(step.date).toLocaleString()}
                                        </p>
                                    ) : (
                                        <p style={{ ...styles.infoLabel, margin: 0, textTransform: "none", letterSpacing: 0 }}>
                                            Pending
                                        </p>
                                    )}
                                </div>

                            </div>

                        ))}

                    </div>

                </div>

            )}

            {/* Next Action */}
            <div style={styles.sectionCard}>

                <div style={styles.sectionHeader}>Next Action</div>

                <div style={styles.sectionBody}>

                    <div className="d-flex flex-column flex-lg-row justify-content-between align-items-start gap-3">

                        <p style={{ ...styles.infoValue, fontWeight: 500, margin: 0 }}>
                            {purchaseOrder.status === "DRAFT" && "Review the Purchase Order before issuing it to the supplier."}
                            {purchaseOrder.status === "ISSUED" && "Purchase Order has been issued. Waiting for supplier acceptance."}
                            {purchaseOrder.status === "ACCEPTED" && "Supplier accepted the Purchase Order. Waiting for delivery."}
                            {purchaseOrder.status === "DELIVERED" && "Items delivered. Waiting for receiving and inspection."}
                            {purchaseOrder.status === "RECEIVED" && "Items received successfully. Complete the Purchase Order."}
                            {purchaseOrder.status === "COMPLETED" && "Purchase Order has been completed."}
                        </p>

                        <div>
                            {purchaseOrder.status === "DRAFT" && (
                                <button
                                    type="button"
                                    style={styles.actionBtn}
                                    onClick={() => setShowIssueModal(true)}
                                    disabled={issuing}
                                >
                                    {issuing ? "Issuing..." : "Issue Purchase Order"}
                                </button>
                            )}

                            {purchaseOrder.status === "ISSUED" && (
                                <button type="button" style={styles.actionBtnDisabled} disabled>
                                    Waiting for Supplier Acceptance
                                </button>
                            )}

                            {purchaseOrder.status === "ACCEPTED" && (
                                <button type="button" style={styles.actionBtnDisabled} disabled>
                                    Supplier Preparing Delivery
                                </button>
                            )}

                            {purchaseOrder.status === "DELIVERED" && (
                                <button type="button" style={styles.actionBtnDisabled} disabled>
                                    Waiting for Department Receiving
                                </button>
                            )}

                            {purchaseOrder.status === "RECEIVED" && (
                                <button type="button" style={styles.actionBtn}>
                                    Complete Purchase Order
                                </button>
                            )}

                            {purchaseOrder.status === "COMPLETED" && (
                                <button type="button" style={styles.actionBtnDisabled} disabled>
                                    Purchase Order Completed
                                </button>
                            )}
                        </div>

                    </div>

                </div>

            </div>

            <IssuePurchaseOrderModal
                show={showIssueModal}
                purchaseOrder={purchaseOrder}
                onClose={() => setShowIssueModal(false)}
                onConfirm={handleIssuePurchaseOrder}
            />

        </ProcurementHeadLayout>
    );
};

export default PurchaseOrderDetails;