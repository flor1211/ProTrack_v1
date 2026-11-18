import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

import { useAlert } from "../../../contexts/useAlert";

import {
    getPPMPItemReviewDetail,
    analyzePPMPItemAI,
    approvePPMPItemAI,
    rejectPPMPItemAI,
    getPPMPBudgetObjects,
    resolvePPMPItemBudgetObject,
} from "../../../services/planningService";

const CRIMSON = "var(--brand-primary)";
const CRIMSON_DARK = "var(--brand-primary-hover)";
const STATUS_DANGER = "#7a1620";
const BORDER = "#e8e6e1";
const MUTED = "#6b7280";
const INK = "#1a1a1a";
const LIGHT_BG = "#f8f8f7";

const fontFamily = "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";

const HoverButton = ({
    style,
    variant = "outline",
    children,
    type = "button",
    ...props
}) => {

    const [hover, setHover] = useState(false);

    const hoverStyle =
        variant === "solid"
            ? {
                backgroundColor: hover
                    ? CRIMSON_DARK
                    : style.backgroundColor,
            }
            : {
                backgroundColor: hover
                    ? "#f4f4f4"
                    : style.backgroundColor,
                border: style.border,
            };

    return (
        <button
            type={type}
            style={{
                ...style,
                ...hoverStyle,
            }}
            onMouseEnter={() => setHover(true)}
            onMouseLeave={() => setHover(false)}
            {...props}
        >
            {children}
        </button>
    );
};

const Spinner = ({
    size = 14,
    color = "var(--brand-primary-foreground)",
    thickness = 2,
}) => (

    <div
        style={{
            width: size,
            height: size,
            borderRadius: "50%",
            border: `${thickness}px solid color-mix(in srgb, ${color} 25%, transparent)`,
            borderTopColor: color,
            animation: "protrackSpin 0.7s linear infinite",
            flexShrink: 0,
        }}
    />

);

const fieldLabelStyle = {
    display: "block",
    fontSize: "11px",
    fontWeight: 700,
    letterSpacing: "0.05em",
    color: MUTED,
    marginBottom: "6px",
    textTransform: "uppercase",
};

export default function PPMPItemReviewModal({
    show,
    item,
    onClose,
    onSuccess,
}) {

    const { showAlert } = useAlert();

    const [reviewItem, setReviewItem] = useState(null);

    const [loading, setLoading] = useState(false);
    const [analyzing, setAnalyzing] = useState(false);
    const [approving, setApproving] = useState(false);
    const [rejecting, setRejecting] = useState(false);
    const [resolvingBudgetObject, setResolvingBudgetObject] = useState(false);
    const [budgetObjects, setBudgetObjects] = useState([]);
    const [selectedBudgetObjectId, setSelectedBudgetObjectId] = useState("");
    const [loadingBudgetObjects, setLoadingBudgetObjects] = useState(false);
    const [budgetObjectsError, setBudgetObjectsError] = useState("");

    const [showRejectForm, setShowRejectForm] = useState(false);
    const [rejectionReason, setRejectionReason] = useState("");

    useEffect(() => {
        if (!show || !item?.id) {
            return;
        }
        loadReviewItem();
    }, [show, item]);


    const loadReviewItem = async () => {
        setLoading(true);
        try {
            const response = await getPPMPItemReviewDetail(item.id);
            const data = response.data?.data || null;
            setReviewItem(data);
            if (data?.ai_review?.budget_object_review_required) {
                setLoadingBudgetObjects(true);
                setBudgetObjectsError("");
                try {
                    const budgetResponse = await getPPMPBudgetObjects();
                    setBudgetObjects(budgetResponse.data?.data || []);
                } catch (budgetError) {
                    setBudgetObjects([]);
                    setBudgetObjectsError(
                        budgetError.response?.data?.message ||
                        "Unable to load active Budget Objects. Try again or contact your administrator."
                    );
                } finally {
                    setLoadingBudgetObjects(false);
                }
            } else {
                setBudgetObjects([]);
                setSelectedBudgetObjectId("");
                setBudgetObjectsError("");
            }
        } catch (err) {

            console.error(
                "Failed to load PPMP item:",
                err
            );

            showAlert({
                type: "error",
                title: "Failed to Load Item",
                message:
                    err.response?.data?.message ||
                    "Unable to load the PPMP item review.",
            });

        } finally {
            setLoading(false);
        }

    };

    const resetModal = () => {
        setReviewItem(null);
        setShowRejectForm(false);
        setRejectionReason("");
        setBudgetObjects([]);
        setSelectedBudgetObjectId("");
        setBudgetObjectsError("");
    };

    const handleClose = () => {
        if (
            loading ||
            analyzing ||
            approving ||
            rejecting ||
            resolvingBudgetObject
        ) {
            return;
        }

        resetModal();
        onClose();

    };

    const handleResolveBudgetObject = async () => {
        if (!reviewItem?.id || !selectedBudgetObjectId) return;
        setResolvingBudgetObject(true);
        try {
            await resolvePPMPItemBudgetObject(
                reviewItem.id,
                selectedBudgetObjectId
            );
            showAlert({
                type: "success",
                title: "Budget Object Resolved",
                message: "The manual selection was saved separately from the AI recommendation.",
            });
            setSelectedBudgetObjectId("");
            await loadReviewItem();
        } catch (err) {
            showAlert({
                type: "error",
                title: "Budget Object Resolution Failed",
                message: err.response?.data?.message || "Unable to resolve this Budget Object.",
            });
        } finally {
            setResolvingBudgetObject(false);
        }
    };

    const handleAnalyze = async () => {
        if (!reviewItem?.id) {
            return;
        }
        setAnalyzing(true);
        try {
            await analyzePPMPItemAI(reviewItem.id);
            showAlert({
                type: "success",
                title: "AI Analysis Complete",
                message:
                    "The PPMP item has been analyzed successfully.",
            });
            await loadReviewItem();
        } catch (err) {
            console.error(
                "AI analysis failed:",
                err
            );
            showAlert({
                type: "error",
                title: "AI Analysis Failed",
                message:
                    err.response?.data?.message ||
                    "Unable to analyze this PPMP item.",
            });
        } finally {
            setAnalyzing(false);
        }

    };

    const handleApprove = async () => {

        if (!reviewItem?.id) {
            return;
        }

        const confirmed = window.confirm(
            "Are you sure you want to approve this PPMP item?"
        );

        if (!confirmed) {
            return;
        }

        setApproving(true);

        try {

            await approvePPMPItemAI(
                reviewItem.id
            );

            showAlert({
                type: "success",
                title: "Item Approved",
                message:
                    "The PPMP item has been approved successfully.",
            });

            if (onSuccess) {
                await onSuccess();
            }

            handleClose();

        } catch (err) {

            console.error(
                "Approval failed:",
                err
            );

            showAlert({
                type: "error",
                title: "Approval Failed",
                message:
                    err.response?.data?.message ||
                    "Unable to approve this PPMP item.",
            });

        } finally {

            setApproving(false);

        }

    };

    const handleReject = async () => {

        if (!reviewItem?.id) {
            return;
        }

        if (!rejectionReason.trim()) {

            showAlert({
                type: "error",
                title: "Rejection Reason Required",
                message:
                    "Please provide a reason for rejecting this item.",
            });

            return;

        }

        const confirmed = window.confirm(
            "Are you sure you want to reject this PPMP item?"
        );

        if (!confirmed) {
            return;
        }

        setRejecting(true);

        try {

            await rejectPPMPItemAI(
                reviewItem.id,
                rejectionReason.trim()
            );

            showAlert({
                type: "success",
                title: "Item Rejected",
                message:
                    "The PPMP item has been rejected.",
            });

            if (onSuccess) {
                await onSuccess();
            }

            handleClose();

        } catch (err) {

            console.error(
                "Rejection failed:",
                err
            );

            showAlert({
                type: "error",
                title: "Rejection Failed",
                message:
                    err.response?.data?.message ||
                    "Unable to reject this PPMP item.",
            });

        } finally {

            setRejecting(false);

        }

    };

    const formatCurrency = (value) => {

        if (
            value === null ||
            value === undefined ||
            value === ""
        ) {
            return "₱0.00";
        }

        return `₱${Number(value).toLocaleString(
            "en-PH",
            {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
            }
        )}`;

    };

    const formatConfidence = (value) => {

        if (
            value === null ||
            value === undefined ||
            value === ""
        ) {
            return "—";
        }

        const number = Number(value);

        if (Number.isNaN(number)) {
            return "—";
        }

        const percentage =
            number <= 1
                ? number * 100
                : number;

        return `${percentage.toFixed(1)}%`;

    };

    const getStatusStyle = (status) => {

        switch (status) {

            case "APPROVED":
            case "COMPLIANT":

                return {
                    backgroundColor: "#f0f8f3",
                    color: "#26734d",
                };

            case "REJECTED":
            case "NON_COMPLIANT":

                return {
                    backgroundColor: "#faf2f3",
                    color: STATUS_DANGER,
                };

            case "PENDING":

                return {
                    backgroundColor: "#fff8e6",
                    color: "#8a6d00",
                };

            default:

                return {
                    backgroundColor: "#f4f4f4",
                    color: MUTED,
                };

        }

    };

    const aiAnalysis =
        reviewItem?.ai_review ||
        reviewItem?.ai_analysis ||
        reviewItem?.categorization ||
        null;

    const hasAnalysis = Boolean(aiAnalysis);


    // ========================================================
    // DON'T RENDER
    // ========================================================

    if (!show) {
        return null;
    }


    // ========================================================
    // MODAL
    // ========================================================

    const modal = (

        <div
            style={{
                position: "fixed",
                inset: 0,
                zIndex: 9999,
                backgroundColor: "rgba(0,0,0,0.45)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily,
                padding: "16px",
            }}
            onClick={(e) => {

                if (
                    e.target === e.currentTarget &&
                    !loading &&
                    !analyzing &&
                    !approving &&
                    !rejecting
                ) {
                    handleClose();
                }

            }}
        >

            {/* ====================================================
                ANIMATION
            ==================================================== */}

            <style>
                {`
                    @keyframes protrackSpin {
                        to {
                            transform: rotate(360deg);
                        }
                    }
                `}
            </style>


            {/* ====================================================
                MODAL CONTAINER
            ==================================================== */}

            <div
                style={{
                    backgroundColor: "#fff",
                    borderRadius: "16px",
                    width: "100%",
                    maxWidth: "760px",
                    boxShadow:
                        "0 20px 60px rgba(0,0,0,0.15)",
                    maxHeight: "90vh",
                    display: "flex",
                    flexDirection: "column",
                }}
            >


                {/* =================================================
                    HEADER
                ================================================= */}

                <div
                    style={{
                        padding: "24px 24px 0",
                    }}
                >

                    <div
                        style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            marginBottom: "16px",
                        }}
                    >

                        <div>

                            <h2
                                style={{
                                    margin: 0,
                                    fontSize: "17px",
                                    fontWeight: 700,
                                    color: CRIMSON,
                                }}
                            >
                                Review PPMP Item
                            </h2>

                            <p
                                style={{
                                    margin:
                                        "5px 0 0",
                                    fontSize: "12px",
                                    color: MUTED,
                                }}
                            >
                                Review the requested item and
                                AI recommendation before making
                                a decision.
                            </p>

                        </div>


                        <button
                            type="button"
                            onClick={handleClose}
                            disabled={
                                loading ||
                                analyzing ||
                                approving ||
                                rejecting
                            }
                            style={{
                                background: "none",
                                border: "none",
                                cursor:
                                    loading ||
                                        analyzing ||
                                        approving ||
                                        rejecting
                                        ? "not-allowed"
                                        : "pointer",
                                color: MUTED,
                                padding: "4px",
                                borderRadius: "6px",
                                display: "flex",
                                opacity:
                                    loading ||
                                        analyzing ||
                                        approving ||
                                        rejecting
                                        ? 0.6
                                        : 1,
                            }}
                        >
                            <X size={18} />
                        </button>

                    </div>


                    <div
                        style={{
                            height: "0.5px",
                            backgroundColor: BORDER,
                        }}
                    />

                </div>


                {/* =================================================
                    BODY
                ================================================= */}

                <div
                    style={{
                        padding: "20px 24px",
                        overflowY: "auto",
                    }}
                >

                    {loading ? (

                        <div
                            style={{
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "center",
                                justifyContent: "center",
                                padding: "60px 20px",
                                color: MUTED,
                            }}
                        >

                            <Spinner
                                size={28}
                                color={CRIMSON}
                                thickness={3}
                            />

                            <div
                                style={{
                                    marginTop: "14px",
                                    fontSize: "13px",
                                }}
                            >
                                Loading PPMP item...
                            </div>

                        </div>

                    ) : !reviewItem ? (

                        <div
                            style={{
                                textAlign: "center",
                                padding: "50px 20px",
                                color: MUTED,
                                fontSize: "13px",
                            }}
                        >
                            PPMP item could not be loaded.
                        </div>

                    ) : (

                        <>


                            {/* =========================================
                                PPMP ITEM INFORMATION
                            ========================================= */}

                            <div
                                style={{
                                    marginBottom: "22px",
                                }}
                            >

                                <div
                                    style={{
                                        fontSize: "11px",
                                        fontWeight: 700,
                                        letterSpacing:
                                            "0.05em",
                                        color: CRIMSON,
                                        textTransform:
                                            "uppercase",
                                        marginBottom: "12px",
                                    }}
                                >
                                    PPMP Item Information
                                </div>


                                {/* Product / Status */}

                                <div
                                    style={{
                                        display: "grid",
                                        gridTemplateColumns:
                                            "2fr 1fr",
                                        gap: "14px",
                                        marginBottom: "16px",
                                    }}
                                >

                                    <div>

                                        <div
                                            style={
                                                fieldLabelStyle
                                            }
                                        >
                                            Requested Product
                                        </div>

                                        <div
                                            style={{
                                                padding:
                                                    "10px 11px",
                                                border:
                                                    `1px solid ${BORDER}`,
                                                borderRadius:
                                                    "8px",
                                                fontSize:
                                                    "14px",
                                                fontWeight: 600,
                                                color: INK,
                                                backgroundColor:
                                                    LIGHT_BG,
                                            }}
                                        >
                                            {
                                                reviewItem.requested_product_name ||
                                                reviewItem.item_name ||
                                                reviewItem.product_name ||
                                                "—"
                                            }
                                        </div>

                                    </div>


                                    <div>

                                        <div
                                            style={
                                                fieldLabelStyle
                                            }
                                        >
                                            Item Status
                                        </div>

                                        <div
                                            style={{
                                                height: "38px",
                                                display: "flex",
                                                alignItems:
                                                    "center",
                                            }}
                                        >

                                            <span
                                                style={{
                                                    ...getStatusStyle(
                                                        reviewItem.status
                                                    ),
                                                    padding:
                                                        "6px 11px",
                                                    borderRadius:
                                                        "999px",
                                                    fontSize:
                                                        "11px",
                                                    fontWeight: 700,
                                                }}
                                            >
                                                {
                                                    reviewItem.status ||
                                                    "FOR_REVIEW"
                                                }
                                            </span>

                                        </div>

                                    </div>

                                </div>


                                {/* Specification */}

                                <div
                                    style={{
                                        marginBottom:
                                            "16px",
                                    }}
                                >

                                    <label
                                        style={
                                            fieldLabelStyle
                                        }
                                    >
                                        Specification
                                    </label>

                                    <div
                                        style={{
                                            width: "100%",
                                            minHeight: "80px",
                                            boxSizing:
                                                "border-box",
                                            padding:
                                                "10px 11px",
                                            border:
                                                `1px solid ${BORDER}`,
                                            borderRadius:
                                                "8px",
                                            backgroundColor:
                                                LIGHT_BG,
                                            color: INK,
                                            fontSize:
                                                "13px",
                                            lineHeight: 1.5,
                                            whiteSpace:
                                                "pre-wrap",
                                        }}
                                    >
                                        {
                                            reviewItem.specification ||
                                            "No specification provided."
                                        }
                                    </div>

                                </div>


                                {/* Reason */}

                                <div
                                    style={{
                                        marginBottom:
                                            "16px",
                                    }}
                                >

                                    <label
                                        style={
                                            fieldLabelStyle
                                        }
                                    >
                                        Reason / Purpose
                                    </label>

                                    <div
                                        style={{
                                            width: "100%",
                                            minHeight: "65px",
                                            boxSizing:
                                                "border-box",
                                            padding:
                                                "10px 11px",
                                            border:
                                                `1px solid ${BORDER}`,
                                            borderRadius:
                                                "8px",
                                            backgroundColor:
                                                LIGHT_BG,
                                            color: INK,
                                            fontSize:
                                                "13px",
                                            lineHeight: 1.5,
                                            whiteSpace:
                                                "pre-wrap",
                                        }}
                                    >
                                        {
                                            reviewItem.reason ||
                                            "No reason provided."
                                        }
                                    </div>

                                </div>


                                {/* Quantity / Unit / Cost */}

                                <div
                                    style={{
                                        display: "grid",
                                        gridTemplateColumns:
                                            "repeat(4, 1fr)",
                                        gap: "14px",
                                    }}
                                >

                                    <div>

                                        <div
                                            style={
                                                fieldLabelStyle
                                            }
                                        >
                                            Quantity
                                        </div>

                                        <div
                                            style={{
                                                fontSize:
                                                    "14px",
                                                fontWeight: 600,
                                                color: INK,
                                            }}
                                        >
                                            {
                                                reviewItem.quantity ??
                                                "—"
                                            }
                                        </div>

                                    </div>


                                    <div>

                                        <div
                                            style={
                                                fieldLabelStyle
                                            }
                                        >
                                            Unit
                                        </div>

                                        <div
                                            style={{
                                                fontSize:
                                                    "14px",
                                                fontWeight: 600,
                                                color: INK,
                                            }}
                                        >
                                            {
                                                reviewItem.unit ||
                                                "—"
                                            }
                                        </div>

                                    </div>


                                    <div>

                                        <div
                                            style={
                                                fieldLabelStyle
                                            }
                                        >
                                            Unit Cost
                                        </div>

                                        <div
                                            style={{
                                                fontSize:
                                                    "14px",
                                                fontWeight: 600,
                                                color: INK,
                                            }}
                                        >
                                            {
                                                formatCurrency(
                                                    reviewItem.estimated_unit_cost
                                                )
                                            }
                                        </div>

                                    </div>


                                    <div>

                                        <div
                                            style={
                                                fieldLabelStyle
                                            }
                                        >
                                            Total Cost
                                        </div>

                                        <div
                                            style={{
                                                fontSize:
                                                    "14px",
                                                fontWeight: 700,
                                                color: CRIMSON,
                                            }}
                                        >
                                            {
                                                formatCurrency(
                                                    reviewItem.estimated_total_cost ??
                                                    reviewItem.line_total
                                                )
                                            }
                                        </div>

                                    </div>

                                </div>

                            </div>


                            {/* =========================================
                                DIVIDER
                            ========================================= */}

                            <div
                                style={{
                                    height: "0.5px",
                                    backgroundColor: BORDER,
                                    marginBottom: "20px",
                                }}
                            />


                            {/* =========================================
                                AI ANALYSIS
                            ========================================= */}

                            <div>

                                <div
                                    style={{
                                        display: "flex",
                                        justifyContent:
                                            "space-between",
                                        alignItems:
                                            "center",
                                        marginBottom: "12px",
                                    }}
                                >

                                    <div>

                                        <div
                                            style={{
                                                fontSize:
                                                    "11px",
                                                fontWeight: 700,
                                                letterSpacing:
                                                    "0.05em",
                                                color:
                                                    CRIMSON,
                                                textTransform:
                                                    "uppercase",
                                            }}
                                        >
                                            AI Analysis
                                        </div>

                                        <div
                                            style={{
                                                fontSize:
                                                    "11px",
                                                color:
                                                    MUTED,
                                                marginTop:
                                                    "4px",
                                            }}
                                        >
                                            AI provides
                                            recommendations for
                                            Procurement Staff
                                            review.
                                        </div>

                                    </div>


                                    <HoverButton
                                        type="button"
                                        variant="solid"
                                        onClick={
                                            handleAnalyze
                                        }
                                        disabled={
                                            analyzing ||
                                            approving ||
                                            rejecting
                                        }
                                        style={{
                                            display:
                                                "inline-flex",
                                            alignItems:
                                                "center",
                                            justifyContent:
                                                "center",
                                            gap: "8px",
                                            minWidth:
                                                "135px",
                                            height:
                                                "38px",
                                            borderRadius:
                                                "8px",
                                            border: "none",
                                            backgroundColor:
                                                analyzing
                                                    ? "#c9a0a4"
                                                    : CRIMSON,
                                            fontSize:
                                                "13px",
                                            fontWeight: 600,
                                            color: "#fff",
                                            cursor:
                                                analyzing ||
                                                    approving ||
                                                    rejecting
                                                    ? "not-allowed"
                                                    : "pointer",
                                            fontFamily,
                                            padding:
                                                "0 14px",
                                            opacity:
                                                analyzing ||
                                                    approving ||
                                                    rejecting
                                                    ? 0.7
                                                    : 1,
                                        }}
                                    >

                                        {analyzing && (
                                            <Spinner />
                                        )}

                                        {analyzing
                                            ? "Analyzing..."
                                            : hasAnalysis
                                                ? "Re-analyze"
                                                : "Analyze with AI"}

                                    </HoverButton>

                                </div>


                                {!hasAnalysis ? (

                                    <div
                                        style={{
                                            padding:
                                                "35px 20px",
                                            borderRadius:
                                                "10px",
                                            backgroundColor:
                                                LIGHT_BG,
                                            border:
                                                `1px solid ${BORDER}`,
                                            textAlign:
                                                "center",
                                        }}
                                    >

                                        <div
                                            style={{
                                                fontSize:
                                                    "24px",
                                                marginBottom:
                                                    "8px",
                                            }}
                                        >
                                            🤖
                                        </div>

                                        <div
                                            style={{
                                                fontSize:
                                                    "13px",
                                                fontWeight: 600,
                                                color: INK,
                                            }}
                                        >
                                            No AI analysis yet
                                        </div>

                                        <div
                                            style={{
                                                fontSize:
                                                    "11px",
                                                color: MUTED,
                                                marginTop:
                                                    "4px",
                                            }}
                                        >
                                            Click "Analyze with AI"
                                            to generate the
                                            recommendation.
                                        </div>

                                    </div>

                                ) : (

                                    <>

                                        {/* Classification */}

                                        <div
                                            style={{
                                                display:
                                                    "grid",
                                                gridTemplateColumns:
                                                    "repeat(2, 1fr)",
                                                gap: "12px",
                                            }}
                                        >

                                            {[
                                                [
                                                    "Procurement Category",
                                                    aiAnalysis.procurement_category,
                                                ],
                                                [
                                                    "Item Category",
                                                    aiAnalysis.item_category,
                                                ],
                                                [
                                                    "Standardized Item",
                                                    aiAnalysis.standardized_item,
                                                ],
                                                [
                                                    "Budget Object",
                                                    aiAnalysis.budget_object,
                                                ],
                                            ].map(
                                                ([
                                                    label,
                                                    value,
                                                ]) => (

                                                    <div
                                                        key={
                                                            label
                                                        }
                                                        style={{
                                                            padding:
                                                                "12px",
                                                            border:
                                                                `1px solid ${BORDER}`,
                                                            borderRadius:
                                                                "10px",
                                                            backgroundColor:
                                                                "#fff",
                                                        }}
                                                    >

                                                        <div
                                                            style={
                                                                fieldLabelStyle
                                                            }
                                                        >
                                                            {label}
                                                        </div>

                                                        <div
                                                            style={{
                                                                fontSize:
                                                                    "13px",
                                                                fontWeight:
                                                                    600,
                                                                color:
                                                                    INK,
                                                            }}
                                                        >
                                                            {value ||
                                                                "—"}
                                                        </div>

                                                    </div>

                                                )
                                            )}

                                        </div>

                                        {!aiAnalysis.budget_object_review_required && (
                                            <div
                                                style={{
                                                    marginTop: "12px",
                                                    padding: "12px",
                                                    border: `1px solid ${BORDER}`,
                                                    borderRadius: "10px",
                                                    backgroundColor: "#fff",
                                                }}
                                            >
                                                <div style={{ ...fieldLabelStyle, color: CRIMSON }}>
                                                    {aiAnalysis.budget_object_resolution_source === "MANUAL"
                                                        ? "Manually resolved Budget Object"
                                                        : "AI Budget Object recommendation"}
                                                </div>
                                                <div style={{ fontSize: "13px", color: INK, fontWeight: 600, marginTop: "4px" }}>
                                                    {aiAnalysis.budget_object_code || aiAnalysis.budget_object || "No Budget Object"}
                                                    {aiAnalysis.budget_object_name ? ` — ${aiAnalysis.budget_object_name}` : ""}
                                                </div>
                                                {aiAnalysis.budget_object_resolution_source === "MANUAL" && (
                                                    <div className="small mt-1" style={{ color: CRIMSON }}>
                                                        Selected by {aiAnalysis.budget_object_resolved_by || "Procurement Staff"}
                                                    </div>
                                                )}
                                                <div className="small text-muted mt-1">
                                                    Original AI recommendation: {aiAnalysis.ai_budget_object_code || "None"}
                                                    {aiAnalysis.budget_object_confidence != null
                                                        ? ` · ${formatConfidence(aiAnalysis.budget_object_confidence)} confidence`
                                                        : " · no confidence returned"}
                                                </div>
                                                {aiAnalysis.budget_object_reasoning && (
                                                    <div className="small text-muted mt-1">
                                                        AI reasoning: {aiAnalysis.budget_object_reasoning}
                                                    </div>
                                                )}
                                            </div>
                                        )}

                                        {aiAnalysis.budget_object_review_required && (
                                            <div
                                                style={{
                                                    marginTop: "12px",
                                                    padding: "12px",
                                                    border: "1px solid #d6a72c",
                                                    borderRadius: "10px",
                                                    backgroundColor: "#fffaf0",
                                                }}
                                            >
                                                <div style={{ ...fieldLabelStyle, color: "#805b00" }}>
                                                    Budget Object requires manual review
                                                </div>
                                                <div style={{ fontSize: "12px", color: INK, lineHeight: 1.5 }}>
                                                    AI recommendation: {aiAnalysis.ai_budget_object_code || "none"}
                                                    {aiAnalysis.budget_object_confidence != null
                                                        ? ` · ${formatConfidence(aiAnalysis.budget_object_confidence)}`
                                                        : " · no confidence returned"}
                                                    {aiAnalysis.budget_object_reasoning
                                                        ? ` — ${aiAnalysis.budget_object_reasoning}`
                                                        : ""}
                                                </div>
                                                <div style={{ display: "flex", gap: "8px", marginTop: "10px" }}>
                                                    <select
                                                        value={selectedBudgetObjectId}
                                                        onChange={(event) => setSelectedBudgetObjectId(event.target.value)}
                                                        disabled={resolvingBudgetObject || loadingBudgetObjects || budgetObjects.length === 0}
                                                        style={{ flex: 1, minWidth: 0, padding: "9px", border: `1px solid ${BORDER}`, borderRadius: "8px" }}
                                                    >
                                                        <option value="">Select active Budget Object</option>
                                                        {budgetObjects.map((budgetObject) => (
                                                            <option key={budgetObject.id} value={budgetObject.id}>
                                                                {budgetObject.code} — {budgetObject.name}
                                                            </option>
                                                        ))}
                                                    </select>
                                                    <HoverButton
                                                        type="button"
                                                        variant="solid"
                                                        onClick={handleResolveBudgetObject}
                                                        disabled={resolvingBudgetObject || loadingBudgetObjects || !selectedBudgetObjectId}
                                                        style={{ border: "none", borderRadius: "8px", padding: "0 12px", backgroundColor: CRIMSON, color: "#fff", fontWeight: 600, opacity: resolvingBudgetObject || !selectedBudgetObjectId ? 0.6 : 1 }}
                                                    >
                                                        {resolvingBudgetObject ? "Saving..." : "Resolve Budget Object"}
                                                    </HoverButton>
                                                </div>
                                                {budgetObjects.length === 0 && (
                                                    <div style={{ marginTop: "8px", fontSize: "12px", color: STATUS_DANGER }}>
                                                        {loadingBudgetObjects
                                                            ? "Loading active Budget Objects…"
                                                            : budgetObjectsError || "No active Budget Objects are configured for this tenant. Standardization cannot be approved."}
                                                    </div>
                                                )}
                                            </div>
                                        )}


                                        {aiAnalysis.suggested_standardized_item && (
                                            <div
                                                style={{
                                                    marginTop: "12px",
                                                    padding: "12px",
                                                    border: `1px solid ${BORDER}`,
                                                    borderRadius: "10px",
                                                    backgroundColor: "#fff",
                                                }}
                                            >
                                                <div style={fieldLabelStyle}>
                                                    AI Suggested Standardized Item
                                                </div>

                                                <div
                                                    style={{
                                                        fontSize: "13px",
                                                        fontWeight: 600,
                                                        color: INK,
                                                    }}
                                                >
                                                    {aiAnalysis.suggested_standardized_item}
                                                </div>
                                            </div>
                                        )}


                                        {/* Status */}

                                        <div
                                            style={{
                                                display:
                                                    "grid",
                                                gridTemplateColumns:
                                                    "repeat(2, 1fr)",
                                                gap: "12px",
                                                marginTop:
                                                    "12px",
                                            }}
                                        >

                                            <div
                                                style={{
                                                    padding:
                                                        "12px",
                                                    border:
                                                        `1px solid ${BORDER}`,
                                                    borderRadius:
                                                        "10px",
                                                }}
                                            >

                                                <div
                                                    style={
                                                        fieldLabelStyle
                                                    }
                                                >
                                                    Standardization
                                                </div>

                                                <span
                                                    style={{
                                                        ...getStatusStyle(
                                                            aiAnalysis.standardization_status
                                                        ),
                                                        display:
                                                            "inline-block",
                                                        padding:
                                                            "5px 10px",
                                                        borderRadius:
                                                            "999px",
                                                        fontSize:
                                                            "11px",
                                                        fontWeight:
                                                            700,
                                                    }}
                                                >
                                                    {
                                                        aiAnalysis.standardization_status ||
                                                        "PENDING"
                                                    }
                                                </span>

                                            </div>


                                            <div
                                                style={{
                                                    padding:
                                                        "12px",
                                                    border:
                                                        `1px solid ${BORDER}`,
                                                    borderRadius:
                                                        "10px",
                                                }}
                                            >

                                                <div
                                                    style={
                                                        fieldLabelStyle
                                                    }
                                                >
                                                    AI Confidence
                                                </div>

                                                <div
                                                    style={{
                                                        fontSize:
                                                            "16px",
                                                        fontWeight:
                                                            700,
                                                        color:
                                                            CRIMSON,
                                                    }}
                                                >
                                                    {
                                                        formatConfidence(
                                                            aiAnalysis.confidence_score
                                                        )
                                                    }
                                                </div>

                                            </div>

                                        </div>


                                        {/* Compliance */}

                                        <div
                                            style={{
                                                marginTop:
                                                    "12px",
                                                padding:
                                                    "12px",
                                                border:
                                                    `1px solid ${BORDER}`,
                                                borderRadius:
                                                    "10px",
                                            }}
                                        >

                                            <div
                                                style={
                                                    fieldLabelStyle
                                                }
                                            >
                                                Compliance Status
                                            </div>

                                            <span
                                                style={{
                                                    ...getStatusStyle(
                                                        aiAnalysis.compliance_status
                                                    ),
                                                    display:
                                                        "inline-block",
                                                    padding:
                                                        "5px 10px",
                                                    borderRadius:
                                                        "999px",
                                                    fontSize:
                                                        "11px",
                                                    fontWeight:
                                                        700,
                                                }}
                                            >
                                                {
                                                    aiAnalysis.compliance_status ||
                                                    "—"
                                                }
                                            </span>

                                        </div>


                                        {/* Reasoning */}

                                        <div
                                            style={{
                                                marginTop:
                                                    "16px",
                                            }}
                                        >

                                            <div
                                                style={
                                                    fieldLabelStyle
                                                }
                                            >
                                                AI Reasoning
                                            </div>

                                            <div
                                                style={{
                                                    padding:
                                                        "12px",
                                                    border:
                                                        `1px solid ${BORDER}`,
                                                    borderRadius:
                                                        "10px",
                                                    backgroundColor:
                                                        LIGHT_BG,
                                                    fontSize:
                                                        "12px",
                                                    color: INK,
                                                    lineHeight:
                                                        1.6,
                                                    whiteSpace:
                                                        "pre-wrap",
                                                }}
                                            >
                                                {
                                                    aiAnalysis.ai_reasoning ||
                                                    "No AI reasoning available."
                                                }
                                            </div>

                                        </div>


                                        {/* Compliance Notes */}

                                        {aiAnalysis.compliance_notes && (

                                            <div
                                                style={{
                                                    marginTop:
                                                        "12px",
                                                }}
                                            >

                                                <div
                                                    style={
                                                        fieldLabelStyle
                                                    }
                                                >
                                                    Compliance Notes
                                                </div>

                                                <div
                                                    style={{
                                                        padding:
                                                            "12px",
                                                        border:
                                                            `1px solid ${BORDER}`,
                                                        borderRadius:
                                                            "10px",
                                                        backgroundColor:
                                                            LIGHT_BG,
                                                        fontSize:
                                                            "12px",
                                                        color: INK,
                                                        lineHeight:
                                                            1.6,
                                                        whiteSpace:
                                                            "pre-wrap",
                                                    }}
                                                >
                                                    {
                                                        aiAnalysis.compliance_notes
                                                    }
                                                </div>

                                            </div>

                                        )}

                                    </>

                                )}

                            </div>


                            {/* =========================================
                                REJECTION FORM
                            ========================================= */}

                            {showRejectForm && (

                                <div
                                    style={{
                                        marginTop: "20px",
                                        paddingTop: "18px",
                                        borderTop:
                                            `1px solid ${BORDER}`,
                                    }}
                                >

                                    <label
                                        style={
                                            fieldLabelStyle
                                        }
                                    >
                                        Rejection Reason *
                                    </label>

                                    <textarea
                                        value={
                                            rejectionReason
                                        }
                                        onChange={(e) =>
                                            setRejectionReason(
                                                e.target.value
                                            )
                                        }
                                        placeholder="Enter the reason for rejecting this PPMP item."
                                        disabled={
                                            rejecting
                                        }
                                        rows="4"
                                        style={{
                                            width:
                                                "100%",
                                            boxSizing:
                                                "border-box",
                                            border:
                                                `1px solid ${BORDER}`,
                                            borderRadius:
                                                "8px",
                                            padding:
                                                "10px",
                                            fontSize:
                                                "13px",
                                            color:
                                                INK,
                                            outline:
                                                "none",
                                            resize:
                                                "vertical",
                                            fontFamily,
                                        }}
                                    />

                                    <div
                                        style={{
                                            marginTop:
                                                "6px",
                                            fontSize:
                                                "11px",
                                            color:
                                                MUTED,
                                        }}
                                    >
                                        Provide a clear reason
                                        so the department knows
                                        what needs to be corrected.
                                    </div>

                                </div>

                            )}

                        </>

                    )}

                </div>


                {/* =================================================
                    FOOTER
                ================================================= */}

                <div
                    style={{
                        padding: "0 24px 24px",
                    }}
                >

                    <div
                        style={{
                            height: "0.5px",
                            backgroundColor: BORDER,
                            margin:
                                "0 0 18px",
                        }}
                    />


                    <div
                        style={{
                            display: "flex",
                            justifyContent:
                                "flex-end",
                            gap: "10px",
                        }}
                    >

                        <HoverButton
                            type="button"
                            style={{
                                minWidth: "100px",
                                height: "40px",
                                borderRadius: "8px",
                                border:
                                    `1px solid ${BORDER}`,
                                backgroundColor:
                                    "#fff",
                                fontSize: "14px",
                                fontWeight: 600,
                                color: INK,
                                cursor:
                                    loading ||
                                        analyzing ||
                                        approving ||
                                        rejecting
                                        ? "not-allowed"
                                        : "pointer",
                                fontFamily,
                                padding:
                                    "0 16px",
                                opacity:
                                    loading ||
                                        analyzing ||
                                        approving ||
                                        rejecting
                                        ? 0.6
                                        : 1,
                            }}
                            onClick={
                                handleClose
                            }
                            disabled={
                                loading ||
                                analyzing ||
                                approving ||
                                rejecting
                            }
                        >
                            Close
                        </HoverButton>


                        {reviewItem &&
                            !loading &&
                            hasAnalysis && (

                                <>

                                    {!showRejectForm ? (

                                        <>

                                            <HoverButton
                                                type="button"
                                                style={{
                                                    minWidth:
                                                        "100px",
                                                    height:
                                                        "40px",
                                                    borderRadius:
                                                        "8px",
                                                    border:
                                                        `1px solid ${CRIMSON}`,
                                                    backgroundColor:
                                                        "#fff",
                                                    fontSize:
                                                        "14px",
                                                    fontWeight:
                                                        600,
                                                    color:
                                                        CRIMSON,
                                                    cursor:
                                                        approving ||
                                                            rejecting
                                                            ? "not-allowed"
                                                            : "pointer",
                                                    fontFamily,
                                                    padding:
                                                        "0 16px",
                                                    opacity:
                                                        approving ||
                                                            rejecting
                                                            ? 0.6
                                                            : 1,
                                                }}
                                                onClick={() =>
                                                    setShowRejectForm(
                                                        true
                                                    )
                                                }
                                                disabled={
                                                    approving ||
                                                    rejecting ||
                                                    resolvingBudgetObject
                                                }
                                            >
                                                Reject
                                            </HoverButton>


                                            <HoverButton
                                                type="button"
                                                variant="solid"
                                                style={{
                                                    display:
                                                        "inline-flex",
                                                    alignItems:
                                                        "center",
                                                    justifyContent:
                                                        "center",
                                                    gap:
                                                        "8px",
                                                    minWidth:
                                                        "110px",
                                                    height:
                                                        "40px",
                                                    borderRadius:
                                                        "8px",
                                                    border:
                                                        "none",
                                                    backgroundColor:
                                                        approving
                                                            ? "#c9a0a4"
                                                            : CRIMSON,
                                                    fontSize:
                                                        "14px",
                                                    fontWeight:
                                                        600,
                                                    color:
                                                        "#fff",
                                                    cursor:
                                                        approving ||
                                                            rejecting
                                                            ? "not-allowed"
                                                            : "pointer",
                                                    fontFamily,
                                                    padding:
                                                        "0 16px",
                                                    opacity:
                                                        approving ||
                                                            rejecting
                                                            ? 0.7
                                                            : 1,
                                                }}
                                                onClick={
                                                    handleApprove
                                                }
                                                disabled={
                                                    approving ||
                                                    rejecting ||
                                                    resolvingBudgetObject ||
                                                    aiAnalysis.budget_object_review_required
                                                }
                                            >

                                                {approving && (
                                                    <Spinner />
                                                )}

                                                {approving
                                                    ? "Approving..."
                                                    : "Approve"}

                                            </HoverButton>

                                        </>

                                    ) : (

                                        <>

                                            <HoverButton
                                                type="button"
                                                style={{
                                                    minWidth:
                                                        "100px",
                                                    height:
                                                        "40px",
                                                    borderRadius:
                                                        "8px",
                                                    border:
                                                        `1px solid ${BORDER}`,
                                                    backgroundColor:
                                                        "#fff",
                                                    fontSize:
                                                        "14px",
                                                    fontWeight:
                                                        600,
                                                    color:
                                                        INK,
                                                    cursor:
                                                        rejecting
                                                            ? "not-allowed"
                                                            : "pointer",
                                                    fontFamily,
                                                    padding:
                                                        "0 16px",
                                                }}
                                                onClick={() => {
                                                    setShowRejectForm(
                                                        false
                                                    );
                                                    setRejectionReason(
                                                        ""
                                                    );
                                                }}
                                                disabled={
                                                    rejecting
                                                }
                                            >
                                                Cancel
                                            </HoverButton>


                                            <HoverButton
                                                type="button"
                                                variant="solid"
                                                style={{
                                                    display:
                                                        "inline-flex",
                                                    alignItems:
                                                        "center",
                                                    justifyContent:
                                                        "center",
                                                    gap:
                                                        "8px",
                                                    minWidth:
                                                        "150px",
                                                    height:
                                                        "40px",
                                                    borderRadius:
                                                        "8px",
                                                    border:
                                                        "none",
                                                    backgroundColor:
                                                        rejecting
                                                            ? "#c9a0a4"
                                                            : CRIMSON,
                                                    fontSize:
                                                        "14px",
                                                    fontWeight:
                                                        600,
                                                    color:
                                                        "#fff",
                                                    cursor:
                                                        rejecting ||
                                                            !rejectionReason.trim()
                                                            ? "not-allowed"
                                                            : "pointer",
                                                    fontFamily,
                                                    padding:
                                                        "0 16px",
                                                    opacity:
                                                        rejecting ||
                                                            !rejectionReason.trim()
                                                            ? 0.6
                                                            : 1,
                                                }}
                                                onClick={
                                                    handleReject
                                                }
                                                disabled={
                                                    rejecting ||
                                                    !rejectionReason.trim()
                                                }
                                            >

                                                {rejecting && (
                                                    <Spinner />
                                                )}

                                                {rejecting
                                                    ? "Rejecting..."
                                                    : "Confirm Rejection"}

                                            </HoverButton>

                                        </>

                                    )}

                                </>

                            )}

                    </div>

                </div>

            </div>

        </div>

    );

    return createPortal(
        modal,
        document.body
    );
}
