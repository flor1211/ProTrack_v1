import CompactPageNumbers from '../../../components/CompactPageNumbers.jsx';
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import BACLayout from "../../../layouts/BACLayout";
import BudgetObjectCell from "../../../components/procurement/BudgetObjectCell";

import {
    getPRDetails,
    startBACProcurementActivity,
} from "../../../services/procurementService";

/* Route of the BAC Queue page (BACPRList). Change here if your route differs. */
const BAC_LIST_ROUTE = "/bac/pr";

/* ---------- Design tokens ---------- */
const CRIMSON = "var(--brand-primary)";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";
/* Explicit font stack — matches Bootstrap's default so cards, tables,
   and buttons all render the SAME typeface as the other pages. */
const fontFamily = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

const styles = {
    /* ---------- Summary card ---------- */
    statCard: {
        borderRadius: "12px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#ffffff",
        padding: "18px 20px",
    },
    startBtn: {
        marginLeft: "auto",
        height: "40px",
        borderRadius: "6px",
        border: "none",
        padding: "0 18px",
        fontSize: "15px",
        fontWeight: 600,
        color: "var(--brand-primary-foreground)",
        backgroundColor: CRIMSON,
        display: "flex",
        alignItems: "center",
        gap: "8px",
        cursor: "pointer",
        whiteSpace: "nowrap",
        fontFamily,
    },
};

/* ---------- Icons (inline SVG, same style as the other pages) ---------- */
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
            <path d="M8 2L2 8L8 14" stroke="var(--brand-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
    </button>
);

const IconPlay = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke="#FFFFFF" strokeWidth="2"/>
        <path d="M10 8.5l5 3.5-5 3.5v-7z" fill="#FFFFFF"/>
    </svg>
);

/* ---------- Helpers ---------- */
const formatCurrency = (amount) =>
    Number(amount || 0).toLocaleString("en-PH", {
        style: "currency",
        currency: "PHP",
    });

const formatMethod = (method) => {
    if (!method) return "-";

    return String(method)
        .replaceAll("_", " ")
        .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

/* Letter month, same as the Fiscal Year pages */
const formatDate = (date) => {
    if (!date) return "-";

    const parsed = new Date(date);
    if (Number.isNaN(parsed.getTime())) return "-";

    return parsed.toLocaleString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
};

const statusBadge = (status) => {
    if (status === "AWAITING_BAC") {
        return { label: "Needs BAC Action", bg: "#FFF3CD", color: "#8A6D00" };
    }
    if (status === "BAC_IN_PROGRESS") {
        return { label: "BAC Processing", bg: "#E6F4EA", color: "#1E7E34" };
    }
    return {
        label: String(status || "Unknown").replaceAll("_", " "),
        bg: "#EAEAEA",
        color: "#555555",
    };
};

const StatusBadge = ({ status }) => {
    const badge = statusBadge(status);

    return (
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
    );
};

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

const PageTitle = ({ title, subtitle, onBack, children }) => (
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
        {children}
    </div>
);

const BACPRDetails = () => {
    const navigate = useNavigate();
    const { id } = useParams();

    const [purchaseRequest, setPurchaseRequest] = useState(null);
    const [loading, setLoading] = useState(true);
    const [starting, setStarting] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 10;

    const goBack = () => navigate(BAC_LIST_ROUTE);

    useEffect(() => {
        loadPR();
    }, [id]);

    const loadPR = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getPRDetails(id);
            const data = response?.data?.data ?? response?.data;

            setPurchaseRequest(data);
        } catch (err) {
            console.error(err);

            setError(
                err?.response?.data?.message ??
                err?.response?.data?.error ??
                "Unable to load the Purchase Request."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleStart = async () => {
        const activity = purchaseRequest?.procurement_activity;

        if (!activity || activity.status !== "AWAITING_BAC") return;

        const confirmed = window.confirm(
            `Start BAC processing for ${purchaseRequest.pr_number}?`
        );

        if (!confirmed) return;

        try {
            setStarting(true);
            setError("");
            setSuccess("");

            const response = await startBACProcurementActivity(id);

            setSuccess(
                response?.data?.message ??
                "BAC processing started successfully."
            );

            await loadPR();
        } catch (err) {
            console.error(err);

            setError(
                err?.response?.data?.message ??
                "Unable to start BAC processing."
            );
        } finally {
            setStarting(false);
        }
    };

    if (loading) {
        return (
            <BACLayout>
                <PageTitle
                    title="BAC Processing"
                    subtitle="Review the Purchase Request and continue the BAC procurement process."
                    onBack={goBack}
                />

                <div className="border rounded">
                    <div className="text-center py-5">
                        <div className="spinner-border" style={{ color: "var(--brand-primary)" }} />
                    </div>
                </div>
            </BACLayout>
        );
    }

    if (error && !purchaseRequest) {
        return (
            <BACLayout>
                <PageTitle
                    title="BAC Processing"
                    subtitle="Review the Purchase Request and continue the BAC procurement process."
                    onBack={goBack}
                />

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
            </BACLayout>
        );
    }

    const items = purchaseRequest?.items || [];
    const activity = purchaseRequest?.procurement_activity;
    const awaiting = activity?.status === "AWAITING_BAC";

    const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
    const safePage = Math.min(currentPage, pageCount);
    const visibleItems = items.slice((safePage - 1) * pageSize, safePage * pageSize);

    return (
        <BACLayout>

            <PageTitle
                title="BAC Processing"
                subtitle="Review the Purchase Request and continue the BAC procurement process."
                onBack={goBack}
            />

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

            {success && (
                <div
                    className="alert"
                    style={{
                        backgroundColor: "#E6F4EA",
                        border: "1px solid #CDE7D5",
                        color: "#1E7E34",
                        fontFamily,
                    }}
                >
                    {success}
                </div>
            )}

            {/* Summary card (PR number, status, department, amount + action) */}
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
                            {purchaseRequest?.pr_number || "-"}
                        </h3>
                        <StatusBadge status={activity?.status} />
                    </div>

                    <p className="mb-0 mt-1" style={{ fontSize: "0.88rem", color: MUTED, fontFamily }}>
                        {purchaseRequest?.department_name || "Department"} • {formatCurrency(purchaseRequest?.total_amount)}
                    </p>
                </div>

                {awaiting && (
                    <button
                        type="button"
                        style={{
                            ...styles.startBtn,
                            opacity: starting ? 0.65 : 1,
                            cursor: starting ? "not-allowed" : "pointer",
                        }}
                        onClick={handleStart}
                        disabled={starting}
                    >
                        {starting ? (
                            <>
                                <span className="spinner-border spinner-border-sm" />
                                Starting...
                            </>
                        ) : (
                            <>
                                <IconPlay />
                                Start BAC Processing
                            </>
                        )}
                    </button>
                )}
            </div>

            {/* Purchase Request Information */}
            <div className="border rounded mb-4">

                <div
                    className="d-flex align-items-center gap-2 px-3 py-3"
                    style={{ backgroundColor: "#ffffff", color: "var(--brand-primary)", borderRadius: "0.375rem 0.375rem 0 0" }}
                >
                    <span className="fw-bold">Purchase Request Information</span>
                </div>

                <div className="px-4 pb-3 pt-2">

                    <div className="row g-4">

                        <InfoField label="Fiscal Year" cols="col-md-4">
                            {purchaseRequest?.fiscal_year
                                ? `FY ${purchaseRequest.fiscal_year}`
                                : "-"}
                        </InfoField>

                        <InfoField label="Created By" cols="col-md-4">
                            {purchaseRequest?.created_by_name || "-"}
                        </InfoField>

                        <InfoField label="PR Status" cols="col-md-4">
                            {purchaseRequest?.status || "-"}
                        </InfoField>

                        <InfoField label="Procurement Method" cols="col-md-4">
                            {formatMethod(activity?.procurement_method)}
                        </InfoField>

                        <InfoField label="BAC Requirement" cols="col-md-4">
                            {activity?.requires_bac ? "Required" : "Not Required"}
                        </InfoField>

                        {activity?.bac_started_at && (
                            <>
                                <InfoField label="BAC Started By" cols="col-md-4">
                                    {activity?.bac_started_by?.name || "-"}
                                </InfoField>

                                <InfoField label="BAC Started At" cols="col-md-4">
                                    {formatDate(activity.bac_started_at)}
                                </InfoField>
                            </>
                        )}

                        <InfoField label="Purpose" cols="col-12" plain>
                            {purchaseRequest?.purpose || "-"}
                        </InfoField>

                        {activity?.procurement_rule?.description && (
                            <InfoField label="Method Basis" cols="col-12" plain>
                                {activity.procurement_rule.description}
                            </InfoField>
                        )}

                    </div>

                </div>

            </div>

            {/* Procurement Items */}
            <div className="border rounded">

                <div
                    className="d-flex align-items-center justify-content-between px-3 py-3"
                    style={{ backgroundColor: "#ffffff", borderRadius: "0.375rem 0.375rem 0 0" }}
                >
                    <span className="fw-bold" style={{ color: "var(--brand-primary)" }}>Procurement Items</span>
                </div>

                <div className="table-responsive">

                    <table className="table align-middle mb-0">

                        <thead>

                            <tr style={{ backgroundColor: "var(--brand-primary)" }}>

                                <th className="text-uppercase small fw-semibold py-3 ps-3 " style={{ backgroundColor: "var(--brand-primary)" }}>Item</th>

                                <th className="text-uppercase small fw-semibold py-3 " style={{ backgroundColor: "var(--brand-primary)" }}>Budget Object</th>

                                <th className="text-uppercase small fw-semibold py-3 " style={{ backgroundColor: "var(--brand-primary)" }}>Specification</th>

                                <th className="text-uppercase small fw-semibold py-3 text-center" style={{ backgroundColor: "var(--brand-primary)" }}>Qty</th>

                                <th className="text-uppercase small fw-semibold py-3 text-end" style={{ backgroundColor: "var(--brand-primary)" }}>Unit Cost</th>

                                <th className="text-uppercase small fw-semibold py-3 pe-3 text-end" style={{ backgroundColor: "var(--brand-primary)" }}>Total</th>

                            </tr>

                        </thead>

                        <tbody>

                            {

                                visibleItems.length === 0 ?

                                    (
                                        <tr>
                                            <td colSpan="6" className="text-center py-4 text-muted">
                                                No procurement items found.
                                            </td>
                                        </tr>
                                    )

                                    :

                                    visibleItems.map((item) => (

                                        <tr key={item.id}>

                                            <td className="ps-3 fw-semibold">

                                                {item.item_name}

                                            </td>

                                            <td>
                                                <BudgetObjectCell
                                                    code={item.budget_object_code}
                                                    name={item.budget_object_name}
                                                    source={item.budget_object_source}
                                                    confidence={item.budget_object_confidence}
                                                    reasoning={item.budget_object_reasoning}
                                                    reviewRequired={item.budget_object_review_required}
                                                    variant="detailed"
                                                />
                                            </td>

                                            <td>

                                                {item.specification}

                                            </td>

                                            <td className="text-center">

                                                {item.quantity}

                                            </td>

                                            <td className="text-end text-nowrap">

                                                {formatCurrency(item.unit_cost)}

                                            </td>

                                            <td className="text-end text-nowrap fw-semibold pe-3">

                                                {formatCurrency(item.line_total)}

                                            </td>

                                        </tr>

                                    ))

                            }

                        </tbody>

                    </table>

                </div>

            </div>

            {/* Footer / pagination - matches FiscalYearDetails */}
            <div className="d-flex justify-content-between align-items-center mt-3 mb-4">
                <span className="small text-muted">
                    Showing {items.length === 0 ? 0 : (safePage - 1) * pageSize + 1}-{Math.min(safePage * pageSize, items.length)} of {items.length} items
                </span>
                <nav>
                    <ul className="pagination pagination-sm mb-0">
                        <li className={`page-item ${safePage === 1 ? "disabled" : ""}`}>
                            <button className="page-link" onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}>
                                ‹
                            </button>
                        </li>
                        <CompactPageNumbers currentPage={safePage} totalPages={pageCount} onPageChange={setCurrentPage} />
                        <li className={`page-item ${safePage === pageCount ? "disabled" : ""}`}>
                            <button className="page-link" onClick={() => setCurrentPage((prev) => Math.min(prev + 1, pageCount))}>
                                ›
                            </button>
                        </li>
                    </ul>
                </nav>
            </div>

        </BACLayout>
    );
};

export default BACPRDetails;
