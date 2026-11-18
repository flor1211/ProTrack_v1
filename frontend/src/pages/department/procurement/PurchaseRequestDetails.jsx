import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import DepartmentLayout from "../../../layouts/DepartmentLayout";
import BudgetObjectCell from "../../../components/procurement/BudgetObjectCell";

import {
    getPurchaseRequestDetails,

    downloadPurchaseRequestDocx,
    downloadPurchaseRequestPdf
} from "../../../services/procurementService";
import { useAlert } from "../../../contexts/useAlert";

/* ---------- Typography tokens (same as PPMPDetails) ---------- */
const CRIMSON = "var(--brand-primary)";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const fontFamily = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

const primaryButton = {
    border: "none",
    borderRadius: "8px",
    backgroundColor: CRIMSON,
    color: "var(--brand-primary-foreground)",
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

const PurchaseRequestDetails = () => {
    const { showAlert } = useAlert();

    const navigate = useNavigate();
    const { id } = useParams();

    const [loading, setLoading] = useState(true);

    const [purchaseRequest, setPurchaseRequest] = useState(null);

    const [error, setError] = useState("");

    const [downloadingPdf, setDownloadingPdf] = useState(false);

    const handleDownloadPdf = async () => {
        try {
            setDownloadingPdf(true);
            await downloadPurchaseRequestPdf(id);
        } catch (error) {
            console.error(error);
            showAlert({ type: "error", message: "Failed to download the Purchase Order PDF." });
        } finally {
            setDownloadingPdf(false);
        }
    };

    const [downloadingDocx, setDownloadingDocx] = useState(false);

    const handleDownloadDocx = async () => {
        try {
            setDownloadingDocx(true);
            await downloadPurchaseRequestDocx(id);
        } catch (error) {
            console.error(error);
            showAlert({ type: "error", message: "Failed to download the Purchase Request docx." });
        } finally {
            setDownloadingDocx(false);
        }
    };

    useEffect(() => {
        loadPurchaseRequest();
    }, [id]);

    const loadPurchaseRequest = async () => {

        try {

            setLoading(true);

            const response =
                await getPurchaseRequestDetails(id);

            setPurchaseRequest(
                response.data.data
            );

        } catch (error) {

            console.error(error);

            setError(
                error.response?.data?.message ??
                "Unable to load Purchase Request."
            );

        } finally {

            setLoading(false);

        }

    };

    const formatCurrency = (amount) => {

        return Number(amount || 0).toLocaleString(
            "en-PH",
            {
                style: "currency",
                currency: "PHP",
            }
        );

    };

    const formatDate = (date) => {

        if (!date) return "-";

        return new Date(date).toLocaleString(
            "en-PH",
            {
                year: "numeric",
                month: "long",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
            }
        );

    };

    const formatStatusLabel = (status) => {

        if (!status) return "-";

        const text = String(status).replaceAll("_", " ").toLowerCase();

        return text.charAt(0).toUpperCase() + text.slice(1);

    };

    const getStatusBadge = (status) => {

        switch (status) {

            case "DRAFT":
                return "secondary";

            case "SUBMITTED":
                return "primary";

            case "REVIEWED":
                return "info";

            case "APPROVED":
                return "success";

            case "REJECTED":
                return "danger";

            default:
                return "secondary";

        }

    };

    // Presentation-only helper: maps the variant returned by
    // getStatusBadge() to pill colors. Does not touch the
    // status logic above.
    const badgeColors = {
        secondary: { bg: "#F1F1F1", color: "#6B6B6B" },
        primary: { bg: "#FFF4DA", color: "#B8860B" },
        info: { bg: "#E0F3F8", color: "#1E86A8" },
        success: { bg: "#E3F6E8", color: "#1E8E4C" },
        danger: { bg: "#FCE6E6", color: "#C0392B" },
    };

    // Pill sizing matches the PPMPDetails badges (0.75rem, 600, px-3 py-2)
    const renderStatusPill = (status) => {

        const variant = getStatusBadge(status);
        const colors = badgeColors[variant] || badgeColors.secondary;

        return (
            <span
                className="badge rounded-pill px-3 py-2"
                style={{
                    backgroundColor: colors.bg,
                    color: colors.color,
                    fontWeight: 600,
                    fontSize: "0.75rem",
                }}
            >
                {formatStatusLabel(status)}
            </span>
        );

    };

    // shared style tokens
    const cardStyle = {
        backgroundColor: "#FFFFFF",
        borderRadius: "14px",
        boxShadow: "0 2px 10px rgba(0,0,0,0.06)",
        border: "1px solid #F0F0F0",
        overflow: "hidden",
    };

    const cardHeaderStyle = {
        padding: "12px 18px",
        borderBottom: "1px solid #F0F0F0",
    };

    // Section titles: bold, 1rem (same as PPMPDetails "fw-bold" titles)
    const cardTitleStyle = {
        margin: 0,
        fontWeight: 700,
        color: "var(--brand-primary)",
        fontSize: "1rem",
    };

    // Field labels: uppercase, small, bold, muted (same as PPMPDetails InfoField)
    const labelStyle = {
        display: "block",
        fontSize: "0.875rem",
        color: MUTED,
        fontWeight: 700,
        textTransform: "uppercase",
        letterSpacing: "0.5px",
        marginBottom: "4px",
    };

    // Field values: 1rem, bold, black (same as PPMPDetails InfoField)
    const valueStyle = {
        fontSize: "1rem",
        fontWeight: 700,
        color: "#000000",
        lineHeight: 1.6,
    };

    // Table headers: uppercase, small, semibold (same as PPMPDetails table)
    const thStyle = {
        padding: "12px 16px",
        textAlign: "left",
        color: "var(--brand-primary-foreground)",
        fontSize: "0.875rem",
        fontWeight: 600,
        textTransform: "uppercase",
        whiteSpace: "nowrap",
    };

    // Table cells: 1rem body text (same as PPMPDetails table)
    const tdStyle = {
        padding: "12px 16px",
        fontSize: "1rem",
        color: "#3A3A3A",
        verticalAlign: "middle",
        borderBottom: "1px solid #F5F5F5",
    };

    // Compact budget boxes: label/value sizes match PPMPDetails Item Status cards
    const budgetLabelStyle = {
        display: "block",
        fontSize: "11px",
        fontWeight: 700,
        textTransform: "uppercase",
        letterSpacing: "0.03em",
        color: MUTED,
        marginBottom: "4px",
    };

    const budgetValueStyle = {
        fontWeight: 700,
        margin: 0,
        fontSize: "20px",
        lineHeight: 1.2,
        color: "#2B2B2B",
    };

    const budgetBoxStyle = {
        border: "1px solid #F0F0F0",
        borderRadius: "10px",
        padding: "10px 14px",
    };

    // Back button + title row, used on every return path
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
                onClick={() => navigate(-1)}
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

                <h4
                    style={{
                        margin: 0,
                        fontWeight: 700,
                        fontSize: "1.4rem",
                        color: "#1F2329",
                        fontFamily,
                    }}
                >

                    Purchase Request Details

                </h4>

                <p
                    style={{
                        margin: 0,
                        color: "#6B6B6B",
                        fontSize: "0.88rem",
                        fontFamily,
                    }}
                >

                    {subtitle}

                </p>

            </div>

        </div>

    );

    if (loading) {

        return (

            <DepartmentLayout>

                <PageTitleRow subtitle="Loading..." />

                <div style={{ textAlign: "center", padding: "60px 0" }}>

                    <div
                        className="spinner-border"
                        style={{ color: "var(--brand-primary)" }}
                    />

                </div>

            </DepartmentLayout>

        );

    }

    if (error) {

        return (

            <DepartmentLayout>

                <PageTitleRow subtitle="Details" />

                <div
                    style={{
                        backgroundColor: "#FCE6E6",
                    color: "#7A1620",
                        borderRadius: "10px",
                        padding: "16px 20px",
                        fontSize: "1rem",
                        fontWeight: 500,
                    }}
                >

                    {error}

                </div>

            </DepartmentLayout>

        );

    }

    const grandTotal = purchaseRequest.items.reduce(
        (sum, item) => sum + Number(item.line_total),
        0
    );

    return (

        <DepartmentLayout>

            <PageTitleRow subtitle="View Purchase Request information and procurement items." />

            {/* ========================= */}
            {/* Header */}
            {/* ========================= */}


            <div
                style={{
                    ...cardStyle,
                    marginBottom: "20px",
                    overflow: "hidden",
                    border: "1px solid #E8EAF0",
                    borderRadius: "14px",
                    background: "#FFFFFF",
                    boxShadow: "0 4px 16px rgba(16, 24, 40, 0.04)",
                }}
            >
                <div
                    style={{
                        padding: "22px 24px",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        flexWrap: "wrap",
                        gap: "20px",
                    }}
                >
                    {/* Purchase Request Information */}
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "14px",
                            minWidth: 0,
                            flex: "1 1 260px",
                        }}
                    >
                        <div
                            style={{
                                width: "48px",
                                height: "48px",
                                minWidth: "48px",
                                borderRadius: "12px",
                                background: "#FFF1F2",
                                color: CRIMSON,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontSize: "22px",
                            }}
                        >
                            <i className="bi bi-file-earmark-text" />
                        </div>

                        <div style={{ minWidth: 0 }}>
                            <h3
                                style={{
                                    fontWeight: 750,
                                    margin: 0,
                                    color: INK,
                                    fontSize: "1.2rem",
                                    lineHeight: 1.4,
                                    fontFamily,
                                    overflowWrap: "anywhere",
                                }}
                            >
                                {purchaseRequest.pr_number}
                            </h3>

                            <p
                                style={{
                                    margin: "4px 0 0",
                                    color: MUTED,
                                    fontSize: "0.88rem",
                                    fontFamily,
                                }}
                            >
                                Purchase Request
                            </p>

                            <div style={{ marginTop: "9px" }}>
                                {renderStatusPill(purchaseRequest.status)}
                            </div>
                        </div>
                    </div>

                    {/* Export Actions */}
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "10px",
                            flexWrap: "wrap",
                            flex: "0 1 auto",
                        }}
                    >
                        <button
                            type="button"
                            style={{
                                ...primaryButton,
                                display: "inline-flex",
                                alignItems: "center",
                                justifyContent: "center",
                                gap: "8px",
                                padding: "10px 15px",
                                borderRadius: "9px",
                                backgroundColor: "#FFFFFF",
                                color: CRIMSON,
                                border: `1px solid ${CRIMSON}`,
                                fontSize: "0.88rem",
                                fontWeight: 600,
                                whiteSpace: "nowrap",
                                opacity: downloadingPdf ? 0.65 : 1,
                                cursor: downloadingPdf ? "not-allowed" : "pointer",
                                transition: "all 0.2s ease",
                            }}
                            onClick={handleDownloadPdf}
                            disabled={downloadingPdf || downloadingDocx}
                        >
                            <i
                                className={
                                    downloadingPdf
                                        ? "bi bi-arrow-repeat"
                                        : "bi bi-file-earmark-pdf"
                                }
                            />
                            {downloadingPdf ? "Preparing PDF..." : "Download PDF"}
                        </button>

                        <button
                            type="button"
                            style={{
                                ...primaryButton,
                                display: "inline-flex",
                                alignItems: "center",
                                justifyContent: "center",
                                gap: "8px",
                                padding: "10px 15px",
                                borderRadius: "9px",
                                backgroundColor: CRIMSON,
                                color: "var(--brand-primary-foreground)",
                                border: `1px solid ${CRIMSON}`,
                                fontSize: "0.88rem",
                                fontWeight: 600,
                                whiteSpace: "nowrap",
                                opacity: downloadingDocx ? 0.65 : 1,
                                cursor: downloadingDocx ? "not-allowed" : "pointer",
                                transition: "all 0.2s ease",
                            }}
                            onClick={handleDownloadDocx}
                            disabled={downloadingDocx || downloadingPdf}
                        >
                            <i
                                className={
                                    downloadingDocx
                                        ? "bi bi-arrow-repeat"
                                        : "bi bi-file-earmark-word"
                                }
                            />
                            {downloadingDocx ? "Preparing Word..." : "Download Word"}
                        </button>
                    </div>
                </div>
            </div>


            <div
                style={{
                    display: "flex",
                    gap: "20px",
                    flexWrap: "wrap",
                    alignItems: "flex-start",
                    marginBottom: "20px",
                }}
            >

                {/* ===================================== */}
                {/* Purchase Request Information */}
                {/* ===================================== */}

                <div style={{ flex: "1 1 620px", minWidth: "320px" }}>

                    <div style={cardStyle}>

                        <div style={cardHeaderStyle}>

                            <h5 style={cardTitleStyle}>

                                Purchase Request Information

                            </h5>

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

                                    <span style={labelStyle}>
                                        Purchase Request No.
                                    </span>

                                    <div style={valueStyle}>

                                        {purchaseRequest.pr_number}

                                    </div>

                                </div>

                                <div>

                                    <span style={labelStyle}>
                                        Fiscal Year
                                    </span>

                                    <div style={valueStyle}>

                                        FY {purchaseRequest.app?.fiscal_year}

                                    </div>

                                </div>

                                <div>

                                    <span style={labelStyle}>
                                        Department
                                    </span>

                                    <div style={valueStyle}>

                                        {purchaseRequest.department_name}

                                    </div>

                                </div>

                                <div>

                                    <span style={labelStyle}>
                                        Status
                                    </span>

                                    <div>

                                        {renderStatusPill(purchaseRequest.status)}

                                    </div>

                                </div>

                                <div style={{ gridColumn: "1 / -1" }}>

                                    <span style={labelStyle}>
                                        Purpose
                                    </span>

                                    <div
                                        style={{
                                            fontSize: "1rem",
                                            color: "#000000",
                                            lineHeight: 1.6,
                                        }}
                                    >

                                        {purchaseRequest.purpose}

                                    </div>

                                </div>

                            </div>

                            <hr
                                style={{
                                    border: "none",
                                    borderTop: "1px solid #F0F0F0",
                                    margin: "16px 0",
                                }}
                            />

                            <div
                                style={{
                                    display: "grid",
                                    gridTemplateColumns: "1fr 1fr",
                                    gap: "14px",
                                }}
                            >

                                <div>

                                    <span style={labelStyle}>
                                        Created By
                                    </span>

                                    <div style={valueStyle}>

                                        {purchaseRequest.created_by_name}

                                    </div>

                                </div>

                                <div>

                                    <span style={labelStyle}>
                                        Date Created
                                    </span>

                                    <div style={valueStyle}>

                                        {formatDate(
                                            purchaseRequest.created_at
                                        )}

                                    </div>

                                </div>

                            </div>

                        </div>

                    </div>

                </div>

                {/* ===================================== */}
                {/* Budget Summary */}
                {/* ===================================== */}

                <div style={{ flex: "1 1 280px", minWidth: "260px" }}>

                    <div style={cardStyle}>

                        <div style={cardHeaderStyle}>

                            <h5 style={cardTitleStyle}>

                                APP Budget Summary

                            </h5>

                        </div>

                        <div
                            style={{
                                padding: "14px",
                                display: "flex",
                                flexDirection: "column",
                                gap: "8px",
                            }}
                        >

                            <div style={budgetBoxStyle}>

                                <span style={budgetLabelStyle}>
                                    Approved APP Budget
                                </span>

                                <h4 style={budgetValueStyle}>

                                    {formatCurrency(
                                        purchaseRequest.app_budget
                                    )}

                                </h4>

                            </div>

                            <div style={budgetBoxStyle}>

                                <span style={budgetLabelStyle}>
                                    Committed Budget
                                </span>

                                <h4 style={budgetValueStyle}>

                                    {formatCurrency(
                                        purchaseRequest.committed_budget
                                    )}

                                </h4>

                            </div>

                            <div style={budgetBoxStyle}>

                                <span style={budgetLabelStyle}>
                                    Current Purchase Request
                                </span>

                                <h4 style={budgetValueStyle}>

                                    {formatCurrency(
                                        purchaseRequest.total_amount
                                    )}

                                </h4>

                            </div>

                            <div style={budgetBoxStyle}>

                                <span style={budgetLabelStyle}>
                                    Remaining Budget
                                </span>

                                <h4
                                    style={{
                                        ...budgetValueStyle,
                                        color: "var(--brand-primary)",
                                    }}
                                >

                                    {formatCurrency(
                                        purchaseRequest.remaining_budget
                                    )}

                                </h4>

                            </div>

                        </div>

                    </div>

                </div>

            </div>

            {/* ===================================== */}
            {/* Procurement Items */}
            {/* ===================================== */}

            <div style={{ ...cardStyle, marginBottom: "20px" }}>

                <div
                    style={{
                        ...cardHeaderStyle,
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                    }}
                >

                    <h5 style={cardTitleStyle}>

                        Procurement Items

                    </h5>

                    <span
                        className="badge rounded-pill px-3 py-2"
                        style={{
                            backgroundColor: "var(--brand-primary)",
                            color: "var(--brand-primary-foreground)",
                            fontWeight: 600,
                            fontSize: "0.75rem",
                        }}
                    >

                        {purchaseRequest.items.length} Item
                        {purchaseRequest.items.length > 1 ? "s" : ""}

                    </span>

                </div>

                <div>

                    {purchaseRequest.items.length === 0 ? (

                        <div
                            style={{
                                textAlign: "center",
                                padding: "60px 0",
                                color: "#9A9A9A",
                                fontSize: "1rem",
                            }}
                        >

                            <i
                                className="bi bi-box-seam"
                                style={{
                                    fontSize: "40px",
                                    display: "block",
                                    marginBottom: "12px",
                                }}
                            ></i>

                            No Procurement Items

                            <div style={{ fontSize: "0.875rem", marginTop: "4px" }}>
                                This Purchase Request does not contain any procurement items.
                            </div>

                        </div>

                    ) : (

                        <div style={{ overflowX: "auto" }}>

                            <table
                                style={{
                                    width: "100%",
                                    borderCollapse: "collapse",
                                }}
                            >

                                <thead>

                                    <tr style={{ backgroundColor: "var(--brand-primary)" }}>

                                        <th style={{ ...thStyle, paddingLeft: "18px", width: "15%" }}>
                                            Item
                                        </th>

                                        <th style={{ ...thStyle, width: "20%" }}>
                                            Budget Object
                                        </th>

                                        <th style={{ ...thStyle, width: "40%" }}>
                                            Specification
                                        </th>

                                        <th style={{ ...thStyle, textAlign: "center", width: "8%" }}>
                                            Qty
                                        </th>

                                        <th style={{ ...thStyle, textAlign: "center", width: "8%" }}>
                                            Unit
                                        </th>

                                        <th style={{ ...thStyle, textAlign: "center", width: "14%" }}>
                                            Unit Cost
                                        </th>

                                        <th style={{ ...thStyle, textAlign: "center", paddingRight: "18px", width: "15%" }}>
                                            Total
                                        </th>

                                    </tr>

                                </thead>

                                <tbody>

                                    {purchaseRequest.items.map((item) => (

                                        <tr key={item.id}>

                                            <td style={{ ...tdStyle, paddingLeft: "18px", fontWeight: 600, color: "#2B2B2B" }}>

                                                {item.item_name}

                                            </td>

                                            <td style={tdStyle}>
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

                                            <td style={tdStyle}>

                                                {item.specification}

                                            </td>

                                            <td style={{ ...tdStyle, textAlign: "center" }}>

                                                {item.quantity}

                                            </td>

                                            <td style={{ ...tdStyle, textAlign: "center" }}>

                                                {item.unit}

                                            </td>

                                            <td style={{ ...tdStyle, textAlign: "center", whiteSpace: "nowrap" }}>

                                                {formatCurrency(item.unit_cost)}

                                            </td>

                                            <td style={{ ...tdStyle, textAlign: "center", paddingRight: "18px", fontWeight: 700, color: "#2B2B2B", whiteSpace: "nowrap" }}>

                                                {formatCurrency(item.line_total)}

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
                                                fontSize: "1rem",
                                                color: "#2B2B2B",
                                            }}
                                        >

                                            Grand Total

                                        </td>

                                        <td
                                            style={{
                                                padding: "16px 18px",
                                                textAlign: "center",
                                                fontWeight: 700,
                                                fontSize: "1.1rem",
                                                color: "var(--brand-primary)",
                                                whiteSpace: "nowrap",
                                            }}
                                        >

                                            {formatCurrency(grandTotal)}

                                        </td>

                                    </tr>

                                </tfoot>

                            </table>

                        </div>

                    )}

                </div>

            </div>

            {/* ===================================== */}
            {/* Activity Timeline */}
            {/* ===================================== */}

            <div style={{ ...cardStyle, marginBottom: "20px" }}>

                <div style={cardHeaderStyle}>

                    <h5 style={cardTitleStyle}>

                        Activity Timeline

                    </h5>

                </div>

                <div style={{ padding: "20px" }}>

                    <ul
                        style={{
                            listStyle: "none",
                            margin: 0,
                            padding: 0,
                        }}
                    >

                        <li
                            style={{
                                display: "flex",
                                gap: "16px",
                            }}
                        >

                            <div
                                style={{
                                    display: "flex",
                                    flexDirection: "column",
                                    alignItems: "center",
                                    width: "12px",
                                }}
                            >

                                <span
                                    style={{
                                        width: "12px",
                                        height: "12px",
                                        borderRadius: "50%",
                                        backgroundColor: "var(--brand-primary)",
                                        flexShrink: 0,
                                        marginTop: "6px",
                                    }}
                                />

                                <span
                                    style={{
                                        flex: 1,
                                        width: "2px",
                                        backgroundColor: "#E8DADA",
                                        marginTop: "4px",
                                        marginBottom: "4px",
                                    }}
                                />

                            </div>

                            <div style={{ paddingBottom: "24px" }}>

                                <div
                                    style={{
                                        fontWeight: 700,
                                        color: "#000000",
                                        fontSize: "1rem",
                                    }}
                                >

                                    Created

                                </div>

                                <div
                                    style={{
                                        color: "#6B6B6B",
                                        fontSize: "0.88rem",
                                        marginTop: "2px",
                                    }}
                                >

                                    {purchaseRequest.created_by_name}

                                </div>

                                <div
                                    style={{
                                        color: MUTED,
                                        fontSize: "0.88rem",
                                        marginTop: "2px",
                                    }}
                                >

                                    {formatDate(
                                        purchaseRequest.created_at
                                    )}

                                </div>

                            </div>

                        </li>

                        <li
                            style={{
                                display: "flex",
                                gap: "16px",
                            }}
                        >

                            <div
                                style={{
                                    display: "flex",
                                    flexDirection: "column",
                                    alignItems: "center",
                                    width: "12px",
                                }}
                            >

                                <span
                                    style={{
                                        width: "12px",
                                        height: "12px",
                                        borderRadius: "50%",
                                        backgroundColor: purchaseRequest.approved_at
                                            ? "var(--brand-primary)"
                                            : "#FFFFFF",
                                        border: purchaseRequest.approved_at
                                            ? "none"
                                            : "2px solid #D9D9D9",
                                        flexShrink: 0,
                                        marginTop: "6px",
                                        boxSizing: "border-box",
                                    }}
                                />

                            </div>

                            <div>

                                <div
                                    style={{
                                        fontWeight: 700,
                                        color: "#000000",
                                        fontSize: "1rem",
                                    }}
                                >

                                    Approved

                                </div>

                                <div
                                    style={{
                                        color: "#6B6B6B",
                                        fontSize: "0.88rem",
                                        marginTop: "2px",
                                    }}
                                >

                                    {purchaseRequest.approved_by_name}

                                </div>

                                <div
                                    style={{
                                        color: MUTED,
                                        fontSize: "0.88rem",
                                        marginTop: "2px",
                                    }}
                                >

                                    {purchaseRequest.approved_at
                                        ? formatDate(
                                            purchaseRequest.approved_at
                                        )
                                        : "Waiting for Approval"}

                                </div>

                            </div>

                        </li>

                    </ul>

                </div>

            </div>

            {/* ===================================== */}
            {/* Actions */}
            {/* ===================================== */}

            <div
                style={{
                    display: "flex",
                    justifyContent: "flex-end",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "12px",
                }}
            >

                <div>

                    {purchaseRequest.status === "DRAFT" && (

                        <button
                            className="btn"
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "8px",
                                backgroundColor: "#1E8E4C",
                                color: "#FFFFFF",
                                border: "1px solid #1E8E4C",
                                borderRadius: "8px",
                                padding: "10px 18px",
                                fontSize: "1rem",
                                cursor: "pointer",
                            }}
                        >

                            Submit Purchase Request

                        </button>

                    )}

                    {purchaseRequest.status === "REJECTED" && (

                        <button
                            className="btn"
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "8px",
                                backgroundColor: "#B8860B",
                                color: "#FFFFFF",
                                border: "1px solid #B8860B",
                                borderRadius: "8px",
                                padding: "10px 18px",
                                fontSize: "1rem",
                                cursor: "pointer",
                            }}
                        >

                            Resubmit

                        </button>

                    )}

                </div>

            </div>

        </DepartmentLayout>

    );

};

export default PurchaseRequestDetails;
