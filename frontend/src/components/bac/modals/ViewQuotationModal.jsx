/* ---------- Design tokens ---------- */
const CRIMSON = "var(--proc-head-primary, #8B0000)";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";
/* Explicit font stack - matches Bootstrap's default so table, inputs,
   selects, and buttons all render the SAME typeface as PPMPManagementList. */
const fontFamily = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

const styles = {
    modalHeader: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        borderBottom: `1px solid ${BORDER}`,
        padding: "14px 18px",
    },
    modalTitle: {
        margin: 0,
        fontWeight: 700,
        color: CRIMSON,
        fontFamily,
        fontSize: "17px",
    },
    sectionCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: "12px",
        border: `1px solid ${BORDER}`,
        marginBottom: "12px",
        overflow: "hidden",
    },
    sectionHeader: {
        padding: "10px 16px",
        borderBottom: `1px solid ${BORDER}`,
        fontWeight: 700,
        color: CRIMSON,
        fontFamily,
        fontSize: "13.5px",
    },
    sectionBody: {
        padding: "14px 16px",
    },
    infoLabel: {
        fontSize: "11px",
        fontWeight: 700,
        letterSpacing: "0.04em",
        color: MUTED,
        textTransform: "uppercase",
        margin: "0 0 4px 0",
        fontFamily,
    },
    infoValue: {
        fontSize: "14px",
        fontWeight: 600,
        color: INK,
        margin: 0,
        fontFamily,
    },
    outlineBtn: {
        display: "inline-flex",
        alignItems: "center",
        gap: "8px",
        backgroundColor: "#FFFFFF",
        color: CRIMSON,
        border: `1px solid ${CRIMSON}`,
        borderRadius: "8px",
        padding: "8px 16px",
        fontWeight: 600,
        fontSize: "13.5px",
        cursor: "pointer",
        fontFamily,
        textDecoration: "none",
    },
};

/* ---------- Icons ---------- */
const IconClose = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M6 6L18 18M18 6L6 18" stroke={CRIMSON} strokeWidth="2.3" strokeLinecap="round" />
    </svg>
);

const IconPdf = () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="5" y="3" width="14" height="18" rx="2" stroke={CRIMSON} strokeWidth="1.7" />
        <path d="M9 12h6M9 15.5h6M9 8.5h3" stroke={CRIMSON} strokeWidth="1.7" strokeLinecap="round" />
    </svg>
);

/* ---------- Status badge helper (same palette as EvaluationDetails) ---------- */
const quotationStatusBadge = (status) => {
    switch (status) {
        case "SUBMITTED":
            return { label: "Submitted", bg: "#E0F3F8", color: "#1E6F86" };
        case "UNDER_EVALUATION":
            return { label: "Under Evaluation", bg: "#FFF3CD", color: "#8A6D00" };
        case "RECOMMENDED":
            return { label: "Recommended", bg: "#FDE9D7", color: "#9A4B0E" };
        case "AWARDED":
            return { label: "Awarded", bg: "#E6F4EA", color: "#1E7E34" };
        case "NOT_AWARDED":
            return { label: "Not Awarded", bg: "#EAEAEA", color: "#555555" };
        case "NOT_RECOMMENDED":
            return { label: "Not Recommended", bg: "#FCE6E6", color: "#C0392B" };
        case "REJECTED":
            return { label: "Rejected", bg: "#FCE6E6", color: "#C0392B" };
        default:
            return { label: status ? status.replaceAll("_", " ") : "-", bg: "#EAEAEA", color: "#555555" };
    }
};

const ViewQuotationModal = ({
    show,
    onClose,
    quotation,
    onViewDocument,
    tenantTheme = false,
}) => {

    if (!show || !quotation) return null;

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat("en-PH", {
            style: "currency",
            currency: "PHP",
        }).format(Number(amount || 0));
    };

    const formatDate = (date) => {
        if (!date) return "-";

        return new Date(date).toLocaleDateString("en-PH", {
            year: "numeric",
            month: "long",
            day: "numeric",
        });
    };

    const statusBadge = quotationStatusBadge(quotation.status);
    const quotationItems = quotation.items || [];

    const handleViewDocument = () => {
        if (typeof onViewDocument === "function") {
            onViewDocument(quotation);
        } else if (quotation.file_url) {
            /* Fallback: if the parent doesn't handle it, open the file in a new tab */
            window.open(quotation.file_url, "_blank", "noopener,noreferrer");
        }
    };

    return (
        <div
            className="modal fade show d-block"
            style={{
                backgroundColor: "rgba(0,0,0,.5)",
                ...(tenantTheme ? {
                    "--proc-head-primary": "var(--brand-primary)",
                    "--proc-head-foreground": "var(--brand-primary-foreground)",
                } : {}),
            }}
        >
            <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable" style={{ maxWidth: "850px" }}>

                <div className="modal-content" style={{ fontFamily }}>

                    <div
                        className="modal-header"
                        style={styles.modalHeader}
                    >

                        <h5 style={styles.modalTitle}>
                            Quotation Details
                        </h5>

                        <button
                            type="button"
                            onClick={onClose}
                            style={{
                                background: "none",
                                border: "none",
                                padding: "6px",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                cursor: "pointer",
                            }}
                        >
                            <IconClose />
                        </button>

                    </div>

                    <div className="modal-body" style={{ backgroundColor: "#FAFAFA" }}>

                        {/* Supplier Information */}

                        <div style={styles.sectionCard}>

                            <div style={styles.sectionHeader}>
                                Supplier Information
                            </div>

                            <div style={styles.sectionBody}>

                                <div className="row g-3">

                                    <div className="col-md-4">
                                        <p style={styles.infoLabel}>Company</p>
                                        <p style={styles.infoValue}>{quotation.company_name}</p>
                                    </div>

                                    <div className="col-md-4">
                                        <p style={styles.infoLabel}>Contact Person</p>
                                        <p style={styles.infoValue}>{quotation.contact_person}</p>
                                    </div>

                                    <div className="col-md-4">
                                        <p style={styles.infoLabel}>Email</p>
                                        <p style={styles.infoValue}>{quotation.email}</p>
                                    </div>

                                </div>

                            </div>

                        </div>

                        {/* Summary */}

                        <div style={styles.sectionCard}>

                            <div style={styles.sectionHeader}>
                                Quotation Summary
                            </div>

                            <div style={styles.sectionBody}>

                                <div className="row g-3">

                                    <div className="col-md-3">
                                        <p style={styles.infoLabel}>Submitted</p>
                                        <p style={styles.infoValue}>
                                            {formatDate(
                                                quotation.submitted_at
                                            )}
                                        </p>
                                    </div>

                                    <div className="col-md-3">
                                        <p style={styles.infoLabel}>Status</p>
                                        <span
                                            className="badge rounded-pill px-3 py-2"
                                            style={{
                                                backgroundColor: statusBadge.bg,
                                                color: statusBadge.color,
                                                fontWeight: 600,
                                                fontSize: "0.75rem",
                                            }}
                                        >
                                            {statusBadge.label}
                                        </span>
                                    </div>

                                    <div className="col-md-3">
                                        <p style={styles.infoLabel}>Total Amount</p>
                                        <p style={{ ...styles.infoValue, fontWeight: 700, color: CRIMSON, fontSize: "15px" }}>
                                            {formatCurrency(
                                                quotation.total_amount
                                            )}
                                        </p>
                                    </div>

                                </div>

                            </div>

                        </div>

                        {/* Remarks */}

                        <div style={styles.sectionCard}>

                            <div style={styles.sectionHeader}>
                                Supplier Remarks
                            </div>

                            <div style={{ ...styles.sectionBody, fontSize: "14px", color: "#3A3A3A", fontFamily }}>

                                {quotation.remarks || "-"}

                            </div>

                        </div>

                        {/* Document */}

                        <div style={styles.sectionCard}>

                            <div style={styles.sectionHeader}>
                                Quotation Document
                            </div>

                            <div style={styles.sectionBody}>

                                <button
                                    type="button"
                                    onClick={handleViewDocument}
                                    style={styles.outlineBtn}
                                >
                                    <IconPdf />
                                    View Uploaded Quotation
                                </button>

                            </div>

                        </div>

                        {/* Items */}

                        <div style={{ ...styles.sectionCard, marginBottom: 0 }}>

                            <div style={styles.sectionHeader}>
                                Quotation Items
                            </div>

                            <div className="table-responsive">

                                <table className="table align-middle mb-0">

                                    <thead>

                                        <tr style={{ backgroundColor: CRIMSON }}>

                                            <th className="text-uppercase small fw-semibold py-3 ps-3" style={{ backgroundColor: CRIMSON, color: "var(--proc-head-foreground, #fff)", whiteSpace: "nowrap" }}>Item</th>

                                            <th className="text-uppercase small fw-semibold py-3 text-center" style={{ backgroundColor: CRIMSON, color: "var(--proc-head-foreground, #fff)", whiteSpace: "nowrap" }}>Quantity</th>

                                            <th className="text-uppercase small fw-semibold py-3 text-center" style={{ backgroundColor: CRIMSON, color: "var(--proc-head-foreground, #fff)", whiteSpace: "nowrap" }}>Unit</th>

                                            <th className="text-uppercase small fw-semibold py-3 text-center" style={{ backgroundColor: CRIMSON, color: "var(--proc-head-foreground, #fff)", whiteSpace: "nowrap" }}>Unit Price</th>

                                            <th className="text-uppercase small fw-semibold py-3 pe-3 text-center" style={{ backgroundColor: CRIMSON, color: "var(--proc-head-foreground, #fff)", whiteSpace: "nowrap" }}>Line Total</th>

                                        </tr>

                                    </thead>

                                    <tbody>

                                        {quotationItems.length === 0 ? (

                                            <tr>
                                                <td colSpan="5" className="text-center py-4 text-muted">
                                                    No quotation items found.
                                                </td>
                                            </tr>

                                        ) : (

                                            quotationItems.map((item, index) => (

                                                <tr key={item.id ?? index}>

                                                    <td className="ps-3">

                                                        <div className="fw-semibold">
                                                            {item.item_name}
                                                        </div>

                                                        <div className="small text-muted">
                                                            {item.specifications}
                                                        </div>

                                                    </td>

                                                    <td className="text-center">
                                                        {item.quantity}
                                                    </td>

                                                    <td className="text-center">
                                                        {item.unit}
                                                    </td>

                                                    <td className="text-center">
                                                        {formatCurrency(
                                                            item.unit_price
                                                        )}
                                                    </td>

                                                    <td className="text-center fw-semibold pe-3">
                                                        {formatCurrency(
                                                            item.line_total
                                                        )}
                                                    </td>

                                                </tr>

                                            ))

                                        )}

                                    </tbody>

                                </table>

                            </div>

                        </div>

                    </div>

                </div>

            </div>
        </div>
    );
};

export default ViewQuotationModal;
