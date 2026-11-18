import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAlert } from "../../../contexts/useAlert";
import {
    AlertCircle,
    ArrowLeft,
    CheckCircle2,
    Clock3,
    FileText,
    Users,
    Loader2,
    XCircle,
} from "lucide-react";

import { getDirectAcquisitionSuppliers } from "../../../services/rfqService";
import {
    generateDirectAcquisitionPurchaseOrder,
    generateDirectSalesPurchaseOrder,
    generateDirectProcurementSTIPurchaseOrder,
    generateNegotiatedProcurementPurchaseOrder,
    generateRepeatOrderPurchaseOrder,
    generateUnsolicitedOfferPurchaseOrder
} from "../../../services/purchaseOrderService";

import ProcurementHeadLayout from "../../../layouts/ProcurementHeadLayout";

import ApprovePRModal from "../../../components/procurement/modals/ApprovePRModal";
import RejectPRModal from "../../../components/procurement/modals/RejectPRModal";
import BudgetObjectCell from "../../../components/procurement/BudgetObjectCell";

import {
    getPRDetails,
    approveProcurementMethod,
    approveNegotiatedProcurementAward,
    approveRepeatOrder,
    approveUnsolicitedOfferAward,

    downloadPurchaseRequestPdf,
    downloadPurchaseRequestDocx
} from "../../../services/procurementService";

const CRIMSON = "var(--brand-primary)";
const INK = "#2B2B2B";
const MUTED = "#777777";
const BORDER = "#E9E5E0";
const SOFT = "#FAF8F6";
const GREEN = "#1E8E4C";
const WARNING = "#B8860B";
const BLUE = "#1E6F86";
const RED = "#C0392B";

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

const primaryButton = {
    border: "none",
    borderRadius: "8px",
    backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)",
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

const outlineButton = {
    border: `1px solid ${CRIMSON}`,
    borderRadius: "8px",
    backgroundColor: "#FFFFFF",
    color: CRIMSON,
    padding: "8px 14px",
    fontSize: "13px",
    fontWeight: 700,
    fontFamily,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "7px",
};

const statusConfig = {
    DRAFT: { label: "Draft", bg: "#F1F1F1", color: "#666666" },
    SUBMITTED: { label: "Submitted", bg: "#FFF4DA", color: WARNING },
    UNDER_REVIEW: { label: "Under Review", bg: "#E0F3F8", color: BLUE },
    APPROVED: { label: "Approved", bg: "#E3F6E8", color: GREEN },
    REJECTED: { label: "Rejected", bg: "#FCE6E6", color: RED },
};

const procurementStatusConfig = {
    PENDING_MODE: {
        label: "Waiting for Staff Recommendation",
        bg: "#FFF4DA",
        color: WARNING,
    },
    MODE_RECOMMENDED: {
        label: "Method Awaiting Approval",
        bg: "#E0F3F8",
        color: BLUE,
    },
    MODE_APPROVED: {
        label: "Method Approved",
        bg: "#E3F6E8",
        color: GREEN,
    },
    AWAITING_BAC: {
        label: "Waiting for BAC",
        bg: "#FFF4DA",
        color: WARNING,
    },
    BAC_IN_PROGRESS: {
        label: "BAC Processing",
        bg: "#EFE8F8",
        color: "#6B4BA1",
    },
    IN_PROGRESS: {
        label: "Procurement In Progress",
        bg: "#E8F2FF",
        color: "#2867A8",
    },
    AWARD_RECOMMENDED: {
        label: "Waiting for Award Approval",
        bg: "#F4EAFB",
        color: "#7B4A9E",
    },
    AWARDED: {
        label: "Awarded",
        bg: "#E3F6E8",
        color: GREEN,
    },
    COMPLETED: {
        label: "Completed",
        bg: "#E3F6E8",
        color: GREEN,
    },
    CANCELLED: {
        label: "Cancelled",
        bg: "#FCE6E6",
        color: RED,
    },
};

const formatCurrency = (amount) =>
    Number(amount || 0).toLocaleString("en-PH", {
        style: "currency",
        currency: "PHP",
    });

const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleString("en-PH", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
};

const formatMethod = (method) => {
    if (!method) return "Not selected";

    return String(method)
        .replaceAll("_", " ")
        .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

const renderPill = (value, configMap) => {
    const config = configMap[value] || {
        label: String(value || "Unknown").replaceAll("_", " "),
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

const PRApprove = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const { showAlert } = useAlert();

    const [loading, setLoading] = useState(true);
    const [purchaseRequest, setPurchaseRequest] = useState(null);
    const [error, setError] = useState("");

    const [showApproveModal, setShowApproveModal] = useState(false);
    const [showRejectModal, setShowRejectModal] = useState(false);

    const [approvingMethod, setApprovingMethod] = useState(false);
    const [methodMessage, setMethodMessage] = useState("");
    const [showDirectAcquisitionForm, setShowDirectAcquisitionForm] = useState(false);
    const [directAcquisitionSuppliers, setDirectAcquisitionSuppliers] = useState([]);
    const [loadingDirectAcquisitionSuppliers, setLoadingDirectAcquisitionSuppliers] = useState(false);
    const [directAcquisitionError, setDirectAcquisitionError] = useState("");
    const [selectedDirectSupplierId, setSelectedDirectSupplierId] = useState("");
    const [agreedAmount, setAgreedAmount] = useState("");
    const [supplierSelectionBasis, setSupplierSelectionBasis] = useState("");
    const [generatingDirectPO, setGeneratingDirectPO] = useState(false);
    const [generatedPO, setGeneratedPO] = useState(null);

    // Direct Sales uses the same supplier-selection form pattern but a dedicated API endpoint.
    const [showDirectSalesForm, setShowDirectSalesForm] = useState(false);
    const [directSalesError, setDirectSalesError] = useState("");
    const [selectedDirectSalesSupplierId, setSelectedDirectSalesSupplierId] = useState("");
    const [directSalesAgreedAmount, setDirectSalesAgreedAmount] = useState("");
    const [directSalesSelectionBasis, setDirectSalesSelectionBasis] = useState("");
    const [generatingDirectSalesPO, setGeneratingDirectSalesPO] = useState(false);
    const [generatedDirectSalesPO, setGeneratedDirectSalesPO] = useState(null);

    // Direct Procurement for Science, Technology and Innovation (STI).
    const [showSTIForm, setShowSTIForm] = useState(false);
    const [stiError, setSTIError] = useState("");
    const [selectedSTISupplierId, setSelectedSTISupplierId] = useState("");
    const [stiAgreedAmount, setSTIAgreedAmount] = useState("");
    const [stiSelectionBasis, setSTISelectionBasis] = useState("");
    const [stiSupportingDocumentUrl, setSTISupportingDocumentUrl] = useState("");
    const [generatingSTIPO, setGeneratingSTIPO] = useState(false);

    const [approvingNegotiatedAward, setApprovingNegotiatedAward] = useState(false);
    const [negotiatedAwardMessage, setNegotiatedAwardMessage] = useState("");
    const [negotiatedAwardError, setNegotiatedAwardError] = useState("");

    const [generatingNegotiatedPO, setGeneratingNegotiatedPO] = useState(false);
    const [repeatOrderError, setRepeatOrderError] = useState("");
    const [repeatOrderMessage, setRepeatOrderMessage] = useState("");
    const [approvingRepeatOrder, setApprovingRepeatOrder] = useState(false);
    const [generatingRepeatOrderPO, setGeneratingRepeatOrderPO] = useState(false);
    const [unsolicitedAwardError, setUnsolicitedAwardError] = useState("");
    const [unsolicitedAwardMessage, setUnsolicitedAwardMessage] = useState("");
    const [approvingUnsolicitedAward, setApprovingUnsolicitedAward] = useState(false);
    const [generatingUnsolicitedPO, setGeneratingUnsolicitedPO] = useState(false);


    const [generatedSTIPO, setGeneratedSTIPO] = useState(null);


    const handleGenerateUnsolicitedPO = async () => {
        const activity = purchaseRequest?.procurement_activity;
        if (!activity?.id || generatingUnsolicitedPO) return;
        try { setGeneratingUnsolicitedPO(true); setUnsolicitedAwardError(""); const response = await generateUnsolicitedOfferPurchaseOrder(activity.id); setUnsolicitedAwardMessage(response.data?.message || "Draft Purchase Order generated."); await loadPurchaseRequest(); }
        catch (err) { setUnsolicitedAwardError(err.response?.data?.message ?? "Unable to generate the Unsolicited Offer Purchase Order."); }
        finally { setGeneratingUnsolicitedPO(false); }
    };

    const handleApproveUnsolicitedAward = async () => {
        if (!id || approvingUnsolicitedAward) return;
        try { setApprovingUnsolicitedAward(true); setUnsolicitedAwardError(""); const response = await approveUnsolicitedOfferAward(id); setUnsolicitedAwardMessage(response.data?.message || "Unsolicited Offer award approved."); await loadPurchaseRequest(); }
        catch (err) { setUnsolicitedAwardError(err.response?.data?.message ?? "Unable to approve the Unsolicited Offer award."); }
        finally { setApprovingUnsolicitedAward(false); }
    };

    const handleApproveRepeatOrder = async () => {
        if (!id || approvingRepeatOrder) return;
        try { setApprovingRepeatOrder(true); setRepeatOrderError(""); const response = await approveRepeatOrder(id); setRepeatOrderMessage(response.data?.message || "Repeat Order approved."); await loadPurchaseRequest(); }
        catch (err) { setRepeatOrderError(err.response?.data?.message ?? "Unable to approve Repeat Order."); }
        finally { setApprovingRepeatOrder(false); }
    };

    const handleGenerateRepeatOrderPO = async () => {
        const activity = purchaseRequest?.procurement_activity;
        if (!activity?.id || generatingRepeatOrderPO) return;
        try { setGeneratingRepeatOrderPO(true); setRepeatOrderError(""); const response = await generateRepeatOrderPurchaseOrder(activity.id); setRepeatOrderMessage(response.data?.message || "Draft Purchase Order generated."); await loadPurchaseRequest(); }
        catch (err) { setRepeatOrderError(err.response?.data?.message ?? "Unable to generate the Repeat Order Purchase Order."); }
        finally { setGeneratingRepeatOrderPO(false); }
    };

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
            setError("");

            const response = await getPRDetails(id);
            const data = response.data?.data ?? response.data;

            setPurchaseRequest(data);
        } catch (err) {
            console.error(err);

            setError(
                err.response?.data?.message ??
                err.response?.data?.error ??
                "Unable to load Purchase Request."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleApproveMethod = async () => {
        const activity = purchaseRequest?.procurement_activity;

        if (!activity) {
            setError(
                "The procurement method information is not available."
            );
            return;
        }

        if (activity.status !== "MODE_RECOMMENDED") {
            setError(
                "The procurement method is not currently awaiting approval."
            );
            return;
        }

        const confirmed = window.confirm(
            `Approve "${formatMethod(activity.procurement_method)}" for ${purchaseRequest.pr_number}?`
        );

        if (!confirmed) return;

        try {
            setApprovingMethod(true);
            setError("");
            setMethodMessage("");

            const response = await approveProcurementMethod(id);

            setMethodMessage(
                response.data?.message ??
                "Procurement method approved successfully."
            );

            await loadPurchaseRequest();
        } catch (err) {
            console.error(err);

            setError(
                err.response?.data?.message ??
                err.response?.data?.error ??
                "Unable to approve the procurement method."
            );
        } finally {
            setApprovingMethod(false);
        }
    };

    const handleOpenDirectAcquisitionForm = async () => {
        setShowDirectAcquisitionForm(true);
        setDirectAcquisitionError("");
        try {
            setLoadingDirectAcquisitionSuppliers(true);
            const response = await getDirectAcquisitionSuppliers();
            const list = response?.data?.data ?? response?.data ?? [];
            setDirectAcquisitionSuppliers(Array.isArray(list) ? list : []);
        } catch (err) {
            setDirectAcquisitionError(err.response?.data?.message ?? err.response?.data?.error ?? "Unable to load verified suppliers.");
        } finally {
            setLoadingDirectAcquisitionSuppliers(false);
        }
    };

    const handleGenerateDirectAcquisitionPO = async (event) => {
        event.preventDefault();
        const activityId = purchaseRequest?.procurement_activity?.id;
        if (!activityId || !selectedDirectSupplierId || generatingDirectPO || generatedPO) return;
        const amount = Number(agreedAmount);
        const limit = Number(purchaseRequest?.total_amount || 0);
        if (!Number.isFinite(amount) || amount <= 0 || amount > limit) {
            setDirectAcquisitionError(`Enter an amount greater than zero and no more than ${formatCurrency(limit)}.`);
            return;
        }
        if (!supplierSelectionBasis.trim()) {
            setDirectAcquisitionError("Please enter the supplier selection basis.");
            return;
        }
        if (!window.confirm("Generate a Draft Purchase Order for this supplier?")) return;
        try {
            setGeneratingDirectPO(true);
            setDirectAcquisitionError("");
            const response = await generateDirectAcquisitionPurchaseOrder(activityId, {
                supplier_id: selectedDirectSupplierId,
                agreed_amount: amount.toFixed(2),
                supplier_selection_basis: supplierSelectionBasis.trim(),
            });
            setGeneratedPO(response?.data?.data ?? response?.data ?? response);
            setShowDirectAcquisitionForm(false);
            setMethodMessage("Draft Purchase Order generated successfully. Open Purchase Orders to review and issue it.");
        } catch (err) {
            setDirectAcquisitionError(err.response?.data?.message ?? err.response?.data?.error ?? "Unable to generate Draft Purchase Order.");
        } finally {
            setGeneratingDirectPO(false);
        }
    };

    const handleGenerateDirectSalesPO = async (event) => {
        event.preventDefault();
        const activityId = purchaseRequest?.procurement_activity?.id;
        if (!activityId || !selectedDirectSalesSupplierId || generatingDirectSalesPO || generatedDirectSalesPO) return;

        const amount = Number(directSalesAgreedAmount);
        const limit = Number(purchaseRequest?.total_amount || 0);
        if (!Number.isFinite(amount) || amount <= 0 || amount > limit) {
            setDirectSalesError(`Enter an amount greater than zero and no more than ${formatCurrency(limit)}.`);
            return;
        }
        if (!directSalesSelectionBasis.trim()) {
            setDirectSalesError("Please enter the supplier selection basis.");
            return;
        }
        if (!window.confirm("Generate a Draft Purchase Order for this Direct Sales supplier?")) return;

        try {
            setGeneratingDirectSalesPO(true);
            setDirectSalesError("");
            const response = await generateDirectSalesPurchaseOrder(activityId, {
                supplier_id: selectedDirectSalesSupplierId,
                agreed_amount: amount.toFixed(2),
                supplier_selection_basis: directSalesSelectionBasis.trim(),
            });
            setGeneratedDirectSalesPO(response?.data?.data ?? response?.data ?? response);
            setShowDirectSalesForm(false);
            setMethodMessage("Direct Sales Draft Purchase Order generated successfully. Open Purchase Orders to review and issue it.");
            await loadPurchaseRequest();
        } catch (err) {
            setDirectSalesError(err.response?.data?.message ?? err.response?.data?.error ?? "Unable to generate Direct Sales Draft Purchase Order.");
        } finally {
            setGeneratingDirectSalesPO(false);
        }
    };

    const handleOpenSTIForm = async () => {
        setShowSTIForm(true);
        setSTIError("");
        try {
            setLoadingDirectAcquisitionSuppliers(true);
            const response = await getDirectAcquisitionSuppliers();
            const list = response?.data?.data ?? response?.data ?? [];
            setDirectAcquisitionSuppliers(Array.isArray(list) ? list : []);
        } catch (err) {
            setSTIError(err.response?.data?.message ?? err.response?.data?.error ?? "Unable to load verified suppliers.");
        } finally {
            setLoadingDirectAcquisitionSuppliers(false);
        }
    };

    const handleGenerateSTIPO = async (event) => {
        event.preventDefault();
        const activityId = purchaseRequest?.procurement_activity?.id;
        if (!activityId || !selectedSTISupplierId || generatingSTIPO || generatedSTIPO) return;
        const amount = Number(stiAgreedAmount);
        const limit = Number(purchaseRequest?.total_amount || 0);
        if (!Number.isFinite(amount) || amount <= 0 || amount > limit) {
            setSTIError(`Enter an amount greater than zero and no more than ${formatCurrency(limit)}.`);
            return;
        }
        if (!stiSelectionBasis.trim()) {
            setSTIError("Please document the basis for selecting this supplier.");
            return;
        }
        if (!stiSupportingDocumentUrl.trim()) {
            setSTIError("Please provide the Supabase URL for the supporting offer/document.");
            return;
        }
        if (!window.confirm("Generate a Draft Purchase Order for Direct Procurement for STI?")) return;
        try {
            setGeneratingSTIPO(true);
            setSTIError("");
            const response = await generateDirectProcurementSTIPurchaseOrder(activityId, {
                supplier_id: selectedSTISupplierId,
                agreed_amount: amount.toFixed(2),
                supplier_selection_basis: stiSelectionBasis.trim(),
                supporting_document_url: stiSupportingDocumentUrl.trim(),
            });
            setGeneratedSTIPO(response?.data?.data ?? response?.data ?? response);
            setShowSTIForm(false);
            setMethodMessage("Direct Procurement for STI Draft Purchase Order generated. Open Purchase Orders to review and issue it.");
            await loadPurchaseRequest();
        } catch (err) {
            setSTIError(err.response?.data?.message ?? err.response?.data?.error ?? "Unable to generate the STI Draft Purchase Order.");
        } finally {
            setGeneratingSTIPO(false);
        }
    };

    const handleOpenDirectSalesForm = async () => {
        setShowDirectSalesForm(true);
        setDirectSalesError("");
        try {
            setLoadingDirectAcquisitionSuppliers(true);
            const response = await getDirectAcquisitionSuppliers();
            const list = response?.data?.data ?? response?.data ?? [];
            setDirectAcquisitionSuppliers(Array.isArray(list) ? list : []);
        } catch (err) {
            setDirectSalesError(err.response?.data?.message ?? err.response?.data?.error ?? "Unable to load verified suppliers.");
        } finally {
            setLoadingDirectAcquisitionSuppliers(false);
        }
    };

    const handleGenerateNegotiatedProcurementPO = async () => {
        if (!activity?.id || generatingNegotiatedPO) return;
        const confirmed = window.confirm("Generate a draft Purchase Order using the approved negotiated supplier and amount?");
        if (!confirmed) return;
        try {
            setGeneratingNegotiatedPO(true);
            setNegotiatedAwardError("");
            setNegotiatedAwardMessage("");
            const response = await generateNegotiatedProcurementPurchaseOrder(activity.id);
            const payload = response?.data?.data ?? response?.data ?? response;
            setNegotiatedAwardMessage(response?.data?.message ?? payload?.message ?? "Draft Purchase Order generated successfully.");
            await loadPurchaseRequest();
        } catch (err) {
            setNegotiatedAwardError(
                err.response?.data?.message ??
                err.response?.data?.error ??
                "Unable to generate the Negotiated Procurement Purchase Order."
            );
        } finally {
            setGeneratingNegotiatedPO(false);
        }
    };

    const handleApproveNegotiatedAward = async () => {
        if (!id || approvingNegotiatedAward) return;
        const confirmed = window.confirm(
            "Approve the Negotiated Procurement award recommendation for this Purchase Request?"
        );
        if (!confirmed) return;

        try {
            setApprovingNegotiatedAward(true);
            setNegotiatedAwardError("");
            setNegotiatedAwardMessage("");
            const response = await approveNegotiatedProcurementAward(id);
            const payload = response?.data?.data ?? response?.data ?? response;
            setNegotiatedAwardMessage(
                response?.data?.message ??
                payload?.message ??
                "Negotiated Procurement award approved."
            );
            await loadPurchaseRequest();
        } catch (err) {
            setNegotiatedAwardError(
                err.response?.data?.message ??
                err.response?.data?.error ??
                "Unable to approve the Negotiated Procurement award."
            );
        } finally {
            setApprovingNegotiatedAward(false);
        }
    };

    const items = purchaseRequest?.items || [];
    const activity = purchaseRequest?.procurement_activity;
    // The API may expose the activity-linked PO under either of these fields.
    // A PO generated in the current session is also treated as existing.
    const existingDirectAcquisitionPO =
        generatedPO ||
        activity?.purchase_order ||
        activity?.purchase_order_details ||
        (activity?.purchase_order_id ? { id: activity.purchase_order_id } : null) ||
        purchaseRequest?.purchase_order ||
        null;
    const existingDirectSalesPO =
        generatedDirectSalesPO ||
        activity?.purchase_order ||
        activity?.purchase_order_details ||
        (activity?.purchase_order_id ? { id: activity.purchase_order_id } : null) ||
        purchaseRequest?.purchase_order ||
        null;
    const existingSTIPO =
        generatedSTIPO ||
        activity?.purchase_order ||
        activity?.purchase_order_details ||
        (activity?.purchase_order_id ? { id: activity.purchase_order_id } : null) ||
        purchaseRequest?.purchase_order ||
        null;

    if (loading) {
        return (
            <ProcurementHeadLayout>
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
                    Loading Purchase Request...
                </div>

                <style>{`
                    @keyframes spin {
                        from { transform: rotate(0deg); }
                        to { transform: rotate(360deg); }
                    }
                `}</style>
            </ProcurementHeadLayout>
        );
    }

    if (error && !purchaseRequest) {
        return (
            <ProcurementHeadLayout>
                <button
                    type="button"
                    onClick={() => navigate("/head/pr")}
                    style={outlineButton}
                >
                    <ArrowLeft size={14} />
                    Back
                </button>

                <div
                    style={{
                        ...cardStyle,
                        padding: "24px",
                        marginTop: "16px",
                        textAlign: "center",
                    }}
                >
                    <AlertCircle size={34} color={RED} />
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
                        {error}
                    </p>
                </div>
            </ProcurementHeadLayout>
        );
    }

    return (
        <ProcurementHeadLayout>
            {/* PAGE HEADER */}
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    marginBottom: "18px",
                }}
            >
                <button
                    type="button"
                    onClick={() => navigate("/head/pr")}
                    style={outlineButton}
                >
                    <ArrowLeft size={14} />
                    Back
                </button>

                <div>
                    <h4
                        style={{
                            margin: 0,
                            fontWeight: 700,
                            color: INK,
                            fontFamily,
                        }}
                    >
                        Purchase Request
                    </h4>
                    <div
                        style={{
                            marginTop: "2px",
                            color: MUTED,
                            fontSize: "12px",
                            fontFamily,
                        }}
                    >
                        Review the request and take the next required action.
                    </div>
                </div>
            </div>

            {error && (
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
                    <span>{error}</span>
                </div>
            )}

            {methodMessage && (
                <div
                    className="alert d-flex align-items-start gap-2"
                    style={{
                        backgroundColor: "#E3F6E8",
                        border: "1px solid #C8E6D1",
                        color: "#1E6F3C",
                        fontFamily,
                    }}
                >
                    <CheckCircle2 size={17} style={{ marginTop: "2px" }} />
                    <span>{methodMessage}</span>
                </div>
            )}

            {/* HEADER */}
            <div style={{ ...cardStyle, marginBottom: "16px" }}>
                <div
                    style={{
                        padding: "18px",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        gap: "16px",
                        flexWrap: "wrap",
                    }}
                >

                    <div>
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "10px",
                                flexWrap: "wrap",
                            }}
                        >
                            <h3
                                style={{
                                    margin: 0,
                                    color: INK,
                                    fontSize: "22px",
                                    fontWeight: 700,
                                    fontFamily,
                                }}
                            >
                                {purchaseRequest?.pr_number}
                            </h3>

                            {renderPill(
                                purchaseRequest?.status,
                                statusConfig
                            )}
                        </div>

                        <div
                            style={{
                                marginTop: "5px",
                                fontSize: "13px",
                                color: MUTED,
                                fontFamily,
                            }}
                        >
                            Purchase Request
                        </div>
                    </div>

                    <div
                        style={{
                            display: "flex",
                            gap: "8px",
                            flexWrap: "wrap",
                        }}
                    >

                        <button
                            type="button"
                            style={{
                                ...primaryButton,
                                backgroundColor: "#FFFFFF",
                                color: CRIMSON,
                                border: `1px solid ${CRIMSON}`,
                                opacity: downloadingPdf ? 0.65 : 1,
                            }}
                            onClick={handleDownloadPdf}
                            disabled={downloadingPdf}
                        >
                            {downloadingPdf ? "Preparing PDF..." : "Download PDF"}
                        </button>

                        <button
                            type="button"
                            style={{
                                ...primaryButton,
                                backgroundColor: "#FFFFFF",
                                color: CRIMSON,
                                border: `1px solid ${CRIMSON}`,
                                opacity: downloadingDocx ? 0.65 : 1,
                            }}
                            onClick={handleDownloadDocx}
                            disabled={downloadingDocx}
                        >
                            {downloadingDocx ? "Preparing DOCX..." : "Download DOCX"}
                        </button>

                        {purchaseRequest?.status === "UNDER_REVIEW" && (
                            <>
                                <button
                                    type="button"
                                    onClick={() => setShowRejectModal(true)}
                                    style={outlineButton}
                                >
                                    <XCircle size={14} />
                                    Reject
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setShowApproveModal(true)}
                                    style={primaryButton}
                                >
                                    <CheckCircle2 size={14} />
                                    Approve PR
                                </button>
                            </>
                        )}

                        {purchaseRequest?.status === "APPROVED" &&
                            activity?.status === "MODE_RECOMMENDED" && (
                                <button
                                    type="button"
                                    onClick={handleApproveMethod}
                                    disabled={approvingMethod}
                                    style={{
                                        ...primaryButton,
                                        opacity: approvingMethod ? 0.6 : 1,
                                        cursor: approvingMethod
                                            ? "not-allowed"
                                            : "pointer",
                                    }}
                                >
                                    {approvingMethod ? (
                                        <>
                                            <Loader2
                                                size={14}
                                                style={{
                                                    animation:
                                                        "spin 1s linear infinite",
                                                }}
                                            />
                                            Approving...
                                        </>
                                    ) : (
                                        <>
                                            <CheckCircle2 size={14} />
                                            Approve Method
                                        </>
                                    )}
                                </button>
                            )}
                    </div>
                </div>
            </div>

            {/* REQUEST + BUDGET */}
            <div
                style={{
                    display: "grid",
                    gridTemplateColumns:
                        "minmax(0, 1.5fr) minmax(260px, 0.8fr)",
                    gap: "16px",
                    marginBottom: "16px",
                }}
            >
                <div style={cardStyle}>
                    <div style={sectionHeaderStyle}>
                        <h5
                            style={{
                                margin: 0,
                                color: CRIMSON,
                                fontSize: "15px",
                                fontWeight: 700,
                                fontFamily,
                            }}
                        >
                            Request Details
                        </h5>
                    </div>

                    <div style={{ padding: "18px" }}>
                        <div
                            style={{
                                display: "grid",
                                gridTemplateColumns: "1fr 1fr",
                                gap: "15px",
                            }}
                        >
                            <div>
                                <span style={labelStyle}>Department</span>
                                <div style={valueStyle}>
                                    {purchaseRequest?.department_name || "-"}
                                </div>
                            </div>

                            <div>
                                <span style={labelStyle}>Fiscal Year</span>
                                <div style={valueStyle}>
                                    FY {purchaseRequest?.fiscal_year || "-"}
                                </div>
                            </div>

                            <div>
                                <span style={labelStyle}>Created By</span>
                                <div style={valueStyle}>
                                    {purchaseRequest?.created_by_name || "-"}
                                </div>
                            </div>

                            <div>
                                <span style={labelStyle}>Date Created</span>
                                <div style={valueStyle}>
                                    {formatDate(purchaseRequest?.created_at)}
                                </div>
                            </div>

                            <div style={{ gridColumn: "1 / -1" }}>
                                <span style={labelStyle}>Purpose</span>
                                <div
                                    style={{
                                        ...valueStyle,
                                        fontWeight: 500,
                                        lineHeight: 1.6,
                                    }}
                                >
                                    {purchaseRequest?.purpose || "-"}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div style={cardStyle}>
                    <div style={sectionHeaderStyle}>
                        <h5
                            style={{
                                margin: 0,
                                color: CRIMSON,
                                fontSize: "15px",
                                fontWeight: 700,
                                fontFamily,
                            }}
                        >
                            Budget
                        </h5>
                    </div>

                    <div
                        style={{
                            padding: "14px",
                            display: "grid",
                            gap: "9px",
                        }}
                    >
                        <div
                            style={{
                                padding: "11px 12px",
                                border: `1px solid ${BORDER}`,
                                borderRadius: "9px",
                                backgroundColor: SOFT,
                            }}
                        >
                            <span style={labelStyle}>APP Budget</span>
                            <div style={valueStyle}>
                                {formatCurrency(purchaseRequest?.app_budget)}
                            </div>
                        </div>

                        <div
                            style={{
                                padding: "11px 12px",
                                border: `1px solid ${BORDER}`,
                                borderRadius: "9px",
                                backgroundColor: SOFT,
                            }}
                        >
                            <span style={labelStyle}>Current PR</span>
                            <div
                                style={{
                                    ...valueStyle,
                                    fontSize: "16px",
                                    color: CRIMSON,
                                }}
                            >
                                {formatCurrency(
                                    purchaseRequest?.total_amount
                                )}
                            </div>
                        </div>

                        <div
                            style={{
                                padding: "11px 12px",
                                border: `1px solid ${BORDER}`,
                                borderRadius: "9px",
                                backgroundColor: SOFT,
                            }}
                        >
                            <span style={labelStyle}>Remaining Budget</span>
                            <div style={valueStyle}>
                                {formatCurrency(
                                    purchaseRequest?.remaining_budget
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* PROCUREMENT METHOD */}
            <div style={{ ...cardStyle, marginBottom: "16px" }}>
                <div style={sectionHeaderStyle}>
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "8px",
                        }}
                    >
                        <FileText size={17} color={CRIMSON} />

                        <h5
                            style={{
                                margin: 0,
                                color: CRIMSON,
                                fontSize: "15px",
                                fontWeight: 700,
                                fontFamily,
                            }}
                        >
                            Procurement Method
                        </h5>
                    </div>
                </div>

                <div style={{ padding: "18px" }}>
                    {!activity ? (
                        <div
                            style={{
                                padding: "13px",
                                borderRadius: "9px",
                                backgroundColor: "#FFF9F0",
                                border: "1px solid #F0DFC0",
                                color: WARNING,
                                fontSize: "12.5px",
                                fontFamily,
                            }}
                        >
                            Procurement method has not been created yet.
                        </div>
                    ) : (
                        <>
                            <div
                                style={{
                                    display: "grid",
                                    gridTemplateColumns:
                                        "repeat(3, minmax(0, 1fr))",
                                    gap: "10px",
                                    marginBottom: "14px",
                                }}
                            >
                                <div
                                    style={{
                                        padding: "12px",
                                        border: `1px solid ${BORDER}`,
                                        borderRadius: "9px",
                                        backgroundColor: SOFT,
                                    }}
                                >
                                    <span style={labelStyle}>Method</span>
                                    <div style={valueStyle}>
                                        {formatMethod(
                                            activity.procurement_method
                                        )}
                                    </div>
                                </div>

                                <div
                                    style={{
                                        padding: "12px",
                                        border: `1px solid ${BORDER}`,
                                        borderRadius: "9px",
                                        backgroundColor: SOFT,
                                    }}
                                >
                                    <span style={labelStyle}>BAC</span>
                                    <div style={valueStyle}>
                                        {activity.requires_bac
                                            ? "Required"
                                            : "Not Required"}
                                    </div>
                                </div>

                                <div
                                    style={{
                                        padding: "12px",
                                        border: `1px solid ${BORDER}`,
                                        borderRadius: "9px",
                                        backgroundColor: SOFT,
                                    }}
                                >
                                    <span style={labelStyle}>Status</span>
                                    {renderPill(
                                        activity.status,
                                        procurementStatusConfig
                                    )}
                                </div>
                            </div>

                            {activity.status === "MODE_RECOMMENDED" && (
                                <div
                                    style={{
                                        padding: "13px",
                                        borderRadius: "9px",
                                        backgroundColor: "#F2FAFD",
                                        border: "1px solid #CFE9F0",
                                    }}
                                >
                                    <div
                                        style={{
                                            display: "flex",
                                            alignItems: "center",
                                            gap: "7px",
                                            color: BLUE,
                                            fontWeight: 700,
                                            fontSize: "13px",
                                            fontFamily,
                                        }}
                                    >
                                        <Clock3 size={15} />
                                        Procurement method is awaiting your
                                        approval.
                                    </div>

                                    <div
                                        style={{
                                            marginTop: "5px",
                                            color: MUTED,
                                            fontSize: "12px",
                                            fontFamily,
                                        }}
                                    >
                                        Recommended by{" "}
                                        <strong>
                                            {activity.method_recommended_by ||
                                                "Procurement Staff"}
                                        </strong>
                                        {activity.method_recommended_at
                                            ? ` on ${formatDate(
                                                activity.method_recommended_at
                                            )}`
                                            : ""}
                                    </div>
                                </div>
                            )}

                            {activity.status === "PENDING_MODE" && (
                                <div
                                    style={{
                                        padding: "13px",
                                        borderRadius: "9px",
                                        backgroundColor: "#FFF9F0",
                                        border: "1px solid #F0DFC0",
                                        color: WARNING,
                                        fontSize: "12.5px",
                                        fontFamily,
                                    }}
                                >
                                    The Procurement Staff has not yet
                                    recommended a procurement method.
                                </div>
                            )}

                            {activity.procurement_rule?.description && (
                                <div
                                    style={{
                                        marginTop: "14px",
                                        padding: "12px",
                                        border: `1px solid ${BORDER}`,
                                        borderRadius: "9px",
                                        backgroundColor: "#FFFFFF",
                                    }}
                                >
                                    <span style={labelStyle}>
                                        Method Basis
                                    </span>
                                    <div
                                        style={{
                                            color: "#4B4B4B",
                                            fontSize: "12.5px",
                                            lineHeight: 1.55,
                                            fontFamily,
                                        }}
                                    >
                                        {activity.procurement_rule.description}
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>

            {/* DIRECT ACQUISITION — PROCUREMENT HEAD */}
            {purchaseRequest?.status === "APPROVED" &&
                String(activity?.procurement_method || "").trim().toUpperCase().replace(/\s+/g, "_") === "DIRECT_ACQUISITION" &&
                activity?.status === "IN_PROGRESS" && (
                    <div style={{ ...cardStyle, marginBottom: "16px" }}>
                        <div style={sectionHeaderStyle}>
                            <h5 style={{ margin: 0, color: CRIMSON, fontSize: "15px", fontWeight: 700, fontFamily, display: "flex", alignItems: "center", gap: 8 }}>
                                <Users size={17} /> Direct Acquisition — Supplier Selection
                            </h5>
                        </div>
                        <div style={{ padding: "18px" }}>
                            <p style={{ color: MUTED, fontSize: 13, marginTop: 0, fontFamily }}>
                                Select one verified supplier, record the agreed amount and selection basis, then generate a Draft Purchase Order.
                                Maximum amount: {formatCurrency(purchaseRequest?.total_amount)}.
                            </p>
                            {existingDirectAcquisitionPO || activity?.has_purchase_order ? (
                                <div style={{ padding: 13, borderRadius: 9, background: "#E3F6E8", color: GREEN, fontSize: 13, display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                                    <div>
                                        <CheckCircle2 size={16} style={{ marginRight: 7, verticalAlign: "text-bottom" }} />
                                        {generatedPO ? "Draft PO created successfully" : "A Purchase Order already exists for this Procurement Activity"}
                                        {(existingDirectAcquisitionPO?.po_number || existingDirectAcquisitionPO?.number) ? ` (${existingDirectAcquisitionPO.po_number || existingDirectAcquisitionPO.number})` : ""}.
                                    </div>
                                    <button
                                        type="button"
                                        style={primaryButton}
                                        onClick={() => {
                                            const poId = existingDirectAcquisitionPO?.id || existingDirectAcquisitionPO?.uuid;
                                            navigate(poId ? `/head/po/${poId}` : "/head/po");
                                        }}
                                        title={(existingDirectAcquisitionPO?.id || existingDirectAcquisitionPO?.uuid) ? "Open the existing Purchase Order" : "Open the Purchase Orders list"}
                                    >
                                        <FileText size={14} /> View Purchase Order
                                    </button>
                                </div>
                            ) : !showDirectAcquisitionForm ? (
                                <button type="button" style={primaryButton} onClick={handleOpenDirectAcquisitionForm}>Select Supplier &amp; Generate PO</button>
                            ) : (
                                <form onSubmit={handleGenerateDirectAcquisitionPO} style={{ display: "grid", gap: 13 }}>
                                    {directAcquisitionError && <div role="alert" style={{ padding: 11, background: "#FCE6E6", borderRadius: 8, color: RED, fontSize: 13 }}>{directAcquisitionError}</div>}
                                    <div>
                                        <label style={labelStyle}>Verified Supplier *</label>
                                        {loadingDirectAcquisitionSuppliers ? <div style={{ color: MUTED, fontSize: 13 }}>Loading verified suppliers...</div> : (
                                            <select required value={selectedDirectSupplierId} onChange={e => setSelectedDirectSupplierId(e.target.value)} style={{ width: "100%", padding: 11, border: `1px solid ${BORDER}`, borderRadius: 8 }}>
                                                <option value="">Choose a verified supplier</option>
                                                {directAcquisitionSuppliers.map(supplier => <option key={supplier.id} value={supplier.id}>{supplier.company_name}{supplier.contact_person ? ` — ${supplier.contact_person}` : ""}{supplier.email ? ` (${supplier.email})` : ""}</option>)}
                                            </select>
                                        )}
                                        {!loadingDirectAcquisitionSuppliers && directAcquisitionSuppliers.length === 0 && <div style={{ marginTop: 6, color: MUTED, fontSize: 12 }}>No verified suppliers available.</div>}
                                    </div>
                                    <div>
                                        <label style={labelStyle}>Agreed Amount (PHP) *</label>
                                        <input type="number" required min="0.01" max={Number(purchaseRequest?.total_amount || 0)} step="0.01" value={agreedAmount} onChange={e => setAgreedAmount(e.target.value)} placeholder="Enter agreed amount" style={{ width: "100%", padding: 11, border: `1px solid ${BORDER}`, borderRadius: 8, boxSizing: "border-box" }} />
                                    </div>
                                    <div>
                                        <label style={labelStyle}>Supplier Selection Basis *</label>
                                        <textarea required rows={3} value={supplierSelectionBasis} onChange={e => setSupplierSelectionBasis(e.target.value)} placeholder="Explain why this supplier was selected" style={{ width: "100%", padding: 11, border: `1px solid ${BORDER}`, borderRadius: 8, boxSizing: "border-box", resize: "vertical" }} />
                                    </div>
                                    <div style={{ display: "flex", gap: 9 }}>
                                        <button type="submit" disabled={generatingDirectPO || loadingDirectAcquisitionSuppliers || directAcquisitionSuppliers.length === 0} style={{ ...primaryButton, opacity: generatingDirectPO ? 0.6 : 1 }}>{generatingDirectPO ? "Generating..." : "Generate Draft PO"}</button>
                                        <button type="button" style={outlineButton} onClick={() => { setShowDirectAcquisitionForm(false); setDirectAcquisitionError(""); }}>Cancel</button>
                                    </div>
                                </form>
                            )}
                        </div>
                    </div>
                )}

            {/* DIRECT SALES — PROCUREMENT HEAD */}
            {purchaseRequest?.status === "APPROVED" &&
                String(activity?.procurement_method || "").trim().toUpperCase().replace(/\s+/g, "_") === "DIRECT_SALES" &&
                activity?.status === "IN_PROGRESS" && (
                    <div style={{ ...cardStyle, marginBottom: "16px" }}>
                        <div style={sectionHeaderStyle}>
                            <h5 style={{ margin: 0, color: CRIMSON, fontSize: "15px", fontWeight: 700, fontFamily, display: "flex", alignItems: "center", gap: 8 }}>
                                <Users size={17} /> Direct Sales — Supplier Selection
                            </h5>
                        </div>
                        <div style={{ padding: "18px" }}>
                            <p style={{ color: MUTED, fontSize: 13, marginTop: 0, fontFamily }}>
                                Select a verified supplier, record the agreed amount and document the selection basis, then generate a Draft Purchase Order.
                                Maximum amount: {formatCurrency(purchaseRequest?.total_amount)}.
                            </p>
                            {existingDirectSalesPO || activity?.has_purchase_order ? (
                                <div style={{ padding: 13, borderRadius: 9, background: "#E3F6E8", color: GREEN, fontSize: 13, display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                                    <div>
                                        <CheckCircle2 size={16} style={{ marginRight: 7, verticalAlign: "text-bottom" }} />
                                        {generatedDirectSalesPO ? "Draft PO created successfully" : "A Purchase Order already exists for this Procurement Activity"}
                                        {(existingDirectSalesPO?.po_number || existingDirectSalesPO?.number) ? ` (${existingDirectSalesPO.po_number || existingDirectSalesPO.number})` : ""}.
                                    </div>
                                    <button type="button" style={primaryButton}
                                        onClick={() => {
                                            const poId = existingDirectSalesPO?.id || existingDirectSalesPO?.uuid;
                                            navigate(poId ? `/head/po/${poId}` : "/head/po");
                                        }}>
                                        <FileText size={14} /> View Purchase Order
                                    </button>
                                </div>
                            ) : !showDirectSalesForm ? (
                                <button type="button" style={primaryButton} onClick={handleOpenDirectSalesForm}>
                                    Select Supplier &amp; Generate PO
                                </button>
                            ) : (
                                <form onSubmit={handleGenerateDirectSalesPO} style={{ display: "grid", gap: 13 }}>
                                    {directSalesError && <div role="alert" style={{ padding: 11, background: "#FCE6E6", borderRadius: 8, color: RED, fontSize: 13 }}>{directSalesError}</div>}
                                    <div>
                                        <label style={labelStyle}>Verified Supplier *</label>
                                        {loadingDirectAcquisitionSuppliers ? <div style={{ color: MUTED, fontSize: 13 }}>Loading verified suppliers...</div> : (
                                            <select required value={selectedDirectSalesSupplierId} onChange={e => setSelectedDirectSalesSupplierId(e.target.value)} style={{ width: "100%", padding: 11, border: `1px solid ${BORDER}`, borderRadius: 8 }}>
                                                <option value="">Choose a verified supplier</option>
                                                {directAcquisitionSuppliers.map(supplier => <option key={supplier.id} value={supplier.id}>{supplier.company_name}{supplier.contact_person ? ` — ${supplier.contact_person}` : ""}{supplier.email ? ` (${supplier.email})` : ""}</option>)}
                                            </select>
                                        )}
                                        {!loadingDirectAcquisitionSuppliers && directAcquisitionSuppliers.length === 0 && <div style={{ marginTop: 6, color: MUTED, fontSize: 12 }}>No verified suppliers available.</div>}
                                    </div>
                                    <div>
                                        <label style={labelStyle}>Agreed Amount (PHP) *</label>
                                        <input type="number" required min="0.01" max={Number(purchaseRequest?.total_amount || 0)} step="0.01" value={directSalesAgreedAmount} onChange={e => setDirectSalesAgreedAmount(e.target.value)} placeholder="Enter agreed amount" style={{ width: "100%", padding: 11, border: `1px solid ${BORDER}`, borderRadius: 8, boxSizing: "border-box" }} />
                                    </div>
                                    <div>
                                        <label style={labelStyle}>Supplier Selection Basis *</label>
                                        <textarea required rows={3} value={directSalesSelectionBasis} onChange={e => setDirectSalesSelectionBasis(e.target.value)} placeholder="Document why this supplier and offer were selected" style={{ width: "100%", padding: 11, border: `1px solid ${BORDER}`, borderRadius: 8, boxSizing: "border-box", resize: "vertical" }} />
                                    </div>
                                    <div style={{ display: "flex", gap: 9 }}>
                                        <button type="submit" disabled={generatingDirectSalesPO || loadingDirectAcquisitionSuppliers || directAcquisitionSuppliers.length === 0} style={{ ...primaryButton, opacity: generatingDirectSalesPO ? 0.6 : 1 }}>
                                            {generatingDirectSalesPO ? "Generating..." : "Generate Draft PO"}
                                        </button>
                                        <button type="button" style={outlineButton} onClick={() => { setShowDirectSalesForm(false); setDirectSalesError(""); }}>Cancel</button>
                                    </div>
                                </form>
                            )}
                        </div>
                    </div>
                )}

            {/* NEGOTIATED PROCUREMENT — AWARD APPROVAL */}
            {purchaseRequest?.status === "APPROVED" &&
                String(activity?.procurement_method || "").trim().toUpperCase().replace(/[\s-]+/g, "_") === "NEGOTIATED_PROCUREMENT" &&
                ["AWARD_RECOMMENDED", "AWARDED"].includes(activity?.status) && (
                    <div style={{ ...cardStyle, marginBottom: "16px" }}>
                        <div style={sectionHeaderStyle}>
                            <h5 style={{ margin: 0, color: CRIMSON, fontSize: "15px", fontWeight: 700, fontFamily, display: "flex", alignItems: "center", gap: 8 }}>
                                <CheckCircle2 size={17} /> Negotiated Procurement — Award Review
                            </h5>
                        </div>
                        <div style={{ padding: "18px", display: "grid", gap: 13 }}>
                            {negotiatedAwardError && <div role="alert" style={{ padding: 11, background: "#FCE6E6", borderRadius: 8, color: RED, fontSize: 13 }}>{negotiatedAwardError}</div>}
                            {negotiatedAwardMessage && <div role="status" style={{ padding: 11, background: "#E3F6E8", borderRadius: 8, color: GREEN, fontSize: 13 }}>{negotiatedAwardMessage}</div>}
                            <div style={{ padding: 13, border: `1px solid ${BORDER}`, borderRadius: 9, background: SOFT }}>
                                <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 13 }}>
                                    <div>
                                        <span style={labelStyle}>Applicable Case</span>
                                        <div style={valueStyle}>{String(activity?.negotiated_procurement_case || "-").replaceAll("_", " ")}</div>
                                    </div>
                                    <div>
                                        <span style={labelStyle}>Recommended Supplier</span>
                                        <div style={valueStyle}>{activity?.negotiated_procurement_supplier_name || activity?.negotiated_procurement_supplier?.company_name || activity?.supplier_name || "-"}</div>
                                    </div>
                                    <div>
                                        <span style={labelStyle}>Negotiated Amount</span>
                                        <div style={{ ...valueStyle, color: CRIMSON, fontSize: 16 }}>{formatCurrency(activity?.negotiated_procurement_offer_amount)}</div>
                                    </div>
                                    <div>
                                        <span style={labelStyle}>Supplier Selection Basis</span>
                                        <div style={{ ...valueStyle, fontWeight: 500, lineHeight: 1.5 }}>{activity?.negotiated_procurement_supplier_basis || "-"}</div>
                                    </div>
                                </div>
                                <div style={{ marginTop: 12 }}>
                                    <span style={labelStyle}>Justification</span>
                                    <div style={{ color: INK, fontSize: 13, lineHeight: 1.6, whiteSpace: "pre-wrap" }}>{activity?.negotiated_procurement_justification || "-"}</div>
                                </div>
                                {activity?.negotiated_procurement_document_url && (
                                    <a href={activity.negotiated_procurement_document_url} target="_blank" rel="noreferrer" style={{ display: "inline-block", marginTop: 9, color: CRIMSON, fontSize: 13 }}>
                                        Open Supporting Document{activity?.negotiated_procurement_document_name ? `: ${activity.negotiated_procurement_document_name}` : ""}
                                    </a>
                                )}
                            </div>
                            {activity?.status === "AWARD_RECOMMENDED" ? (
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                                    <div style={{ color: MUTED, fontSize: 12.5 }}>Review the recorded justification, supplier, and negotiated amount before approving the award.</div>
                                    <button type="button" onClick={handleApproveNegotiatedAward} disabled={approvingNegotiatedAward} style={{ ...primaryButton, opacity: approvingNegotiatedAward ? 0.65 : 1 }}>
                                        {approvingNegotiatedAward ? <><Loader2 size={14} /> Approving...</> : <><CheckCircle2 size={14} /> Approve Award</>}
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <div style={{ padding: 12, borderRadius: 8, background: "#E3F6E8", color: GREEN, fontSize: 13, fontWeight: 700 }}>
                                        Award approved. Generate the draft Purchase Order using the approved supplier and negotiated amount.
                                    </div>
                                    {activity?.purchase_order_id || activity?.purchase_order ? (
                                        <div style={{ padding: 11, borderRadius: 8, background: SOFT, border: `1px solid ${BORDER}`, color: INK, fontSize: 13 }}>
                                            A Purchase Order is already associated with this activity.
                                        </div>
                                    ) : (
                                        <button type="button" onClick={handleGenerateNegotiatedProcurementPO} disabled={generatingNegotiatedPO} style={{ ...primaryButton, alignSelf: "flex-start", opacity: generatingNegotiatedPO ? 0.65 : 1 }}>
                                            {generatingNegotiatedPO ? <><Loader2 size={14} /> Generating...</> : "Generate Draft Purchase Order"}
                                        </button>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                )}

            {/* REPEAT ORDER — Procurement Head review and PO generation */}
            {purchaseRequest?.status === "APPROVED" &&
                String(activity?.procurement_method || "").trim().toUpperCase().replace(/[\s-]+/g, "_") === "REPEAT_ORDER" &&
                ["AWARD_RECOMMENDED", "AWARDED"].includes(activity?.status) && (
                    <div style={{ ...cardStyle, marginBottom: 16 }}>
                        <div style={sectionHeaderStyle}><h5 style={{ margin: 0, color: CRIMSON, fontSize: 15, fontWeight: 700, fontFamily, display: "flex", alignItems: "center", gap: 8 }}><CheckCircle2 size={17} /> Repeat Order — Review</h5></div>
                        <div style={{ padding: 18, display: "grid", gap: 12 }}>
                            {repeatOrderError && <div role="alert" style={{ padding: 11, background: "#FCE6E6", borderRadius: 8, color: RED, fontSize: 13 }}>{repeatOrderError}</div>}
                            {repeatOrderMessage && <div role="status" style={{ padding: 11, background: "#E3F6E8", borderRadius: 8, color: GREEN, fontSize: 13 }}>{repeatOrderMessage}</div>}
                            <div style={{ padding: 13, border: `1px solid ${BORDER}`, borderRadius: 9, background: SOFT, display: "grid", gap: 9 }}>
                                <div><span style={labelStyle}>Previous PO / Contract Reference</span><div style={valueStyle}>{activity?.repeat_order_previous_po_number || "-"}</div></div>
                                <div><span style={labelStyle}>Recommended Supplier</span><div style={valueStyle}>{activity?.repeat_order_supplier_name || "-"}</div></div>
                                <div><span style={labelStyle}>Proposed Amount</span><div style={{ ...valueStyle, color: CRIMSON }}>{formatCurrency(activity?.repeat_order_amount)}</div></div>
                                <div><span style={labelStyle}>Justification</span><div style={{ color: INK, fontSize: 13, lineHeight: 1.6, whiteSpace: "pre-wrap" }}>{activity?.repeat_order_justification || "-"}</div></div>
                                <div><span style={labelStyle}>Supplier / Price Basis</span><div style={{ color: INK, fontSize: 13, lineHeight: 1.6, whiteSpace: "pre-wrap" }}>{activity?.repeat_order_supplier_basis || "-"}</div></div>
                                {activity?.repeat_order_document_url && <a href={activity.repeat_order_document_url} target="_blank" rel="noreferrer" style={{ color: CRIMSON }}>Open supporting document{activity.repeat_order_document_name ? `: ${activity.repeat_order_document_name}` : ""}</a>}
                            </div>
                            {activity?.status === "AWARD_RECOMMENDED" ? <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                                <div style={{ color: MUTED, fontSize: 12.5 }}>Verify the prior reference and all applicable Repeat Order conditions before approving.</div>
                                <button type="button" onClick={handleApproveRepeatOrder} disabled={approvingRepeatOrder} style={{ ...primaryButton, opacity: approvingRepeatOrder ? 0.65 : 1 }}>{approvingRepeatOrder ? "Approving…" : "Approve Repeat Order"}</button>
                            </div> : <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                                <div style={{ padding: 10, borderRadius: 8, background: "#E3F6E8", color: GREEN, fontSize: 13, fontWeight: 700 }}>Repeat Order approved.</div>
                                {activity?.purchase_order_id || activity?.purchase_order ? <span style={{ color: MUTED, fontSize: 13 }}>A Purchase Order is already associated with this activity.</span> : <button type="button" onClick={handleGenerateRepeatOrderPO} disabled={generatingRepeatOrderPO} style={primaryButton}>{generatingRepeatOrderPO ? "Generating…" : "Generate Draft Purchase Order"}</button>}
                            </div>}
                        </div>
                    </div>
                )}

            {/* UNSOLICITED OFFER WITH BID MATCHING — PROCUREMENT HEAD */}
            {purchaseRequest?.status === "APPROVED" && ["UNSOLICITED_OFFER_WITH_BID_MATCHING", "UNSOLICITED_OFFER_BID_MATCHING"].includes(String(activity?.procurement_method || "").trim().toUpperCase().replace(/[\s-]+/g, "_")) && ["AWARD_RECOMMENDED", "AWARDED"].includes(activity?.status) && (
                <div style={{ ...cardStyle, marginBottom: "16px" }}>
                    <div style={sectionHeaderStyle}><h5 style={{ margin: 0, color: CRIMSON, fontSize: 15, fontWeight: 700, fontFamily, display: "flex", alignItems: "center", gap: 8 }}><CheckCircle2 size={17} /> Unsolicited Offer with Bid Matching — Award Review</h5></div>
                    <div style={{ padding: 18, display: "grid", gap: 12 }}>
                        {unsolicitedAwardError && <div role="alert" style={{ padding: 11, background: "#FCE6E6", borderRadius: 8, color: RED, fontSize: 13 }}>{unsolicitedAwardError}</div>}
                        {unsolicitedAwardMessage && <div role="status" style={{ padding: 11, background: "#E3F6E8", borderRadius: 8, color: GREEN, fontSize: 13 }}>{unsolicitedAwardMessage}</div>}
                        <div><span style={labelStyle}>Original offeror</span><div style={{ color: INK, fontSize: 13 }}>{activity?.unsolicited_original_supplier_name || "-"} — {formatCurrency(activity?.unsolicited_original_offer_amount)}</div><div style={{ color: MUTED, fontSize: 12.5, marginTop: 4 }}>{activity?.unsolicited_original_offer_description}</div></div>
                        <div><span style={labelStyle}>Competing offers</span>{(activity?.unsolicited_competing_offers || []).map(o => <div key={o.id} style={{ padding: 9, marginTop: 6, border: `1px solid ${BORDER}`, borderRadius: 8, fontSize: 13 }}><strong>{o.supplier_name}</strong> — {formatCurrency(o.offer_amount)}<div style={{ color: MUTED, whiteSpace: "pre-wrap" }}>{o.offer_basis}</div></div>)}</div>
                        <div><span style={labelStyle}>Matching outcome</span><div style={{ color: INK, fontSize: 13 }}>{activity?.unsolicited_matching_decision || "-"}{activity?.unsolicited_matching_amount ? ` — ${formatCurrency(activity.unsolicited_matching_amount)}` : ""}</div><div style={{ color: MUTED, fontSize: 13, whiteSpace: "pre-wrap", marginTop: 5 }}>{activity?.unsolicited_matching_notes}</div></div>
                        <div><span style={labelStyle}>Recommended award</span><div style={{ color: INK, fontSize: 13, fontWeight: 700 }}>{activity?.unsolicited_award_supplier_name || "-"} — {formatCurrency(activity?.unsolicited_award_amount)}</div><div style={{ color: MUTED, fontSize: 13, whiteSpace: "pre-wrap", marginTop: 5 }}>{activity?.unsolicited_award_basis}</div></div>
                        {activity?.status === "AWARD_RECOMMENDED" ? <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}><div style={{ color: MUTED, fontSize: 12.5 }}>Verify the competing offer comparison and documented matching outcome before approval.</div><button type="button" onClick={handleApproveUnsolicitedAward} disabled={approvingUnsolicitedAward} style={{ ...primaryButton, opacity: approvingUnsolicitedAward ? 0.65 : 1 }}>{approvingUnsolicitedAward ? "Approving…" : "Approve Award"}</button></div> : <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}><div style={{ padding: 10, borderRadius: 8, background: "#E3F6E8", color: GREEN, fontSize: 13, fontWeight: 700 }}>Award approved.</div>{activity?.purchase_order_id || activity?.purchase_order ? <span style={{ color: MUTED, fontSize: 13 }}>A Purchase Order is already associated with this activity.</span> : <button type="button" onClick={handleGenerateUnsolicitedPO} disabled={generatingUnsolicitedPO} style={primaryButton}>{generatingUnsolicitedPO ? "Generating…" : "Generate Draft Purchase Order"}</button>}</div>}
                    </div>
                </div>
            )}

            {/* DIRECT PROCUREMENT FOR STI — PROCUREMENT HEAD */}
            {purchaseRequest?.status === "APPROVED" &&
                ["DIRECT_PROCUREMENT_STI", "DIRECT_PROCUREMENT_FOR_SCIENCE_TECHNOLOGY_AND_INNOVATION"].includes(String(activity?.procurement_method || "").trim().toUpperCase().replace(/[^A-Z0-9]+/g, "_").replace(/^_+|_+$/g, "")) &&
                ["IN_PROGRESS", "BAC_IN_PROGRESS"].includes(activity?.status) && (
                    <div style={{ ...cardStyle, marginBottom: "16px" }}>
                        <div style={sectionHeaderStyle}>
                            <h5 style={{ margin: 0, color: CRIMSON, fontSize: "15px", fontWeight: 700, fontFamily, display: "flex", alignItems: "center", gap: 8 }}>
                                <Users size={17} /> Direct Procurement for STI — Supplier & Offer
                            </h5>
                        </div>
                        <div style={{ padding: "18px" }}>
                            <p style={{ color: MUTED, fontSize: 13, marginTop: 0, fontFamily }}>
                                Record the selected supplier, agreed amount, selection basis, and supporting document URL before generating a Draft Purchase Order. Use the applicable STI procurement requirements when documenting the selection. Maximum amount: {formatCurrency(purchaseRequest?.total_amount)}.
                            </p>
                            {existingSTIPO || activity?.has_purchase_order ? (
                                <div style={{ padding: 13, borderRadius: 9, background: "#E3F6E8", color: GREEN, fontSize: 13, display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                                    <div>
                                        <CheckCircle2 size={16} style={{ marginRight: 7, verticalAlign: "text-bottom" }} />
                                        {generatedSTIPO ? "STI Draft PO created successfully" : "A Purchase Order already exists for this Procurement Activity"}
                                        {(existingSTIPO?.po_number || existingSTIPO?.number) ? ` (${existingSTIPO.po_number || existingSTIPO.number})` : ""}.
                                    </div>
                                    <button type="button" style={primaryButton} onClick={() => {
                                        const poId = existingSTIPO?.id || existingSTIPO?.uuid;
                                        navigate(poId ? `/head/po/${poId}` : "/head/po");
                                    }}>
                                        <FileText size={14} /> View Purchase Order
                                    </button>
                                </div>
                            ) : !showSTIForm ? (
                                <button type="button" style={primaryButton} onClick={handleOpenSTIForm}>Record Supplier &amp; Generate PO</button>
                            ) : (
                                <form onSubmit={handleGenerateSTIPO} style={{ display: "grid", gap: 13 }}>
                                    {stiError && <div role="alert" style={{ padding: 11, background: "#FCE6E6", borderRadius: 8, color: RED, fontSize: 13 }}>{stiError}</div>}
                                    <div>
                                        <label style={labelStyle}>Verified Supplier *</label>
                                        {loadingDirectAcquisitionSuppliers ? <div style={{ color: MUTED, fontSize: 13 }}>Loading verified suppliers...</div> : (
                                            <select required value={selectedSTISupplierId} onChange={e => setSelectedSTISupplierId(e.target.value)} style={{ width: "100%", padding: 11, border: `1px solid ${BORDER}`, borderRadius: 8 }}>
                                                <option value="">Choose a verified supplier</option>
                                                {directAcquisitionSuppliers.map(supplier => <option key={supplier.id} value={supplier.id}>{supplier.company_name}{supplier.contact_person ? ` — ${supplier.contact_person}` : ""}{supplier.email ? ` (${supplier.email})` : ""}</option>)}
                                            </select>
                                        )}
                                        {!loadingDirectAcquisitionSuppliers && directAcquisitionSuppliers.length === 0 && <div style={{ marginTop: 6, color: MUTED, fontSize: 12 }}>No verified suppliers available.</div>}
                                    </div>
                                    <div>
                                        <label style={labelStyle}>Agreed Amount (PHP) *</label>
                                        <input type="number" required min="0.01" max={Number(purchaseRequest?.total_amount || 0)} step="0.01" value={stiAgreedAmount} onChange={e => setSTIAgreedAmount(e.target.value)} placeholder="Enter agreed amount" style={{ width: "100%", padding: 11, border: `1px solid ${BORDER}`, borderRadius: 8, boxSizing: "border-box" }} />
                                    </div>
                                    <div>
                                        <label style={labelStyle}>Supplier Selection Basis *</label>
                                        <textarea required rows={3} value={stiSelectionBasis} onChange={e => setSTISelectionBasis(e.target.value)} placeholder="Document the justification and applicable STI procurement basis" style={{ width: "100%", padding: 11, border: `1px solid ${BORDER}`, borderRadius: 8, boxSizing: "border-box", resize: "vertical" }} />
                                    </div>
                                    <div>
                                        <label style={labelStyle}>Supporting Offer / Document URL *</label>
                                        <input type="url" required value={stiSupportingDocumentUrl} onChange={e => setSTISupportingDocumentUrl(e.target.value)} placeholder="https://... Supabase Storage file URL" style={{ width: "100%", padding: 11, border: `1px solid ${BORDER}`, borderRadius: 8, boxSizing: "border-box" }} />
                                        <small style={{ color: MUTED }}>Upload the file to Supabase Storage first, then paste its URL here.</small>
                                    </div>
                                    <div style={{ display: "flex", gap: 9 }}>
                                        <button type="submit" disabled={generatingSTIPO || loadingDirectAcquisitionSuppliers || directAcquisitionSuppliers.length === 0} style={{ ...primaryButton, opacity: generatingSTIPO ? 0.6 : 1 }}>{generatingSTIPO ? "Generating..." : "Generate Draft PO"}</button>
                                        <button type="button" style={outlineButton} onClick={() => { setShowSTIForm(false); setSTIError(""); }}>Cancel</button>
                                    </div>
                                </form>
                            )}
                        </div>
                    </div>
                )}

            {/* ITEMS */}
            <div style={{ ...cardStyle, marginBottom: "16px" }}>
                <div
                    style={{
                        ...sectionHeaderStyle,
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: "10px",
                    }}
                >
                    <h5
                        style={{
                            margin: 0,
                            color: CRIMSON,
                            fontSize: "15px",
                            fontWeight: 700,
                            fontFamily,
                        }}
                    >
                        Procurement Items
                    </h5>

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
                </div>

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
                        No procurement items found.
                    </div>
                ) : (
                    <div className="table-responsive">
                        <table className="table align-middle mb-0">
                            <thead>
                                <tr>
                                    <th
                                        style={{
                                            backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)",
                                            color: "#FFFFFF",
                                            padding: "11px 14px",
                                        }}
                                    >
                                        Item
                                    </th>
                                    <th
                                        style={{
                                            backgroundColor: CRIMSON,
                                            color: "#FFFFFF",
                                            padding: "11px 14px",
                                        }}
                                    >
                                        Budget Object
                                    </th>
                                    <th
                                        style={{
                                            backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)",
                                            color: "#FFFFFF",
                                            padding: "11px 14px",
                                        }}
                                    >
                                        Specification
                                    </th>
                                    <th
                                        className="text-center"
                                        style={{
                                            backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)",
                                            color: "#FFFFFF",
                                            padding: "11px 14px",
                                        }}
                                    >
                                        Qty
                                    </th>
                                    <th
                                        className="text-end"
                                        style={{
                                            backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)",
                                            color: "#FFFFFF",
                                            padding: "11px 14px",
                                        }}
                                    >
                                        Unit Cost
                                    </th>
                                    <th
                                        className="text-end"
                                        style={{
                                            backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)",
                                            color: "#FFFFFF",
                                            padding: "11px 14px",
                                        }}
                                    >
                                        Total
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {items.map((item) => (
                                    <tr key={item.id}>
                                        <td
                                            style={{
                                                padding: "12px 14px",
                                                fontWeight: 600,
                                                color: INK,
                                            }}
                                        >
                                            {item.item_name}
                                        </td>
                                        <td style={{ padding: "12px 14px", fontSize: "13px" }}>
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
                                        <td
                                            style={{
                                                padding: "12px 14px",
                                                fontSize: "13px",
                                            }}
                                        >
                                            {item.specification}
                                        </td>
                                        <td
                                            className="text-center"
                                            style={{ padding: "12px 14px" }}
                                        >
                                            {item.quantity}
                                        </td>
                                        <td
                                            className="text-end"
                                            style={{
                                                padding: "12px 14px",
                                                whiteSpace: "nowrap",
                                            }}
                                        >
                                            {formatCurrency(item.unit_cost)}
                                        </td>
                                        <td
                                            className="text-end"
                                            style={{
                                                padding: "12px 14px",
                                                whiteSpace: "nowrap",
                                                fontWeight: 600,
                                            }}
                                        >
                                            {formatCurrency(item.line_total)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* SIMPLE HISTORY */}
            <div style={{ ...cardStyle, marginBottom: "20px" }}>
                <div style={sectionHeaderStyle}>
                    <h5
                        style={{
                            margin: 0,
                            color: CRIMSON,
                            fontSize: "15px",
                            fontWeight: 700,
                            fontFamily,
                        }}
                    >
                        Request History
                    </h5>
                </div>

                <div style={{ padding: "18px", display: "grid", gap: "13px" }}>
                    <div
                        style={{
                            display: "flex",
                            alignItems: "flex-start",
                            gap: "9px",
                        }}
                    >
                        <CheckCircle2
                            size={17}
                            color={CRIMSON}
                            style={{ marginTop: "2px" }}
                        />
                        <div>
                            <div
                                style={{
                                    fontWeight: 700,
                                    fontSize: "13px",
                                    color: INK,
                                    fontFamily,
                                }}
                            >
                                Created
                            </div>
                            <div
                                style={{
                                    marginTop: "2px",
                                    color: MUTED,
                                    fontSize: "12px",
                                    fontFamily,
                                }}
                            >
                                {purchaseRequest?.created_by_name || "-"} •{" "}
                                {formatDate(purchaseRequest?.created_at)}
                            </div>
                        </div>
                    </div>

                    <div
                        style={{
                            display: "flex",
                            alignItems: "flex-start",
                            gap: "9px",
                        }}
                    >
                        {purchaseRequest?.approved_at ? (
                            <CheckCircle2
                                size={17}
                                color={GREEN}
                                style={{ marginTop: "2px" }}
                            />
                        ) : (
                            <Clock3
                                size={17}
                                color={MUTED}
                                style={{ marginTop: "2px" }}
                            />
                        )}

                        <div>
                            <div
                                style={{
                                    fontWeight: 700,
                                    fontSize: "13px",
                                    color: INK,
                                    fontFamily,
                                }}
                            >
                                Purchase Request Approval
                            </div>

                            <div
                                style={{
                                    marginTop: "2px",
                                    color: MUTED,
                                    fontSize: "12px",
                                    fontFamily,
                                }}
                            >
                                {purchaseRequest?.approved_at
                                    ? `${purchaseRequest?.approved_by_name ||
                                    "Procurement Head"
                                    } • ${formatDate(
                                        purchaseRequest.approved_at
                                    )}`
                                    : "Waiting for approval"}
                            </div>
                        </div>
                    </div>

                    {activity?.method_recommended_at && (
                        <div
                            style={{
                                display: "flex",
                                alignItems: "flex-start",
                                gap: "9px",
                            }}
                        >
                            <CheckCircle2
                                size={17}
                                color={CRIMSON}
                                style={{ marginTop: "2px" }}
                            />

                            <div>
                                <div
                                    style={{
                                        fontWeight: 700,
                                        fontSize: "13px",
                                        color: INK,
                                        fontFamily,
                                    }}
                                >
                                    Procurement Method Recommended
                                </div>

                                <div
                                    style={{
                                        marginTop: "2px",
                                        color: MUTED,
                                        fontSize: "12px",
                                        fontFamily,
                                    }}
                                >
                                    {activity.method_recommended_by ||
                                        "Procurement Staff"}{" "}
                                    •{" "}
                                    {formatMethod(
                                        activity.procurement_method
                                    )}{" "}
                                    •{" "}
                                    {formatDate(
                                        activity.method_recommended_at
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {activity?.method_approved_at && (
                        <div
                            style={{
                                display: "flex",
                                alignItems: "flex-start",
                                gap: "9px",
                            }}
                        >
                            <CheckCircle2
                                size={17}
                                color={GREEN}
                                style={{ marginTop: "2px" }}
                            />

                            <div>
                                <div
                                    style={{
                                        fontWeight: 700,
                                        fontSize: "13px",
                                        color: INK,
                                        fontFamily,
                                    }}
                                >
                                    Procurement Method Approved
                                </div>

                                <div
                                    style={{
                                        marginTop: "2px",
                                        color: MUTED,
                                        fontSize: "12px",
                                        fontFamily,
                                    }}
                                >
                                    {activity.method_approved_by ||
                                        "Procurement Head"}{" "}
                                    •{" "}
                                    {formatDate(activity.method_approved_at)}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <ApprovePRModal
                show={showApproveModal}
                onHide={() => {
                    setShowApproveModal(false);
                    loadPurchaseRequest();
                }}
                purchaseRequestId={id}
            />

            <RejectPRModal
                show={showRejectModal}
                onHide={() => {
                    setShowRejectModal(false);
                    loadPurchaseRequest();
                }}
                purchaseRequestId={id}
            />

            <style>{`
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }

                @media (max-width: 900px) {
                    .protrack-pr-head-grid {
                        grid-template-columns: 1fr !important;
                    }
                }
            `}</style>
        </ProcurementHeadLayout>
    );
};

export default PRApprove;
