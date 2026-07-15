import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { XCircle, CheckCircle2, Send } from "lucide-react";

import ProcurementHeadLayout from "../../../layouts/ProcurementHeadLayout";

import ApprovePRModal from '../../../components/procurement/modals/ApprovePRModal';
import RejectPRModal from '../../../components/procurement/modals/RejectPRModal';
import ForwardPRToBACModal from '../../../components/bac/modals/ForwardPRtoBACModal';

import {
    getPRDetails,
} from "../../../services/procurementService";

const PRApprove = () => {

    const navigate = useNavigate();
    const { id } = useParams();
    const [loading, setLoading] = useState(true);
    const [purchaseRequest, setPurchaseRequest] = useState(null);
    const [showApproveModal, setShowApproveModal] = useState(false);
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [showForwardModal, setShowForwardModal] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        loadPurchaseRequest();
    }, [id]);

    const loadPurchaseRequest = async () => {

        try {
            setLoading(true);
            const response =
                await getPRDetails(id);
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
    const getStatusBadge = (status) => {

        switch (status) {

            case "SUBMITTED":
                return "primary";

            case "UNDER_REVIEW":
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

    const renderStatusPill = (status, size = "md") => {

        const variant = getStatusBadge(status);
        const colors = badgeColors[variant] || badgeColors.secondary;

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
                }}
            >
                {status.replace("_", " ")}
            </span>
        );

    };

    // shared style tokens (mirrors PurchaseRequestDetails)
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

    const cardTitleStyle = {
        margin: 0,
        fontWeight: 700,
        color: "#7A1620",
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

    const CRIMSON = "#7A1620";

    const fontFamily =
        "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";

    const actionBtn = {
        border: "none",
        borderRadius: "8px",
        backgroundColor: CRIMSON,
        padding: "8px 16px",
        fontSize: "13px",
        fontWeight: 600,
        color: "#ffffff",
        cursor: "pointer",
        fontFamily,
        whiteSpace: "nowrap",
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
    };

    const outlineBtn = {
        border: `1px solid ${CRIMSON}`,
        borderRadius: "8px",
        backgroundColor: "#ffffff",
        padding: "8px 16px",
        fontSize: "13px",
        fontWeight: 600,
        color: CRIMSON,
        cursor: "pointer",
        fontFamily,
        whiteSpace: "nowrap",
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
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
                onClick={() => navigate("/head/pr")}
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
                    <path d="M8 2L2 8L8 14" stroke="#7A1620" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            </button>

            <div>

                <h4
                    style={{
                        margin: 0,
                        fontWeight: 700,
                        fontSize: "1.4rem",
                        color: "#1F2329",
                    }}
                >

                    Review Purchase Request

                </h4>

                <p
                    style={{
                        margin: 0,
                        color: "#6B6B6B",
                        fontSize: "0.88rem",
                    }}
                >

                    {subtitle}

                </p>

            </div>

        </div>

    );

    if (loading) {

        return (

            <ProcurementHeadLayout>

                <PageTitleRow subtitle="Loading..." />

                <div style={{ textAlign: "center", padding: "60px 0" }}>

                    <div
                        className="spinner-border"
                        style={{ color: "#7A1620" }}
                    />

                </div>

            </ProcurementHeadLayout>

        );

    }

    if (error) {

        return (

            <ProcurementHeadLayout>

                <PageTitleRow subtitle="Details" />

                <div
                    style={{
                        backgroundColor: "#FCE6E6",
                        color: "#C0392B",
                        borderRadius: "10px",
                        padding: "16px 20px",
                        fontSize: "14px",
                        fontWeight: 500,
                    }}
                >

                    {error}

                </div>

            </ProcurementHeadLayout>

        );

    }

    const grandTotal = purchaseRequest.items.reduce(
        (sum, item) => sum + Number(item.line_total),
        0
    );

    return (

        <ProcurementHeadLayout>

            <PageTitleRow subtitle="Review submitted Purchase Request before forwarding it for approval." />

            {/* ========================= */}
{/* Header */}
{/* ========================= */}

<div style={{ ...cardStyle, marginBottom: "20px" }}>

    <div style={{ padding: "18px 20px" }}>

        <div
            style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                flexWrap: "wrap",
                gap: "16px",
            }}
        >

            <div>

                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "14px",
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

                        {purchaseRequest.pr_number}

                    </h3>

                    {renderStatusPill(purchaseRequest.status, "lg")}

                </div>

                <div style={{ color: "#9A9A9A", fontSize: "13px", fontWeight: 500, marginTop: "4px" }}>

                    Purchase Request

                </div>

            </div>

            <div
                style={{
                    display: "flex",
                    gap: "10px",
                    flexWrap: "wrap",
                    justifyContent: "flex-end",
                }}
            >

                {purchaseRequest.status === "UNDER_REVIEW" && (
                    <>
                        <button
                            style={outlineBtn}
                            onClick={() => setShowRejectModal(true)}
                        >
                            <XCircle size={13} />
                            Reject Purchase Request
                        </button>

                        <button
                            style={actionBtn}
                            onClick={() => setShowApproveModal(true)}
                        >
                            <CheckCircle2 size={13} />
                            Approve Purchase Request
                        </button>
                    </>
                )}

                {purchaseRequest.status === "APPROVED" && (
                    <button
                        style={actionBtn}
                        onClick={() => setShowForwardModal(true)}
                    >
                        <Send size={13} />
                        Forward to BAC
                    </button>
                )}

                {purchaseRequest.status === "BAC_REVIEW" && (
                    <span
                        style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "8px",
                            backgroundColor: "#E3F6E8",
                            color: "#1E8E4C",
                            borderRadius: "8px",
                            padding: "10px 18px",
                            fontWeight: 600,
                            fontSize: "13px",
                        }}
                    >
                        <i className="bi bi-check-circle-fill"></i>
                        Forwarded to BAC
                    </span>
                )}

            </div>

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

                                        FY {purchaseRequest.fiscal_year}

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
                                            fontSize: "14px",
                                            color: "#3A3A3A",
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

                            <div
                                style={{
                                    border: "1px solid #F0F0F0",
                                    borderRadius: "10px",
                                    padding: "10px 14px",
                                }}
                            >

                                <span style={{ ...labelStyle, fontSize: "11px", marginBottom: "2px" }}>
                                    Approved APP Budget
                                </span>

                                <h4
                                    style={{
                                        fontWeight: 700,
                                        margin: 0,
                                        fontSize: "16px",
                                        color: "#2B2B2B",
                                    }}
                                >

                                    {formatCurrency(
                                        purchaseRequest.app_budget
                                    )}

                                </h4>

                            </div>

                            <div
                                style={{
                                    border: "1px solid #F0F0F0",
                                    borderRadius: "10px",
                                    padding: "10px 14px",
                                }}
                            >

                                <span style={{ ...labelStyle, fontSize: "11px", marginBottom: "2px" }}>
                                    Committed Budget
                                </span>

                                <h4
                                    style={{
                                        fontWeight: 700,
                                        margin: 0,
                                        fontSize: "16px",
                                        color: "#2B2B2B",
                                    }}
                                >

                                    {formatCurrency(
                                        purchaseRequest.committed_budget
                                    )}

                                </h4>

                            </div>

                            <div
                                style={{
                                    border: "1px solid #F0F0F0",
                                    borderRadius: "10px",
                                    padding: "10px 14px",
                                }}
                            >

                                <span style={{ ...labelStyle, fontSize: "11px", marginBottom: "2px" }}>
                                    Current Purchase Request
                                </span>

                                <h4
                                    style={{
                                        fontWeight: 700,
                                        margin: 0,
                                        fontSize: "16px",
                                        color: "#2B2B2B",
                                    }}
                                >

                                    {formatCurrency(
                                        purchaseRequest.total_amount
                                    )}

                                </h4>

                            </div>

                            <div
                                style={{
                                    border: "1px solid #F0F0F0",
                                    borderRadius: "10px",
                                    padding: "10px 14px",
                                }}
                            >

                                <span style={{ ...labelStyle, fontSize: "11px", marginBottom: "2px" }}>
                                    Remaining Budget
                                </span>

                                <h4
                                    style={{
                                        fontWeight: 700,
                                        margin: 0,
                                        fontSize: "16px",
                                        color: "#7A1620",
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
                        style={{
                            display: "inline-block",
                            padding: "5px 14px",
                            borderRadius: "20px",
                            fontSize: "11px",
                            fontWeight: 700,
                            textTransform: "uppercase",
                            letterSpacing: "0.3px",
                            backgroundColor: "#7A1620",
                            color: "#FFFFFF",
                        }}
                    >

                        {purchaseRequest.items.length} Item
                        {purchaseRequest.items.length > 1 ? "s" : ""}

                    </span>

                </div>

                <div className="table-responsive">

                    <table className="table align-middle mb-0">

                        <thead>

                            <tr style={{ backgroundColor: "#8B0000" }}>

                                <th className="text-uppercase small fw-semibold py-3 ps-3 text-white" style={{ backgroundColor: "#8B0000", whiteSpace: "nowrap" }}>Item</th>

                                <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000" }}>Specification</th>

                                <th className="text-uppercase small fw-semibold py-3 text-white text-center" style={{ backgroundColor: "#8B0000", whiteSpace: "nowrap" }}>Qty</th>

                                <th className="text-uppercase small fw-semibold py-3 text-white text-center" style={{ backgroundColor: "#8B0000", whiteSpace: "nowrap" }}>Unit</th>

                                <th className="text-uppercase small fw-semibold py-3 text-white text-center" style={{ backgroundColor: "#8B0000", whiteSpace: "nowrap" }}>Unit Cost</th>

                                <th className="text-uppercase small fw-semibold py-3 text-white text-center" style={{ backgroundColor: "#8B0000", whiteSpace: "nowrap", paddingRight: "18px" }}>Total</th>

                            </tr>

                        </thead>

                        <tbody>

                            {purchaseRequest.items.map((item) => (

                                <tr key={item.id}>

                                    <td className="ps-3 fw-semibold" style={{ color: "#2B2B2B" }}>

                                        {item.item_name}

                                    </td>

                                    <td style={{ fontSize: "13px" }}>

                                        {item.specification}

                                    </td>

                                    <td className="text-center">

                                        {item.quantity}

                                    </td>

                                    <td className="text-center">

                                        {item.unit}

                                    </td>

                                    <td className="text-center">

                                        {formatCurrency(item.unit_cost)}

                                    </td>

                                    <td className="text-center fw-bold" style={{ color: "#2B2B2B", paddingRight: "18px" }}>

                                        {formatCurrency(item.line_total)}

                                    </td>

                                </tr>

                            ))}

                        </tbody>

                        <tfoot>

                            <tr style={{ borderTop: "2px solid #F0F0F0" }}>

                                <td
                                    colSpan="5"
                                    style={{
                                        padding: "16px 18px",
                                        textAlign: "right",
                                        fontWeight: 700,
                                        fontSize: "15px",
                                        color: "#2B2B2B",
                                    }}
                                >

                                    Grand Total

                                </td>

                                <td
                                    className="text-center"
                                    style={{
                                        padding: "16px 18px",
                                        fontWeight: 700,
                                        fontSize: "18px",
                                        color: "#8B0000",
                                    }}
                                >

                                    {formatCurrency(grandTotal)}

                                </td>

                            </tr>

                        </tfoot>

                    </table>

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
                                        backgroundColor: "#7A1620",
                                        flexShrink: 0,
                                        marginTop: "4px",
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
                                        color: "#2B2B2B",
                                        fontSize: "14px",
                                    }}
                                >

                                    Created

                                </div>

                                <div
                                    style={{
                                        color: "#6B6B6B",
                                        fontSize: "13px",
                                        marginTop: "2px",
                                    }}
                                >

                                    {purchaseRequest.created_by_name}

                                </div>

                                <div
                                    style={{
                                        color: "#9A9A9A",
                                        fontSize: "12px",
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
                                            ? "#7A1620"
                                            : "#FFFFFF",
                                        border: purchaseRequest.approved_at
                                            ? "none"
                                            : "2px solid #D9D9D9",
                                        flexShrink: 0,
                                        marginTop: "4px",
                                        boxSizing: "border-box",
                                    }}
                                />

                            </div>

                            <div>

                                <div
                                    style={{
                                        fontWeight: 700,
                                        color: "#2B2B2B",
                                        fontSize: "14px",
                                    }}
                                >

                                    Approved

                                </div>

                                <div
                                    style={{
                                        color: "#6B6B6B",
                                        fontSize: "13px",
                                        marginTop: "2px",
                                    }}
                                >

                                    {purchaseRequest.approved_by_name}

                                </div>

                                <div
                                    style={{
                                        color: "#9A9A9A",
                                        fontSize: "12px",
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

            <ApprovePRModal
                show={showApproveModal}
                onHide={() => setShowApproveModal(false)}
                purchaseRequestId={id}
            />

            <RejectPRModal
                show={showRejectModal}
                onHide={() => setShowRejectModal(false)}
                purchaseRequestId={id}
            />

            <ForwardPRToBACModal
                show={showForwardModal}
                onHide={() => setShowForwardModal(false)}
                purchaseRequestId={id}
            />

        </ProcurementHeadLayout>

    );

};

export default PRApprove;