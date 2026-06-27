import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import SupplierLayout from "../../layouts/SupplierLayout";
import PageHeader from "../../components/supplier/SupplierPageHeader";
import AcceptPOModal from "../../components/supplier/modals/AcceptPOModal";
import AcceptConfirmationPOModal from "../../components/supplier/modals/AcceptConfirmationPOModal";
import ConfirmationAcceptPOModal from "../../components/supplier/modals/ConfirmationAcceptPOModal";
import ConfirmationRejectPOModal from "../../components/supplier/modals/ConfirmationRejectPOModal";
import ReasonRejectPOModal from "../../components/supplier/modals/ReasonRejectPOModal";
import RejectPOModal from "../../components/supplier/modals/RejectPOModal";

const statusStyles = {
    ISSUED: { bg: "#E6F4EA", color: "#1E7E34" },
    ACCEPTED: { bg: "#E6F4EA", color: "#1E7E34" },
    "IN TRANSIT": { bg: "#FFF3CD", color: "#8A6D00" },
    "IN PROGRESS": { bg: "#E7F1FF", color: "#0D6EFD" },
    COMPLETED: { bg: "#EAEAEA", color: "#555555" },
};

const purchaseOrderDetails = {
    "PO-2026-001": {
        id: "PO-2026-001",
        status: "ISSUED",
        rfq: "RFQ-2026-001",
        category: "Office Supplies",
        issuedDate: "June 26, 2026",
        deliveryDeadline: "Jul 10, 2026",
        daysRemaining: 13,
        deliveryAddress: {
            name: "Procurement Office",
            line1: "Batangas State University - Lipa",
            line2: "Gov. Pack Road, Lipa City, Batangas",
        },
        paymentTerms: "30 days upon acceptance",
        items: [
            { qty: 10, unit: "reams", name: "Bond Paper", description: "A4 80gsm", unitPrice: 5000, total: 50000 },
            { qty: 50, unit: "pcs", name: "Ballpen", description: "Black ink, 0.5mm", unitPrice: 25, total: 1250 },
            { qty: 20, unit: "pcs", name: "Folder", description: "Expanding, legal size", unitPrice: 75, total: 1500 },
        ],
        itemsSubtotal: 52750,
        totalAmount: 250000,
    },
    "PO-2026-002": {
        id: "PO-2026-002",
        status: "ACCEPTED",
        rfq: "RFQ-2026-042",
        category: "IT Equipment",
        issuedDate: "June 24, 2026",
        deliveryDeadline: "Jul 15, 2026",
        daysRemaining: 18,
        deliveryAddress: {
            name: "IT Department",
            line1: "Batangas State University - Lipa",
            line2: "Gov. Pack Road, Lipa City, Batangas",
        },
        paymentTerms: "30 days upon acceptance",
        items: [
            { qty: 10, unit: "pcs", name: "Desktop Computer", description: "Intel Core i5, 16GB RAM, 512GB SSD", unitPrice: 35000, total: 350000 },
            { qty: 5, unit: "pcs", name: "UPS", description: "650VA Line Interactive", unitPrice: 4000, total: 20000 },
            { qty: 10, unit: "pcs", name: "Keyboard & Mouse", description: "USB Wired Combo", unitPrice: 800, total: 8000 },
        ],
        itemsSubtotal: 378000,
        totalAmount: 480000,
    },
    "PO-2026-003": {
        id: "PO-2026-003",
        status: "IN TRANSIT",
        rfq: "RFQ-2026-015",
        category: "Janitorial Supplies",
        issuedDate: "June 22, 2026",
        deliveryDeadline: "Jul 5, 2026",
        daysRemaining: 8,
        deliveryAddress: {
            name: "General Services Office",
            line1: "Batangas State University - Lipa",
            line2: "Gov. Pack Road, Lipa City, Batangas",
        },
        paymentTerms: "15 days upon delivery",
        items: [
            { qty: 30, unit: "liters", name: "Floor Wax", description: "Water-based, clear", unitPrice: 180, total: 5400 },
            { qty: 50, unit: "pcs", name: "Mop Head", description: "Cotton, 400g", unitPrice: 250, total: 12500 },
            { qty: 20, unit: "gallons", name: "Disinfectant", description: "Hospital-grade", unitPrice: 350, total: 7000 },
        ],
        itemsSubtotal: 24900,
        totalAmount: 88750,
    },
    "PO-2026-004": {
        id: "PO-2026-004",
        status: "IN PROGRESS",
        rfq: "RFQ-2026-098",
        category: "Medical Equipment",
        issuedDate: "June 20, 2026",
        deliveryDeadline: "Jul 20, 2026",
        daysRemaining: 23,
        deliveryAddress: {
            name: "University Clinic",
            line1: "Batangas State University - Lipa",
            line2: "Gov. Pack Road, Lipa City, Batangas",
        },
        paymentTerms: "30 days upon acceptance",
        items: [
            { qty: 2, unit: "units", name: "Blood Pressure Monitor", description: "Digital, automatic", unitPrice: 8500, total: 17000 },
            { qty: 1, unit: "unit", name: "Pulse Oximeter", description: "Fingertip type", unitPrice: 3000, total: 3000 },
            { qty: 5, unit: "boxes", name: "Surgical Gloves", description: "Latex-free, medium", unitPrice: 600, total: 3000 },
        ],
        itemsSubtotal: 23000,
        totalAmount: 620000,
    },
    "PO-2026-005": {
        id: "PO-2026-005",
        status: "COMPLETED",
        rfq: "RFQ-2026-112",
        category: "Office Furniture",
        issuedDate: "June 18, 2026",
        deliveryDeadline: "Jun 30, 2026",
        daysRemaining: 0,
        deliveryAddress: {
            name: "Administrative Office",
            line1: "Batangas State University - Lipa",
            line2: "Gov. Pack Road, Lipa City, Batangas",
        },
        paymentTerms: "30 days upon acceptance",
        items: [
            { qty: 20, unit: "pcs", name: "Office Chair", description: "Ergonomic, with armrest", unitPrice: 4500, total: 90000 },
            { qty: 10, unit: "pcs", name: "Executive Desk", description: "L-shaped, 160cm", unitPrice: 12000, total: 120000 },
            { qty: 5, unit: "pcs", name: "Filing Cabinet", description: "4-drawer, metal", unitPrice: 8000, total: 40000 },
        ],
        itemsSubtotal: 250000,
        totalAmount: 1250000,
    },
    "PO-2026-006": {
        id: "PO-2026-006",
        status: "ISSUED",
        rfq: "RFQ-2026-117",
        category: "Medical Supplies",
        issuedDate: "June 17, 2026",
        deliveryDeadline: "Jul 8, 2026",
        daysRemaining: 11,
        deliveryAddress: {
            name: "University Clinic",
            line1: "Batangas State University - Lipa",
            line2: "Gov. Pack Road, Lipa City, Batangas",
        },
        paymentTerms: "30 days upon acceptance",
        items: [
            { qty: 100, unit: "pcs", name: "Face Mask", description: "3-ply surgical", unitPrice: 15, total: 1500 },
            { qty: 50, unit: "boxes", name: "Alcohol Swabs", description: "70% isopropyl", unitPrice: 120, total: 6000 },
            { qty: 10, unit: "bottles", name: "Antiseptic Solution", description: "500ml, povidone-iodine", unitPrice: 250, total: 2500 },
        ],
        itemsSubtotal: 10000,
        totalAmount: 315500,
    },
    "PO-2026-007": {
        id: "PO-2026-007",
        status: "ACCEPTED",
        rfq: "RFQ-2026-119",
        category: "IT Accessories",
        issuedDate: "June 16, 2026",
        deliveryDeadline: "Jul 3, 2026",
        daysRemaining: 6,
        deliveryAddress: {
            name: "IT Department",
            line1: "Batangas State University - Lipa",
            line2: "Gov. Pack Road, Lipa City, Batangas",
        },
        paymentTerms: "30 days upon acceptance",
        items: [
            { qty: 20, unit: "pcs", name: "USB Hub", description: "4-port, USB 3.0", unitPrice: 500, total: 10000 },
            { qty: 15, unit: "pcs", name: "HDMI Cable", description: "2m, 4K compatible", unitPrice: 350, total: 5250 },
            { qty: 10, unit: "pcs", name: "Webcam", description: "1080p, built-in mic", unitPrice: 2000, total: 20000 },
        ],
        itemsSubtotal: 35250,
        totalAmount: 95400,
    },
    "PO-2026-008": {
        id: "PO-2026-008",
        status: "IN PROGRESS",
        rfq: "RFQ-2026-122",
        category: "Warehouse Tools",
        issuedDate: "June 15, 2026",
        deliveryDeadline: "Jul 12, 2026",
        daysRemaining: 15,
        deliveryAddress: {
            name: "Warehouse / Stockroom",
            line1: "Batangas State University - Lipa",
            line2: "Gov. Pack Road, Lipa City, Batangas",
        },
        paymentTerms: "30 days upon acceptance",
        items: [
            { qty: 5, unit: "pcs", name: "Hand Truck / Dolly", description: "Heavy duty, 200kg capacity", unitPrice: 3500, total: 17500 },
            { qty: 10, unit: "pcs", name: "Packing Tape Dispenser", description: "Heavy duty, 2-inch", unitPrice: 300, total: 3000 },
            { qty: 20, unit: "rolls", name: "Stretch Film", description: "500m, transparent", unitPrice: 450, total: 9000 },
        ],
        itemsSubtotal: 29500,
        totalAmount: 145200,
    },
    "PO-2026-009": {
        id: "PO-2026-009",
        status: "COMPLETED",
        rfq: "RFQ-2026-130",
        category: "Safety Equipment",
        issuedDate: "June 14, 2026",
        deliveryDeadline: "Jun 28, 2026",
        daysRemaining: 0,
        deliveryAddress: {
            name: "General Services Office",
            line1: "Batangas State University - Lipa",
            line2: "Gov. Pack Road, Lipa City, Batangas",
        },
        paymentTerms: "30 days upon acceptance",
        items: [
            { qty: 10, unit: "pcs", name: "Fire Extinguisher", description: "10lbs, dry chemical", unitPrice: 3500, total: 35000 },
            { qty: 20, unit: "pcs", name: "Hard Hat", description: "Class E, yellow", unitPrice: 500, total: 10000 },
            { qty: 30, unit: "pairs", name: "Safety Shoes", description: "Steel toe, size 8-11", unitPrice: 2500, total: 75000 },
        ],
        itemsSubtotal: 120000,
        totalAmount: 410000,
    },
    "PO-2026-010": {
        id: "PO-2026-010",
        status: "ISSUED",
        rfq: "RFQ-2026-138",
        category: "Cleaning Supplies",
        issuedDate: "June 13, 2026",
        deliveryDeadline: "Jul 1, 2026",
        daysRemaining: 4,
        deliveryAddress: {
            name: "General Services Office",
            line1: "Batangas State University - Lipa",
            line2: "Gov. Pack Road, Lipa City, Batangas",
        },
        paymentTerms: "15 days upon delivery",
        items: [
            { qty: 24, unit: "pcs", name: "Toilet Bowl Cleaner", description: "500ml, pine scent", unitPrice: 85, total: 2040 },
            { qty: 12, unit: "liters", name: "Liquid Hand Soap", description: "Antibacterial, refill pack", unitPrice: 220, total: 2640 },
            { qty: 10, unit: "pcs", name: "Scrub Brush", description: "Long handle, heavy duty", unitPrice: 180, total: 1800 },
        ],
        itemsSubtotal: 6480,
        totalAmount: 72300,
    },
    "PO-2026-011": {
        id: "PO-2026-011",
        status: "IN TRANSIT",
        rfq: "RFQ-2026-145",
        category: "Furniture",
        issuedDate: "June 12, 2026",
        deliveryDeadline: "Jul 2, 2026",
        daysRemaining: 5,
        deliveryAddress: {
            name: "Procurement Office",
            line1: "Batangas State University - Lipa",
            line2: "Gov. Pack Road, Lipa City, Batangas",
        },
        paymentTerms: "30 days upon acceptance",
        items: [
            { qty: 30, unit: "pcs", name: "Monobloc Chair", description: "Heavy duty, white", unitPrice: 450, total: 13500 },
            { qty: 10, unit: "pcs", name: "Folding Table", description: "6ft, plastic top", unitPrice: 2800, total: 28000 },
            { qty: 5, unit: "pcs", name: "Bookshelf", description: "5-layer, wood laminate", unitPrice: 4500, total: 22500 },
        ],
        itemsSubtotal: 64000,
        totalAmount: 865000,
    },
    "PO-2026-012": {
        id: "PO-2026-012",
        status: "ACCEPTED",
        rfq: "RFQ-2026-151",
        category: "Laboratory Supplies",
        issuedDate: "June 11, 2026",
        deliveryDeadline: "Jul 9, 2026",
        daysRemaining: 12,
        deliveryAddress: {
            name: "Science Laboratory",
            line1: "Batangas State University - Lipa",
            line2: "Gov. Pack Road, Lipa City, Batangas",
        },
        paymentTerms: "30 days upon acceptance",
        items: [
            { qty: 50, unit: "pcs", name: "Beaker", description: "250ml, borosilicate glass", unitPrice: 120, total: 6000 },
            { qty: 20, unit: "pcs", name: "Erlenmeyer Flask", description: "500ml, with stopper", unitPrice: 200, total: 4000 },
            { qty: 10, unit: "boxes", name: "Petri Dish", description: "90mm, glass, pack of 10", unitPrice: 850, total: 8500 },
        ],
        itemsSubtotal: 18500,
        totalAmount: 230750,
    },
};

const formatCurrency = (value) =>
    `₱${Number(value).toLocaleString("en-PH", { minimumFractionDigits: 2 })}`;

const PurchaseOrderDetails = () => {
    const { poId } = useParams();
    const navigate = useNavigate();

    // Accept flow
    const [showConfirmAcceptModal, setShowConfirmAcceptModal] = useState(false);
    const [showAcceptConfirmationModal, setShowAcceptConfirmationModal] = useState(false);
    const [showAcceptModal, setShowAcceptModal] = useState(false);

    // Reject flow
    const [showConfirmRejectModal, setShowConfirmRejectModal] = useState(false);
    const [showReasonRejectModal, setShowReasonRejectModal] = useState(false);
    const [showRejectedModal, setShowRejectedModal] = useState(false);

    const [rejectionData, setRejectionData] = useState({ reason: "", remarks: "" });
    const [rejectedAt, setRejectedAt] = useState(null);

    const po = useMemo(() => purchaseOrderDetails[poId], [poId]);

    if (!po) {
        return (
            <SupplierLayout>
                <PageHeader title="Purchase Order" subtitle="Order not found." />
                <div className="text-center py-5 text-muted">
                    No purchase order found for "{poId}".
                </div>
            </SupplierLayout>
        );
    }

    const badge = statusStyles[po.status] || statusStyles.ISSUED;

    const handlePrint = () => window.print();

    const handleDownloadPDF = () => {
        if (!po) return;
        const printWindow = window.open("", "_blank", "width=900,height=700");
        if (!printWindow) return;

        const itemsRows = po.items
            .map(
                (item) => `
                <tr>
                    <td>${item.name}</td>
                    <td>${item.qty} ${item.unit}</td>
                    <td>${formatCurrency(item.unitPrice)}</td>
                    <td>${formatCurrency(item.total)}</td>
                </tr>`
            )
            .join("");

        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
                <head>
                    <title>${po.id} - Purchase Order</title>
                    <style>
                        body { font-family: Arial, sans-serif; padding: 24px; color: #222; }
                        h1 { margin-bottom: 4px; }
                        .meta { margin-bottom: 16px; color: #555; }
                        table { width: 100%; border-collapse: collapse; margin-top: 16px; }
                        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                        th { background: #8B0000; color: white; }
                        .summary { margin-top: 16px; font-weight: bold; }
                    </style>
                </head>
                <body>
                    <h1>${po.id}</h1>
                    <div class="meta">Status: ${po.status} | RFQ: ${po.rfq}</div>
                    <p><strong>Category:</strong> ${po.category}</p>
                    <p><strong>Issued Date:</strong> ${po.issuedDate}</p>
                    <p><strong>Delivery Deadline:</strong> ${po.deliveryDeadline}</p>
                    <table>
                        <thead>
                            <tr><th>Item</th><th>Qty</th><th>Unit Price</th><th>Total</th></tr>
                        </thead>
                        <tbody>${itemsRows}</tbody>
                    </table>
                    <div class="summary">Subtotal: ${formatCurrency(po.itemsSubtotal)}</div>
                    <div class="summary">Total Amount: ${formatCurrency(po.totalAmount)}</div>
                </body>
            </html>
        `);
        printWindow.document.close();
        setTimeout(() => printWindow.print(), 250);
    };

    // REJECT FLOW HANDLERS
    const handleDeclineClick = () => setShowConfirmRejectModal(true);

    const handleConfirmRejectContinue = () => {
        setShowConfirmRejectModal(false);
        setShowReasonRejectModal(true);
    };

    const handleFinalReject = ({ reason, remarks }) => {
        const now = new Date();
        setRejectionData({ reason, remarks });
        setRejectedAt({
            date: now.toLocaleDateString("en-PH", { year: "numeric", month: "long", day: "numeric" }),
            time: now.toLocaleTimeString("en-PH", { hour: "2-digit", minute: "2-digit" }),
        });
        setShowReasonRejectModal(false);
        setShowRejectedModal(true);
    };

    return (
        <SupplierLayout>
            <div className="d-flex align-items-center gap-3 mb-4">
                <button
                    type="button"
                    onClick={() => navigate(-1)}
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
                <div>
                    <h4 className="mb-0 fw-bold" style={{ fontSize: "1.4rem", color: "#1F2329" }}>Purchase Order Details</h4>
                    <p className="mb-0 text-muted" style={{ fontSize: "0.88rem" }}>Review and respond to this purchase order.</p>
                </div>
            </div>

            <div className="d-flex justify-content-between align-items-start mb-3">
                <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                        <h4 className="mb-0 fw-bold">{po.id}</h4>
                        <span
                            className="badge rounded-pill px-3 py-2"
                            style={{ backgroundColor: badge.bg, color: badge.color, fontWeight: 600, fontSize: "0.75rem" }}
                        >
                            {po.status}
                        </span>
                    </div>
                    <div className="fw-bold" style={{ color: "#8B0000", fontSize: "0.85rem" }}>RFQ: {po.rfq}</div>
                    <div className="text-muted small">{po.category}</div>
                </div>

                <div className="d-flex gap-2">
                    <button
                        className="btn d-flex align-items-center gap-2"
                        style={{ backgroundColor: "#8B0000", color: "#fff", borderColor: "#8B0000" }}
                        onClick={handleDownloadPDF}
                    >
                        <i className="bi bi-download"></i> Download PDF
                    </button>
                    <button
                        className="btn d-flex align-items-center gap-2"
                        style={{ backgroundColor: "#8B0000", color: "#fff", borderColor: "#8B0000" }}
                        onClick={handlePrint}
                    >
                        <i className="bi bi-printer"></i> Print
                    </button>
                </div>
            </div>

            {/* Issued / Delivery info card */}
            <div className="border rounded p-4 mb-4">
                <div className="row mb-3">
                    <div className="col-md-6">
                        <div className="text-uppercase small fw-bold text-muted mb-1" style={{ letterSpacing: "0.5px" }}>Issued Date</div>
                        <div className="fw-semibold">{po.issuedDate}</div>
                    </div>
                    <div className="col-md-6">
                        <div className="text-uppercase small fw-bold text-muted mb-1" style={{ letterSpacing: "0.5px" }}>Delivery Deadline</div>
                        <div className="fw-semibold">{po.deliveryDeadline}</div>
                        <div className="small fw-bold" style={{ color: "#8B0000" }}>({po.daysRemaining} DAYS REMAINING)</div>
                    </div>
                </div>
                <hr />
                <div className="mb-3">
                    <div className="text-uppercase small fw-bold text-muted mb-2 d-flex align-items-center gap-1" style={{ letterSpacing: "0.5px" }}>
                        <i className="bi bi-geo-alt" style={{ color: "#8B0000" }}></i> Delivery Address
                    </div>
                    <div className="fw-bold">{po.deliveryAddress.name}</div>
                    <div className="text-muted">{po.deliveryAddress.line1}</div>
                    <div className="text-muted">{po.deliveryAddress.line2}</div>
                </div>
                <hr />
                <div>
                    <div className="text-uppercase small fw-bold text-muted mb-1" style={{ letterSpacing: "0.5px" }}>Payment Terms</div>
                    <div className="fw-semibold">{po.paymentTerms}</div>
                </div>
            </div>

            {/* Items + Total */}
            <div className="row g-3 mb-4">
                <div className="col-md-8">
                    <div className="border rounded h-100">
                        <div
                            className="d-flex align-items-center gap-2 px-3 py-3"
                            style={{ backgroundColor: "#ffffff", color: "#000000", borderRadius: "0.375rem 0.375rem 0 0" }}
                        >
                            <span className="fw-bold">Items</span>
                        </div>
                        <table className="table mb-0">
                            <thead>
                                <tr>
                                    <th className="text-uppercase small fw-semibold ps-3" style={{ width: "15%", color: "#fff", backgroundColor: "#8B0000" }}>Qty</th>
                                    <th className="text-uppercase small fw-semibold" style={{ color: "#fff", backgroundColor: "#8B0000" }}>Item</th>
                                    <th className="text-uppercase small fw-semibold text-end pe-3" style={{ color: "#fff", backgroundColor: "#8B0000" }}>Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                {po.items.map((item, index) => (
                                    <tr key={index}>
                                        <td className="ps-3 align-top">{item.qty} {item.unit}</td>
                                        <td className="align-top">
                                            <div className="fw-bold">{item.name}</div>
                                            <div className="small text-muted">{item.description}</div>
                                            <div className="small text-muted">{formatCurrency(item.unitPrice)} each</div>
                                        </td>
                                        <td className="text-end pe-3 align-top fw-semibold">{formatCurrency(item.total)}</td>
                                    </tr>
                                ))}
                                <tr>
                                    <td colSpan="2" className="ps-3 fw-bold border-top">Total</td>
                                    <td className="text-end pe-3 fw-bold border-top">{formatCurrency(po.itemsSubtotal)}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="col-md-4">
                    <div
                        className="rounded p-4 mb-3 shadow-sm"
                        style={{ background: "linear-gradient(135deg, #8B0000 0%, #A10D0D 100%)", color: "#fff" }}
                    >
                        <div className="text-uppercase small fw-semibold mb-2" style={{ letterSpacing: "0.8px", opacity: 0.9 }}>Total Amount</div>
                        <div className="fw-bold" style={{ fontSize: "1.8rem", lineHeight: 1.2 }}>{formatCurrency(po.totalAmount)}</div>
                    </div>
                    <div
                        className="rounded p-3 d-flex gap-2 shadow-sm"
                        style={{ backgroundColor: "#FFF8F8", border: "1px solid #f0d6d6" }}
                    >
                        <i className="bi bi-exclamation-circle mt-1" style={{ color: "#8B0000", fontSize: "1rem" }}></i>
                        <div>
                            <div className="fw-bold small mb-1" style={{ color: "#8B0000" }}>Standard Terms</div>
                            <div className="small text-muted" style={{ lineHeight: 1.5 }}>
                                By accepting this PO, you agree to the procurement terms and conditions as
                                established by the Institutional Procurement Authority.
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Action buttons */}
            <div className="d-flex justify-content-end gap-2">
                <button
                    className="btn btn-outline-secondary px-4"
                    onClick={handleDeclineClick}
                >
                    Decline PO
                </button>
                <button
                    className="btn px-4"
                    style={{ backgroundColor: "#8B0000", color: "#fff" }}
                    onClick={() => setShowConfirmAcceptModal(true)}
                >
                    Accept PO
                </button>
            </div>

            {/* ── ACCEPT FLOW ── */}
            {/* Step 1 */}
            <ConfirmationAcceptPOModal
                show={showConfirmAcceptModal}
                onClose={() => setShowConfirmAcceptModal(false)}
                po={po}
                onConfirm={() => {
                    setShowConfirmAcceptModal(false);
                    setShowAcceptConfirmationModal(true);
                }}
            />

            {/* Step 2 — Congratulations */}
            <AcceptConfirmationPOModal
                show={showAcceptConfirmationModal}
                onClose={() => setShowAcceptConfirmationModal(false)}
                po={po}
                onViewDetails={() => {
                    setShowAcceptConfirmationModal(false);
                    setShowAcceptModal(true);
                }}
            />

            {/* Step 3 — Full details */}
            <AcceptPOModal
                show={showAcceptModal}
                onClose={() => setShowAcceptModal(false)}
                po={po}
                onConfirm={() => setShowAcceptModal(false)}
            />

            {/* ── REJECT FLOW ── */}
            <ConfirmationRejectPOModal
                show={showConfirmRejectModal}
                onClose={() => setShowConfirmRejectModal(false)}
                po={po}
                onContinue={handleConfirmRejectContinue}
            />
            <ReasonRejectPOModal
                show={showReasonRejectModal}
                onClose={() => setShowReasonRejectModal(false)}
                po={po}
                onConfirm={handleFinalReject}
            />
            <RejectPOModal
                show={showRejectedModal}
                onClose={() => setShowRejectedModal(false)}
                po={po}
                reason={rejectionData.reason}
                remarks={rejectionData.remarks}   // ← add this
                rejectedAt={rejectedAt}
                onBack={() => {
                    setShowRejectedModal(false);
                    navigate(-1);
                }}
            />
        </SupplierLayout>
    );
};

export default PurchaseOrderDetails;