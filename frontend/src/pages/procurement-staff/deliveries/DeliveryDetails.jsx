import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

import ProcurementLayout from "../../../layouts/ProcurementStaffLayout";
import PageHeader from "../../../components/procurement/ProcurementPageHeader";

import ReceiveDeliveryModal from "../../../components/procurement/deliveries/ReceiveDeliveryModal";
import UploadInspectionReportModal from "../../../components/procurement/deliveries/UploadInspectionReportModal";

import { uploadFile } from "../../../services/uploadService";

import { getDeliveryDetails, uploadPurchaseOrderDocument } from "../../../services/deliveryService";

/* ---------- Design tokens (matches FiscalYearDetails) ---------- */
const CRIMSON = "#8B0000";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";
const fontFamily = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

const styles = {
    cardGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(3, 1fr)",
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
};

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

/* ---------- Icons ---------- */
const IconBox = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z" stroke="#8B0000" strokeWidth="1.7" strokeLinejoin="round"/>
        <path d="M4.5 7.5L12 12l7.5-4.5M12 12v9" stroke="#8B0000" strokeWidth="1.7" strokeLinejoin="round"/>
    </svg>
);

const IconLayers = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 3l9 5-9 5-9-5 9-5z" stroke="#8B0000" strokeWidth="1.7" strokeLinejoin="round"/>
        <path d="M3 12l9 5 9-5M3 16.5l9 5 9-5" stroke="#8B0000" strokeWidth="1.7" strokeLinejoin="round"/>
    </svg>
);

const IconDocument = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M7 3h7l4 4v14a1 1 0 01-1 1H7a1 1 0 01-1-1V4a1 1 0 011-1z" stroke="#8B0000" strokeWidth="1.7" strokeLinejoin="round"/>
        <path d="M14 3v4h4" stroke="#8B0000" strokeWidth="1.7" strokeLinejoin="round"/>
        <path d="M9 12h6M9 16h6" stroke="#8B0000" strokeWidth="1.7" strokeLinecap="round"/>
    </svg>
);

const statusBadge = (status) => {
    if (status === "DELIVERED") {
        return { label: "Delivered", bg: "#E6F4EA", color: "#1E7E34" };
    }
    if (status === "RECEIVED" || status === "COMPLETED") {
        return { label: status.replaceAll("_", " "), bg: "#E6F4EA", color: "#1E7E34" };
    }
    return { label: status.replaceAll("_", " "), bg: "#FFF3CD", color: "#8A6D00" };
};

const DeliveryDetails = () => {

    const { id } = useParams();
    const navigate = useNavigate();
    const [delivery, setDelivery] = useState(null);
    const [loading, setLoading] = useState(true);
    const [inspectionLoading, setInspectionLoading] = useState(false);
    const [showInspectionModal, setShowInspectionModal] = useState(false)
    const [showReceiveModal, setShowReceiveModal] = useState(false);

    const fetchDelivery = async () => {
        try {
            setLoading(true);
            const response = await getDeliveryDetails(id);
            setDelivery(response.data.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDelivery();
    }, [id]);

    const hasInspectionReport = delivery?.documents?.some(
        (doc) => doc.document_type === "INSPECTION_REPORT"
    );

    const handleUploadInspectionReport = async ({
        referenceNumber,
        file,
        remarks,
    }) => {

        try {
            setInspectionLoading(true);
            const fileUrl = await uploadFile(
                file,
                "inspection_reports"
            );
            await uploadPurchaseOrderDocument(
                delivery.id,
                {
                    document_type: "INSPECTION_REPORT",
                    reference_number: referenceNumber,
                    file_url: fileUrl,
                    remarks,
                }
            );
            alert("Inspection Report uploaded successfully.");
            setShowInspectionModal(false);
            await fetchDelivery();

        } catch (error) {
            console.error(error);
            alert(
                error.response?.data?.message ||
                "Unable to upload Inspection Report."
            );
        } finally {
            setInspectionLoading(false);
        }

    };

    if (loading) {

        return (

            <ProcurementLayout>

                <div className="d-flex align-items-center gap-3 mb-4">
                    <BackButton onClick={() => navigate(-1)} />
                    <div>
                        <h4 className="mb-0 fw-bold" style={{ fontSize: "1.4rem", color: "#1F2329", fontFamily }}>
                            Delivery Details
                        </h4>
                        <p className="mb-0 text-muted" style={{ fontSize: "0.88rem", fontFamily }}>
                            Loading...
                        </p>
                    </div>
                </div>

                <div className="border rounded">
                    <div className="text-center py-5">
                        <div className="spinner-border" style={{ color: "#8B0000" }} />
                    </div>
                </div>

            </ProcurementLayout>

        );
    }

    if (!delivery) {
        return (
            <ProcurementLayout>

                <div className="d-flex align-items-center gap-3 mb-4">
                    <BackButton onClick={() => navigate(-1)} />
                    <div>
                        <h4 className="mb-0 fw-bold" style={{ fontSize: "1.4rem", color: "#1F2329", fontFamily }}>
                            Delivery Details
                        </h4>
                        <p className="mb-0 text-muted" style={{ fontSize: "0.88rem", fontFamily }}>
                            Review supplier delivery before receiving.
                        </p>
                    </div>
                </div>

                <div className="border rounded">
                    <div className="text-center py-5">
                        <p className="mb-0 text-muted">No delivery found.</p>
                    </div>
                </div>

            </ProcurementLayout>
        );
    }

    const badge = statusBadge(delivery.status);
    const totalItems = delivery.items?.length ?? 0;
    const totalQuantity = delivery.items?.reduce((sum, item) => sum + Number(item.quantity || 0), 0) ?? 0;
    const totalDocuments = delivery.documents?.length ?? 0;

    return (

        <ProcurementLayout>

            <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">

                <div className="d-flex align-items-center gap-3">
                    <BackButton onClick={() => navigate(-1)} />
                    <div>
                        <h4 className="mb-0 fw-bold" style={{ fontSize: "1.4rem", color: "#1F2329", fontFamily }}>
                            {delivery.po_number}
                        </h4>
                        <p className="mb-0 text-muted" style={{ fontSize: "0.88rem", fontFamily }}>
                            Review supplier delivery before receiving.
                        </p>
                    </div>
                </div>

                <div className="d-flex align-items-center gap-2">

                    {delivery.status === "DELIVERED" && (
                        <>
                            <button
                                className="btn"
                                onClick={() => setShowInspectionModal(true)}
                                style={{
                                    border: "1px solid #8B0000",
                                    color: "#8B0000",
                                    borderRadius: "6px",
                                    padding: "0.5rem 1.25rem",
                                    fontSize: "0.85rem",
                                    fontWeight: 600,
                                    backgroundColor: "#fff",
                                    whiteSpace: "nowrap",
                                }}
                            >
                                {hasInspectionReport
                                    ? "Replace Inspection Report"
                                    : "Upload Inspection Report"}
                            </button>

                            <button
                                className="btn"
                                onClick={() => setShowReceiveModal(true)}
                                disabled={!hasInspectionReport}
                                style={{
                                    backgroundColor: hasInspectionReport ? "#8B0000" : "#D9A5A5",
                                    color: "#fff",
                                    border: "none",
                                    borderRadius: "6px",
                                    padding: "0.5rem 1.25rem",
                                    fontSize: "0.85rem",
                                    fontWeight: 600,
                                    cursor: hasInspectionReport ? "pointer" : "not-allowed",
                                    whiteSpace: "nowrap",
                                }}
                            >
                                Receive Delivery
                            </button>
                        </>
                    )}

                </div>

            </div>

            {/* KPI cards */}
            <div style={styles.cardGrid}>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconBox />
                        <p style={styles.statLabel}>LINE ITEMS</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{totalItems}</p>
                        <p style={styles.statSubtext}>Items in this PO</p>
                    </div>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconLayers />
                        <p style={styles.statLabel}>TOTAL QUANTITY</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{totalQuantity}</p>
                        <p style={styles.statSubtext}>Units ordered</p>
                    </div>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <IconDocument />
                        <p style={styles.statLabel}>DOCUMENTS</p>
                    </div>
                    <div style={styles.statValueRow}>
                        <p style={styles.statValue}>{totalDocuments}</p>
                        <p style={styles.statSubtext}>Uploaded files</p>
                    </div>
                </div>

            </div>

            {/* Purchase Order Information */}
            <div className="border rounded mb-4">

                <div
                    className="d-flex align-items-center gap-2 px-3 py-3"
                    style={{ backgroundColor: "#ffffff", color: "#8B0000", borderRadius: "0.375rem 0.375rem 0 0" }}
                >
                    <span className="fw-bold">Purchase Order Information</span>
                </div>

                <div className="px-4 pb-3 pt-2">

                    <div className="row g-4">

                        <div className="col-md-3">
                            <div
                                className="text-uppercase small fw-bold mb-1"
                                style={{ letterSpacing: "0.5px", color: MUTED }}
                            >
                                PO Number
                            </div>
                            <div className="fw-bold" style={{ color: "#000000" }}>
                                {delivery.po_number}
                            </div>
                        </div>

                        <div className="col-md-3">
                            <div
                                className="text-uppercase small fw-bold mb-1"
                                style={{ letterSpacing: "0.5px", color: MUTED }}
                            >
                                Department
                            </div>
                            <div className="fw-bold" style={{ color: "#000000" }}>
                                {delivery.department}
                            </div>
                        </div>

                        <div className="col-md-3">
                            <div
                                className="text-uppercase small fw-bold mb-1"
                                style={{ letterSpacing: "0.5px", color: MUTED }}
                            >
                                Supplier
                            </div>
                            <div className="fw-bold" style={{ color: "#000000" }}>
                                {delivery.supplier}
                            </div>
                        </div>

                        <div className="col-md-3">
                            <div
                                className="text-uppercase small fw-bold mb-1"
                                style={{ letterSpacing: "0.5px", color: MUTED }}
                            >
                                Status
                            </div>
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

                    </div>

                </div>

            </div>

            {/* Items */}
            <div className="border rounded mb-4">

                <div
                    className="d-flex align-items-center px-3 py-3"
                    style={{ backgroundColor: "#ffffff", borderRadius: "0.375rem 0.375rem 0 0" }}
                >
                    <span className="fw-bold" style={{ color: "#8B0000" }}>Items</span>
                </div>

                <div className="table-responsive">

                    <table className="table align-middle mb-0">

                        <thead>

                            <tr style={{ backgroundColor: "#8B0000" }}>

                                <th className="text-uppercase small fw-semibold py-3 ps-3 text-white" style={{ backgroundColor: "#8B0000" }}>Item</th>

                                <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000" }}>Qty</th>

                                <th className="text-uppercase small fw-semibold py-3 pe-3 text-white" style={{ backgroundColor: "#8B0000" }}>Unit</th>

                            </tr>

                        </thead>

                        <tbody>

                            {delivery.items?.length > 0 ? (
                                delivery.items.map((item) => (
                                    <tr key={item.id}>
                                        <td className="ps-3 fw-semibold">{item.item_name}</td>
                                        <td>{item.quantity}</td>
                                        <td className="pe-3">{item.unit}</td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="3" className="text-center py-4 text-muted">
                                        No items found.
                                    </td>
                                </tr>
                            )}

                        </tbody>

                    </table>

                </div>

            </div>

            {/* Documents */}
            <div className="border rounded mb-4">

                <div
                    className="d-flex align-items-center px-3 py-3"
                    style={{ backgroundColor: "#ffffff", borderRadius: "0.375rem 0.375rem 0 0" }}
                >
                    <span className="fw-bold" style={{ color: "#8B0000" }}>Documents</span>
                </div>

                <div className="px-4 pt-1 pb-2">

                    {delivery.documents?.length > 0 ? (
                        delivery.documents.map((doc) => (
                            <div
                                key={doc.id}
                                className="d-flex align-items-center justify-content-between py-2"
                                style={{ borderBottom: `1px solid ${BORDER}` }}
                            >
                                <span className="fw-semibold" style={{ color: INK, fontFamily }}>
                                    {doc.document_type_display}
                                </span>

                                <a
                                    href={doc.file_url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="btn btn-sm"
                                    style={{
                                        backgroundColor: "#8B0000",
                                        color: "#fff",
                                        borderRadius: "6px",
                                        padding: "0.35rem 1.0rem",
                                        fontSize: "0.8rem",
                                        fontWeight: 600,
                                        whiteSpace: "nowrap",
                                    }}
                                >
                                    View Document
                                </a>
                            </div>
                        ))
                    ) : (
                        <p className="text-center text-muted mb-0 py-3">No documents found.</p>
                    )}

                </div>

            </div>

            <UploadInspectionReportModal
                show={showInspectionModal}
                onClose={() => setShowInspectionModal(false)}
                purchaseOrder={delivery}
                loading={inspectionLoading}
                onConfirm={handleUploadInspectionReport}
            />

            <ReceiveDeliveryModal
                show={showReceiveModal}
                purchaseOrderId={delivery.id}
                onClose={() => setShowReceiveModal(false)}
                onSuccess={() => {
                    fetchDelivery();
                    // navigate("/staff/delivery");
                }}
            />

        </ProcurementLayout>
    );
};

export default DeliveryDetails;