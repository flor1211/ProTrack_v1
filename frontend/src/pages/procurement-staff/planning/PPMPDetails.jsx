import CompactPageNumbers from '../../../components/CompactPageNumbers.jsx';
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FileDown } from "lucide-react";

import ProcurementLayout from "../../../layouts/ProcurementStaffLayout";

import PPMPItemReviewModal from "../../../components/planning/ppmp/PPMPItemReviewModal";
import AssignStandardizedItemModal from "../../../components/planning/ppmp/AssignStandardizedItemModal";

import {
    getPPMPDetailsProcurement,
    assignStandardizedItem,
    getStandardizedItems,
    downloadPPMPDocx,
} from "../../../services/planningService";
import { useAlert } from "../../../contexts/useAlert";

/* ---------- Design tokens (same as Department PPMPDetails) ---------- */
const CRIMSON = "var(--brand-primary)";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";
const fontFamily =
    'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

const styles = {
    /* Summary card */
    statCard: {
        borderRadius: "12px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#ffffff",
        padding: "18px 20px",
    },
};

/* ---------- Helpers ---------- */
const formatCurrency = (amount) =>
    Number(amount || 0).toLocaleString("en-PH", {
        style: "currency",
        currency: "PHP",
    });

const formatStatus = (status) =>
    status
        ? status.replaceAll("_", " ").replace(/\b\w/g, (l) => l.toUpperCase())
        : "-";

const formatDate = (value) => {
    if (!value) return "-";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "-" : date.toLocaleString();
};

const getStatusStyle = (status) => {
    switch (status) {
        case "READY":
            return {
                backgroundColor: "#E8F5E9",
                color: "#26734D",
                border: "1px solid #B7DCC3",
            };
        case "FOR_REVIEW":
            return {
                backgroundColor: "#FFF3CD",
                color: "#8A6D00",
                border: "1px solid #E6D58A",
            };
        case "REJECTED":
            return {
                backgroundColor: "#FBE7E7",
                color: "var(--brand-primary)",
                border: "1px solid #E6B8B8",
            };
        default:
            return {
                backgroundColor: "#F3F4F6",
                color: "#6B7280",
                border: "1px solid #D1D5DB",
            };
    }
};

const getStatusLabel = (status) => {
    switch (status) {
        case "READY":
            return "Ready";
        case "FOR_REVIEW":
            return "For Review";
        case "REJECTED":
            return "Rejected";
        default:
            return status || "-";
    }
};

/* ---------- Shared UI pieces ---------- */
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

const PageTitle = ({ title, subtitle, onBack }) => (
    <div className="d-flex align-items-center gap-3 mb-4">
        <BackButton onClick={onBack} />
        <div>
            <h4 className="mb-0 fw-bold" style={{ fontSize: "1.4rem", color: "#1F2329", fontFamily }}>
                {title}
            </h4>
            <p className="mb-0 text-muted" style={{ fontSize: "0.88rem", fontFamily }}>
                {subtitle}
            </p>
        </div>
    </div>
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

const SectionHeader = ({ title, children }) => (
    <div
        className="d-flex justify-content-between align-items-center px-3 py-3"
        style={{ backgroundColor: "#ffffff", color: CRIMSON, borderRadius: "0.375rem 0.375rem 0 0" }}
    >
        <span className="fw-bold">{title}</span>
        {children}
    </div>
);

const Th = ({ children, align = "text-center", style = {}, className = "" }) => (
    <th
        className={`text-uppercase small fw-semibold py-3 ${align} ${className}`}
        style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)", whiteSpace: "nowrap", ...style }}
    >
        {children}
    </th>
);

const actionButtonStyle = {
    backgroundColor: CRIMSON,
    border: `1px solid ${CRIMSON}`,
    color: "#FFFFFF",
    borderRadius: "6px",
    fontSize: "0.8rem",
    fontWeight: 600,
    whiteSpace: "nowrap",
    padding: "0.35rem 0.7rem",
};

/* ---------- Page ---------- */
const PPMPDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { showAlert } = useAlert();

    const [loading, setLoading] = useState(true);
    const [ppmp, setPPMP] = useState(null);
    const [downloadingDocx, setDownloadingDocx] = useState(false);
    const [error, setError] = useState("");
    const ppmpRequestSequenceRef = useRef(0);
    const ppmpRequestControllerRef = useRef(null);

    const [showItemReviewModal, setShowItemReviewModal] = useState(false);
    const [selectedReviewItem, setSelectedReviewItem] = useState(null);

    const [showAssignModal, setShowAssignModal] = useState(false);
    const [assignLoading, setAssignLoading] = useState(false);

    const [standardizedItems, setStandardizedItems] = useState([]);

    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 10;

    const handleDownloadWord = async () => {
        if (!ppmp || downloadingDocx) return;
        setDownloadingDocx(true);
        try {
            await downloadPPMPDocx(ppmp.id, ppmp.fiscal_year, ppmp.department_name);
        } catch (err) {
            showAlert({
                type: "error",
                message: err?.response?.data?.message || "Failed to export the PPMP Word document. Please try again.",
            });
        } finally {
            setDownloadingDocx(false);
        }
    };

    /*
     * `silent` = refresh without swapping the whole page for the spinner,
     * so open modals / current page are not unmounted after a save.
     */
    const loadPPMP = useCallback(async ({ silent = false } = {}) => {
        ppmpRequestControllerRef.current?.abort();
        const controller = new AbortController();
        ppmpRequestControllerRef.current = controller;
        const requestSequence = ++ppmpRequestSequenceRef.current;
        try {
            if (!silent) setLoading(true);
            setError("");

            const response = await getPPMPDetailsProcurement(id, { signal: controller.signal });
            if (controller.signal.aborted || requestSequence !== ppmpRequestSequenceRef.current) return;

            if (response?.data?.success === false) {
                setError(response?.data?.message || "Failed to load PPMP details.");
                return;
            }

            setPPMP(response?.data?.data || null);
        } catch (err) {
            if (!controller.signal.aborted && requestSequence === ppmpRequestSequenceRef.current) {
                console.error("Failed to load PPMP details:", err);
                setError(err?.response?.data?.message || "Failed to load PPMP details.");
            }
        } finally {
            if (!controller.signal.aborted && requestSequence === ppmpRequestSequenceRef.current) {
                setLoading(false);
            }
        }
    }, [id]);

    const loadStandardizedItems = useCallback(async () => {
        try {
            const response = await getStandardizedItems();
            setStandardizedItems(response?.data?.data || []);
        } catch (err) {
            console.error("Failed to load standardized items:", err);
        }
    }, []);

    useEffect(() => {
        const loadTimer = window.setTimeout(() => {
            loadPPMP();
            loadStandardizedItems();
        }, 0);
        return () => {
            window.clearTimeout(loadTimer);
            ppmpRequestSequenceRef.current += 1;
            ppmpRequestControllerRef.current?.abort();
        };
    }, [loadPPMP, loadStandardizedItems]);

    /* ---------- Handlers ---------- */
    const handleReviewItem = (item) => {
        setSelectedReviewItem(item);
        setShowItemReviewModal(true);
    };

    const handleCloseReviewModal = () => {
        setShowItemReviewModal(false);
        setSelectedReviewItem(null);
    };

    const handleOpenAssignModal = (item) => {
        setSelectedReviewItem(item);
        setShowAssignModal(true);
    };

    const handleCloseAssignModal = () => {
        if (assignLoading) return;
        setShowAssignModal(false);
        setSelectedReviewItem(null);
    };

    const handleAssignStandardizedItem = async (data) => {
        if (!selectedReviewItem) return;

        try {
            setAssignLoading(true);
            await assignStandardizedItem(selectedReviewItem.id, data);

            setShowAssignModal(false);
            setSelectedReviewItem(null);

            await loadPPMP({ silent: true });
        } catch (err) {
            console.error("Failed to assign standardized item:", err);
        } finally {
            setAssignLoading(false);
        }
    };

    /* ---------- Loading / error ---------- */
    if (loading) {
        return (
            <ProcurementLayout>
                <div className="p-5 text-center">
                    <div className="spinner-border" style={{ color: CRIMSON }} />
                </div>
            </ProcurementLayout>
        );
    }

    if (error || !ppmp) {
        return (
            <ProcurementLayout>
                <PageTitle
                    title="PPMP Management Details"
                    subtitle="View the details and items included in this PPMP."
                    onBack={() => navigate(-1)}
                />

                <div className="border rounded p-4 text-center" style={{ backgroundColor: "#fff", fontFamily }}>
                    <div className="fw-bold mb-2" style={{ color: CRIMSON, fontSize: "1.1rem" }}>
                        Unable to Load PPMP
                    </div>

                    <div className="text-muted mb-3">
                        {error || "PPMP details could not be found."}
                    </div>

                    <button
                        type="button"
                        className="btn"
                        onClick={() => loadPPMP()}
                        style={{ backgroundColor: CRIMSON, borderColor: CRIMSON, color: "#fff" }}
                    >
                        Try Again
                    </button>
                </div>
            </ProcurementLayout>
        );
    }

    /* ---------- Derived data ---------- */
    const items = Array.isArray(ppmp.items) ? ppmp.items : [];

    const readyCount = items.filter((i) => i.status === "READY").length;
    const reviewCount = items.filter((i) => i.status === "FOR_REVIEW").length;
    const rejectedCount = items.filter((i) => i.status === "REJECTED").length;

    const isSupplemental = ppmp.ppmp_type === "SUPPLEMENTAL";
    const typeBadgeStyle = {
        backgroundColor: isSupplemental ? "#FFF3CD" : "#FBE7E7",
        color: isSupplemental ? "#8A6D00" : "#8B0000",
        fontWeight: 600,
    };

    const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
    const safePage = Math.min(currentPage, pageCount);
    const visibleItems = items.slice((safePage - 1) * pageSize, safePage * pageSize);

    return (
        <ProcurementLayout>

            {/* =================================================
                HEADER
            ================================================== */}

            <PageTitle
                title="PPMP Management Details"
                subtitle="View the details and items included in this PPMP."
                onBack={() => navigate(-1)}
            />

            {/* =================================================
                SUMMARY CARD
            ================================================== */}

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
                    <h3 className="mb-0 fw-bold" style={{ fontSize: "1.4rem", color: INK, fontFamily }}>
                        {ppmp.ppmp_number || "-"}
                    </h3>

                    <p className="mb-0 mt-1" style={{ fontSize: "0.88rem", color: MUTED, fontFamily }}>
                        {ppmp.department_name || "Department"} • FY {ppmp.fiscal_year || "-"} • {formatCurrency(ppmp.total_budget)}
                    </p>
                </div>

                <div className="d-flex align-items-center gap-2">
                    <span
                        className="badge rounded-pill px-3 py-2"
                        style={{ ...typeBadgeStyle, fontSize: "0.75rem" }}
                    >
                        {isSupplemental ? "Supplemental" : "Regular"}
                    </span>
                    <button
                        type="button"
                        className="btn btn-outline-primary btn-sm d-flex align-items-center gap-2"
                        onClick={handleDownloadWord}
                        disabled={downloadingDocx}
                    >
                        <FileDown size={15} />
                        {downloadingDocx ? "Preparing Word…" : "Export Word"}
                    </button>
                </div>
            </div>

            {/* =================================================
                GENERAL INFORMATION
            ================================================== */}

            <div className="border rounded mb-4">

                <SectionHeader title="PPMP Information" />

                <div className="px-4 pb-3 pt-2">
                    <div className="row g-4">

                        <InfoField label="PPMP Number">
                            {ppmp.ppmp_number || "-"}
                        </InfoField>

                        <InfoField label="Fiscal Year">
                            FY {ppmp.fiscal_year || "-"}
                        </InfoField>

                        <InfoField label="Department">
                            {ppmp.department_name || "-"}
                        </InfoField>

                        <InfoField label="PPMP Type">
                            <span className="badge" style={typeBadgeStyle}>
                                {isSupplemental ? "Supplemental" : "Regular"}
                            </span>
                        </InfoField>

                        <InfoField label="Source of Funds">
                            {ppmp.source_of_funds || "-"}
                        </InfoField>

                        <InfoField label="Status">
                            <span
                                className="badge"
                                style={{
                                    backgroundColor: "#F3F4F6",
                                    color: "#6B7280",
                                    border: "1px solid #D1D5DB",
                                    fontWeight: 600,
                                }}
                            >
                                {formatStatus(ppmp.status)}
                            </span>
                        </InfoField>

                        <InfoField label="Total Budget">
                            <span style={{ color: CRIMSON }}>
                                {formatCurrency(ppmp.total_budget)}
                            </span>
                        </InfoField>

                        <InfoField label="Created By">
                            {ppmp.created_by_name || "-"}
                        </InfoField>

                        <InfoField label="Date Created">
                            {formatDate(ppmp.created_at)}
                        </InfoField>

                        {ppmp.selected_uacs_object_code ? (
                            <>
                                <InfoField label="UACS Object Code">
                                    {ppmp.selected_uacs_object_code.object_code || "-"}
                                </InfoField>

                                <InfoField label="Sub-Object Code Description">
                                    {ppmp.selected_uacs_sub_object_code?.description || "No Sub-Object Code saved."}
                                </InfoField>

                                <InfoField label="UACS Code">
                                    {ppmp.selected_uacs_sub_object_code?.uacs_code
                                        || ppmp.selected_uacs_object_code.uacs_code
                                        || "-"}
                                </InfoField>
                            </>
                        ) : (
                            <InfoField label="UACS Budget Category" cols="col-12" plain>
                                <span className="text-muted">No budget category selected yet.</span>
                            </InfoField>
                        )}

                    </div>
                </div>

            </div>

            {/* =================================================
                ITEM STATUS
            ================================================== */}

            <div className="border rounded mb-4">

                <SectionHeader title="Item Status" />

                <div className="px-3 pb-3 pt-1">
                    <div
                        style={{
                            display: "grid",
                            gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
                            gap: "12px",
                        }}
                    >
                        {[
                            { key: "FOR_REVIEW", label: "For Review", count: reviewCount },
                            { key: "READY", label: "Ready", count: readyCount },
                            { key: "REJECTED", label: "Rejected", count: rejectedCount },
                        ].map(({ key, label, count }) => {
                            const tone =
                                key === "TOTAL"
                                    ? { color: INK, border: `1px solid ${BORDER}` }
                                    : getStatusStyle(key);

                            return (
                                <div
                                    key={key}
                                    style={{
                                        borderRadius: "10px",
                                        border: tone.border,
                                        backgroundColor: "#FFFFFF",
                                        padding: "10px 14px",
                                    }}
                                >
                                    <div
                                        className="text-uppercase fw-bold"
                                        style={{
                                            fontSize: "11px",
                                            letterSpacing: "0.03em",
                                            color: tone.color,
                                            fontFamily,
                                        }}
                                    >
                                        {label}
                                    </div>

                                    <div
                                        className="fw-bold"
                                        style={{
                                            fontSize: "20px",
                                            lineHeight: 1.2,
                                            marginTop: "4px",
                                            color: tone.color,
                                            fontFamily,
                                        }}
                                    >
                                        {count}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

            </div>

            {/* =================================================
                PPMP ITEMS
            ================================================== */}

            <div className="border rounded">

                <SectionHeader title="PPMP Items">
                    <span className="small text-muted fw-normal">
                        {items.length} item{items.length !== 1 ? "s" : ""}
                    </span>
                </SectionHeader>

                <div className="table-responsive">
                    <table className="table align-middle mb-0">

                        <thead>
                            <tr style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)" }}>
                                <Th align="text-start" className="ps-3" style={{ minWidth: "180px" }}>Item</Th>
                                <Th align="text-start" style={{ minWidth: "240px" }}>Specification</Th>
                                <Th>Qty</Th>
                                <Th>Unit</Th>
                                <Th>Unit Cost</Th>
                                <Th>Total</Th>
                                <Th>Quarter</Th>
                                <Th style={{ width: "160px" }}>Status</Th>
                                <Th style={{ width: "190px" }}>Action</Th>
                            </tr>
                        </thead>

                        <tbody>
                            {visibleItems.length === 0 ? (
                                <tr>
                                    <td colSpan="9" className="text-center py-4 text-muted">
                                        No items found.
                                    </td>
                                </tr>
                            ) : (
                                visibleItems.map((item) => {
                                    const isNewProduct =
                                        !item.product && item.requested_product_name;

                                    return (
                                        <tr key={item.id}>

                                            {/* Item */}
                                            <td className="ps-3">
                                                <div className="fw-semibold" style={{ color: "#1F2329" }}>
                                                    {item.requested_product_name || item.product_name || "-"}
                                                </div>

                                                {isNewProduct && (
                                                    <div style={{ fontSize: "11px", color: CRIMSON, marginTop: "3px" }}>
                                                        New product request
                                                    </div>
                                                )}

                                                {item.product && (
                                                    <div style={{ fontSize: "11px", color: "#6B7280", marginTop: "3px" }}>
                                                        Product linked
                                                    </div>
                                                )}
                                            </td>

                                            {/* Specification */}
                                            <td style={{ minWidth: "220px" }}>
                                                <div
                                                    style={{
                                                        maxWidth: "280px",
                                                        whiteSpace: "normal",
                                                        wordBreak: "break-word",
                                                        lineHeight: "1.4",
                                                    }}
                                                >
                                                    {item.specification || "-"}
                                                </div>

                                                {item.reason && (
                                                    <div style={{ marginTop: "5px", fontSize: "11px", color: "#6B7280" }}>
                                                        <strong>Purpose:</strong> {item.reason}
                                                    </div>
                                                )}
                                            </td>

                                            {/* Quantity */}
                                            <td className="text-center">{item.quantity ?? "-"}</td>

                                            {/* Unit */}
                                            <td className="text-center">{item.unit || "-"}</td>

                                            {/* Unit Cost */}
                                            <td className="text-center">
                                                {formatCurrency(item.estimated_unit_cost)}
                                            </td>

                                            {/* Total */}
                                            <td className="fw-bold text-center">
                                                {formatCurrency(item.estimated_total_cost ?? item.line_total)}
                                            </td>

                                            {/* Quarter */}
                                            <td className="text-center">
                                                {item.quarter_allocations?.length > 0 ? (
                                                    <div
                                                        style={{
                                                            display: "flex",
                                                            flexDirection: "column",
                                                            gap: "2px",
                                                            fontSize: "12px",
                                                        }}
                                                    >
                                                        {item.quarter_allocations.map((allocation) => (
                                                            <span key={allocation.quarter}>
                                                                <strong>{allocation.quarter}:</strong>{" "}
                                                                {allocation.quantity}
                                                            </span>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    "-"
                                                )}
                                            </td>

                                            {/* Status */}
                                            <td className="text-center">
                                                <span
                                                    className="badge"
                                                    style={{
                                                        ...getStatusStyle(item.status),
                                                        fontSize: "11px",
                                                        padding: "7px 9px",
                                                        fontWeight: 600,
                                                        whiteSpace: "nowrap",
                                                    }}
                                                >
                                                    {getStatusLabel(item.status)}
                                                </span>
                                            </td>

                                            {/* Action */}
                                            <td className="text-center">
                                                {item.status === "FOR_REVIEW" ? (
                                                    <button
                                                        type="button"
                                                        className="btn btn-sm"
                                                        onClick={() => handleReviewItem(item)}
                                                        style={actionButtonStyle}
                                                    >
                                                        Review Item
                                                    </button>
                                                ) : item.pending_product?.status === "PENDING" ? (
                                                    <span
                                                        className="small"
                                                        style={{ color: "#8A6D00", fontWeight: 600, whiteSpace: "nowrap" }}
                                                    >
                                                        Product Pending Approval
                                                    </span>
                                                ) : item.status === "REJECTED" ? (
                                                    <button
                                                        type="button"
                                                        className="btn btn-sm"
                                                        onClick={() => handleOpenAssignModal(item)}
                                                        style={actionButtonStyle}
                                                    >
                                                        Assign Standardized Item
                                                    </button>
                                                ) : (
                                                    <span
                                                        className="small"
                                                        style={{ color: "#26734D", fontWeight: 600, whiteSpace: "nowrap" }}
                                                    >
                                                        ✓ Ready
                                                    </span>
                                                )}
                                            </td>

                                        </tr>
                                    );
                                })
                            )}
                        </tbody>

                    </table>
                </div>

            </div>

            {/* =================================================
                PAGINATION
            ================================================== */}

            <div className="d-flex justify-content-between align-items-center mt-3 mb-4">

                <span className="small text-muted">
                    Showing{" "}
                    {items.length === 0 ? 0 : (safePage - 1) * pageSize + 1}
                    -
                    {Math.min(safePage * pageSize, items.length)}{" "}
                    of {items.length} items
                </span>

                <nav>
                    <ul className="pagination pagination-sm mb-0">

                        <li className={`page-item ${safePage === 1 ? "disabled" : ""}`}>
                            <button
                                type="button"
                                className="page-link"
                                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                            >
                                ‹
                            </button>
                        </li>

                        <CompactPageNumbers currentPage={safePage} totalPages={pageCount} onPageChange={setCurrentPage} />

                        <li className={`page-item ${safePage === pageCount ? "disabled" : ""}`}>
                            <button
                                type="button"
                                className="page-link"
                                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, pageCount))}
                            >
                                ›
                            </button>
                        </li>

                    </ul>
                </nav>

            </div>

            {/* =================================================
                MODALS
            ================================================== */}

            <PPMPItemReviewModal
                show={showItemReviewModal}
                item={selectedReviewItem}
                onClose={handleCloseReviewModal}
                onSuccess={() => loadPPMP({ silent: true })}
            />

            <AssignStandardizedItemModal
                show={showAssignModal}
                item={selectedReviewItem}
                standardizedItems={standardizedItems}
                loading={assignLoading}
                onClose={handleCloseAssignModal}
                onAssign={handleAssignStandardizedItem}
            />

        </ProcurementLayout>
    );
};

export default PPMPDetails;
