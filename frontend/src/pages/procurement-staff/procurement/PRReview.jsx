import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAlert } from "../../../contexts/useAlert";
import {
    AlertCircle,
    ArrowLeft,
    CheckCircle2,
    ChevronDown,
    ChevronUp,
    Clock3,
    FileText,
    Loader2,
    Search,
    Wallet,
    Users,
    FileDown,
    LoaderCircle,
    Plus,
} from "lucide-react";

import ProcurementStaffLayout from "../../../layouts/ProcurementStaffLayout";
import ReviewPRModal from "../../../components/procurement/modals/ReviewPRModal";
import BudgetObjectCell from "../../../components/procurement/BudgetObjectCell";

import {
    getPRDetails,
    getProcurementMethodCandidates,
    recommendProcurementMethod,
    recordNegotiatedProcurementJustification,
    recordNegotiatedProcurementOffer,
    recordRepeatOrder,
    recordUnsolicitedOriginalOffer,
    recordUnsolicitedCompetingOffer,
    recordUnsolicitedMatchingOutcome,

    downloadPurchaseRequestPdf,
    downloadPurchaseRequestDocx
} from "../../../services/procurementService";
import {
    generateDirectProcurementSTIPurchaseOrder,
} from "../../../services/purchaseOrderService";
import {
    getDirectAcquisitionSuppliers,
} from "../../../services/rfqService";

const CRIMSON = "var(--brand-primary)";
const INK = "#2B2B2B";
const MUTED = "#777777";
const BORDER = "#E9E5E0";
const SOFT = "#FAF8F6";
const GREEN = "#1E8E4C";
const WARNING = "#B8860B";
const BLUE = "#1E6F86";

const fontFamily = "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";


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
    color: CRIMSON,
    fontSize: "1rem",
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

const secondaryButton = {
    border: `1px solid ${BORDER}`,
    borderRadius: "8px",
    backgroundColor: "#FFFFFF",
    color: INK,
    padding: "8px 14px",
    fontSize: "13px",
    fontWeight: 600,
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
    REJECTED: { label: "Rejected", bg: "#FCE6E6", color: "#C0392B" },
};

const procurementStatusConfig = {
    PENDING_MODE: {
        label: "Select Procurement Method",
        bg: "#FFF4DA",
        color: WARNING,
    },
    MODE_RECOMMENDED: {
        label: "Waiting for Head Approval",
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
        color: "#C0392B",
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

const formatRuleType = (type) => {
    if (!type) return "";

    return String(type)
        .replaceAll("_", " ")
        .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

const statusPill = (status, configMap = statusConfig) => {
    const config = configMap[status] || {
        label: String(status || "Unknown").replaceAll("_", " "),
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

const PRReview = () => {
    const { showAlert } = useAlert();
    const navigate = useNavigate();
    const { id } = useParams();

    const [loading, setLoading] = useState(true);
    const [purchaseRequest, setPurchaseRequest] = useState(null);
    const [error, setError] = useState("");

    const [showReviewModal, setShowReviewModal] = useState(false);

    const [candidates, setCandidates] = useState([]);
    const [selectedRuleId, setSelectedRuleId] = useState("");
    const [expandedRuleId, setExpandedRuleId] = useState(null);

    const [loadingCandidates, setLoadingCandidates] = useState(false);
    const [candidateError, setCandidateError] = useState("");
    const [recommending, setRecommending] = useState(false);
    const [actionMessage, setActionMessage] = useState("");

    const [showDirectAcquisitionForm, setShowDirectAcquisitionForm] = useState(false);
    const [directAcquisitionSuppliers, setDirectAcquisitionSuppliers] = useState([]);
    const [loadingDirectAcquisitionSuppliers, setLoadingDirectAcquisitionSuppliers] = useState(false);
    const [directAcquisitionError, setDirectAcquisitionError] = useState("");
    const [selectedDirectSupplierId, setSelectedDirectSupplierId] = useState("");
    const [agreedAmount, setAgreedAmount] = useState("");
    const [supplierSelectionBasis, setSupplierSelectionBasis] = useState("");
    const [generatingDirectPO, setGeneratingDirectPO] = useState(false);

    const [showNegotiatedForm, setShowNegotiatedForm] = useState(false);
    const [negotiatedCase, setNegotiatedCase] = useState("");
    const [negotiatedJustification, setNegotiatedJustification] = useState("");
    const [negotiatedDocumentUrl, setNegotiatedDocumentUrl] = useState("");
    const [negotiatedDocumentName, setNegotiatedDocumentName] = useState("");
    const [savingNegotiatedJustification, setSavingNegotiatedJustification] = useState(false);
    const [negotiatedError, setNegotiatedError] = useState("");

    const [showNegotiatedOfferForm, setShowNegotiatedOfferForm] = useState(false);
    const [negotiatedSupplierId, setNegotiatedSupplierId] = useState("");
    const [negotiatedOfferAmount, setNegotiatedOfferAmount] = useState("");
    const [negotiatedSupplierBasis, setNegotiatedSupplierBasis] = useState("");
    const [savingNegotiatedOffer, setSavingNegotiatedOffer] = useState(false);
    const [negotiatedOfferError, setNegotiatedOfferError] = useState("");
    const [negotiatedSuppliers, setNegotiatedSuppliers] = useState([]);
    const [loadingNegotiatedSuppliers, setLoadingNegotiatedSuppliers] = useState(false);

    const [repeatOrderPreviousPO, setRepeatOrderPreviousPO] = useState("");
    const [repeatOrderJustification, setRepeatOrderJustification] = useState("");
    const [repeatOrderDocumentUrl, setRepeatOrderDocumentUrl] = useState("");
    const [repeatOrderDocumentName, setRepeatOrderDocumentName] = useState("");
    const [repeatOrderSupplierId, setRepeatOrderSupplierId] = useState("");
    const [repeatOrderAmount, setRepeatOrderAmount] = useState("");
    const [repeatOrderBasis, setRepeatOrderBasis] = useState("");
    const [repeatOrderError, setRepeatOrderError] = useState("");
    const [savingRepeatOrder, setSavingRepeatOrder] = useState(false);
    const [showRepeatOrderForm, setShowRepeatOrderForm] = useState(false);
    const [showUnsolicitedOfferForm, setShowUnsolicitedOfferForm] = useState(false);
    const [unsolicitedOriginalSupplierId, setUnsolicitedOriginalSupplierId] = useState("");
    const [unsolicitedOriginalAmount, setUnsolicitedOriginalAmount] = useState("");
    const [unsolicitedDescription, setUnsolicitedDescription] = useState("");
    const [unsolicitedJustification, setUnsolicitedJustification] = useState("");
    const [unsolicitedDocumentUrl, setUnsolicitedDocumentUrl] = useState("");
    const [unsolicitedDocumentName, setUnsolicitedDocumentName] = useState("");
    const [unsolicitedCompetingSupplierId, setUnsolicitedCompetingSupplierId] = useState("");
    const [unsolicitedCompetingAmount, setUnsolicitedCompetingAmount] = useState("");
    const [unsolicitedCompetingBasis, setUnsolicitedCompetingBasis] = useState("");
    const [unsolicitedCompetingDocumentUrl, setUnsolicitedCompetingDocumentUrl] = useState("");
    const [unsolicitedDecision, setUnsolicitedDecision] = useState("MATCHED");
    const [unsolicitedMatchingAmount, setUnsolicitedMatchingAmount] = useState("");
    const [unsolicitedSelectedCompetingId, setUnsolicitedSelectedCompetingId] = useState("");
    const [unsolicitedMatchingNotes, setUnsolicitedMatchingNotes] = useState("");
    const [unsolicitedAwardBasis, setUnsolicitedAwardBasis] = useState("");
    const [unsolicitedError, setUnsolicitedError] = useState("");
    const [unsolicitedSaving, setUnsolicitedSaving] = useState(false);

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
            setCandidateError("");
            setActionMessage("");
            setCandidates([]);
            setSelectedRuleId("");
            setExpandedRuleId(null);

            const response = await getPRDetails(id);
            const data = response.data?.data ?? response.data;

            setPurchaseRequest(data);

            const activity = data?.procurement_activity;
            const normalizedLoadedMethod = String(activity?.procurement_method || "").trim().toUpperCase().replace(/[\s-]+/g, "_");
            if (["UNSOLICITED_OFFER_WITH_BID_MATCHING", "UNSOLICITED_OFFER_BID_MATCHING"].includes(normalizedLoadedMethod)) {
                try { const supplierResponse = await getDirectAcquisitionSuppliers(); const supplierData = supplierResponse.data?.data ?? supplierResponse.data; setDirectAcquisitionSuppliers(Array.isArray(supplierData) ? supplierData : []); }
                catch (supplierError) { setUnsolicitedError(supplierError.response?.data?.message || "Unable to load verified suppliers."); }
            }

            if (data?.status === "APPROVED" && activity?.status === "PENDING_MODE") {
                await loadMethodCandidates();
            }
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

    const loadMethodCandidates = async () => {
        try {
            setLoadingCandidates(true);
            setCandidateError("");

            const response = await getProcurementMethodCandidates(id);
            const data = response.data?.data ?? response.data;

            const list = Array.isArray(data?.candidates) ? data.candidates : [];

            setCandidates(list);

            if (list.length === 1) {
                setSelectedRuleId(String(list[0].id));
            }
        } catch (err) {
            console.error(err);

            setCandidates([]);
            setSelectedRuleId("");

            setCandidateError(
                err.response?.data?.message ??
                err.response?.data?.error ??
                "Unable to load applicable procurement methods."
            );
        } finally {
            setLoadingCandidates(false);
        }
    };

    const handleRecommend = async () => {
        if (!selectedRuleId || recommending) return;

        const selectedCandidate = candidates.find(
            (candidate) => String(candidate.id) === String(selectedRuleId)
        );

        const methodName = formatMethod(selectedCandidate?.procurement_method);

        const confirmed = window.confirm(
            `Recommend "${methodName}" for ${purchaseRequest?.pr_number}?`
        );

        if (!confirmed) return;

        try {
            setRecommending(true);
            setError("");
            setActionMessage("");

            const response = await recommendProcurementMethod(
                id,
                selectedRuleId
            );

            const data = response.data?.data ?? response.data;
            const currentActivity = purchaseRequest?.procurement_activity || {};

            const updatedActivity = {
                ...currentActivity,
                id: data.procurement_activity_id,
                procurement_method: data.procurement_method,
                procurement_rule: data.procurement_rule,
                requires_bac: data.requires_bac,
                status: data.status,
                method_recommended_by: data.recommended_by,
                method_recommended_at: data.recommended_at,
            };

            setPurchaseRequest((current) => ({
                ...current,
                procurement_activity: updatedActivity,
            }));

            setCandidates([]);
            setSelectedRuleId("");
            setExpandedRuleId(null);

            setActionMessage(
                response.data?.message ??
                "Procurement method recommended successfully."
            );
        } catch (err) {
            console.error(err);

            setError(
                err.response?.data?.message ??
                err.response?.data?.error ??
                "Unable to recommend the procurement method."
            );
        } finally {
            setRecommending(false);
        }
    };

    const handleOpenDirectProcurementSTIForm = async () => {
        setShowDirectAcquisitionForm(true);
        setDirectAcquisitionError("");
        if (directAcquisitionSuppliers.length > 0) return;

        try {
            setLoadingDirectAcquisitionSuppliers(true);
            const response = await getDirectAcquisitionSuppliers();
            const payload = response.data?.data ?? response.data;
            const list = Array.isArray(payload) ? payload : [];
            setDirectAcquisitionSuppliers(list);
        } catch (err) {
            setDirectAcquisitionError(
                err.response?.data?.message ??
                err.response?.data?.error ??
                "Unable to load verified suppliers."
            );
        } finally {
            setLoadingDirectAcquisitionSuppliers(false);
        }
    };

    const handleGenerateDirectProcurementSTIPO = async (event) => {
        event.preventDefault();
        if (!activity?.id || !selectedDirectSupplierId || generatingDirectPO) return;

        const amount = Number(agreedAmount);
        const budget = Number(purchaseRequest?.total_amount || 0);
        if (!Number.isFinite(amount) || amount <= 0 || amount > budget) {
            setDirectAcquisitionError(`Enter an agreed amount greater than zero and not more than ${formatCurrency(budget)}.`);
            return;
        }
        if (!supplierSelectionBasis.trim()) {
            setDirectAcquisitionError("Please provide the basis for selecting this supplier.");
            return;
        }

        try {
            setGeneratingDirectPO(true);
            setDirectAcquisitionError("");
            const response = await generateDirectProcurementSTIPurchaseOrder(activity.id, {
                supplier_id: selectedDirectSupplierId,
                agreed_amount: amount.toFixed(2),
                supplier_selection_basis: supplierSelectionBasis.trim(),
            });
            const payload = response.data?.data ?? response.data;
            setShowDirectAcquisitionForm(false);
            await loadPurchaseRequest();
            setActionMessage(response.message || payload?.message || "Draft Purchase Order generated successfully.");
        } catch (err) {
            setDirectAcquisitionError(
                err.response?.data?.message ??
                err.response?.data?.error ??
                "Unable to generate the Direct Procurement for STI Purchase Order."
            );
        } finally {
            setGeneratingDirectPO(false);
        }
    };


    const handleSaveUnsolicitedOriginal = async (event) => {
        event.preventDefault();
        if (!id || unsolicitedSaving) return;
        const amount = Number(unsolicitedOriginalAmount);
        if (!unsolicitedOriginalSupplierId || !Number.isFinite(amount) || amount <= 0 || amount > Number(purchaseRequest?.total_amount || 0) || !unsolicitedDescription.trim() || unsolicitedJustification.trim().length < 10) {
            setUnsolicitedError("Enter the verified original offeror, a valid amount within the PR budget, offer details, and a clear justification."); return;
        }
        try {
            setUnsolicitedSaving(true); setUnsolicitedError("");
            const r = await recordUnsolicitedOriginalOffer(id, { supplier_id: unsolicitedOriginalSupplierId, offer_amount: amount.toFixed(2), offer_description: unsolicitedDescription.trim(), justification: unsolicitedJustification.trim(), document_url: unsolicitedDocumentUrl.trim(), document_name: unsolicitedDocumentName.trim() });
            const d = r.data?.data ?? r.data;
            setPurchaseRequest(cur => ({ ...cur, procurement_activity: { ...(cur?.procurement_activity || {}), ...d } }));
            setActionMessage(r.data?.message || "Original unsolicited offer recorded.");
        } catch (e) { setUnsolicitedError(e.response?.data?.message || "Unable to record the original offer."); }
        finally { setUnsolicitedSaving(false); }
    };

    const handleSaveUnsolicitedCompeting = async (event) => {
        event.preventDefault();
        if (!id || unsolicitedSaving) return;
        const amount = Number(unsolicitedCompetingAmount);
        if (!unsolicitedCompetingSupplierId || !Number.isFinite(amount) || amount <= 0 || amount > Number(purchaseRequest?.total_amount || 0) || unsolicitedCompetingBasis.trim().length < 10) {
            setUnsolicitedError("Choose a verified competing supplier, enter a valid amount, and provide the offer basis."); return;
        }
        try {
            setUnsolicitedSaving(true); setUnsolicitedError("");
            const r = await recordUnsolicitedCompetingOffer(id, { supplier_id: unsolicitedCompetingSupplierId, offer_amount: amount.toFixed(2), offer_basis: unsolicitedCompetingBasis.trim(), document_url: unsolicitedCompetingDocumentUrl.trim() });
            await loadPurchaseRequest(); setUnsolicitedCompetingSupplierId(""); setUnsolicitedCompetingAmount(""); setUnsolicitedCompetingBasis(""); setUnsolicitedCompetingDocumentUrl("");
            setActionMessage(r.data?.message || "Competing offer recorded.");
        } catch (e) { setUnsolicitedError(e.response?.data?.message || "Unable to record the competing offer."); }
        finally { setUnsolicitedSaving(false); }
    };

    const handleSaveUnsolicitedMatching = async (event) => {
        event.preventDefault();
        if (!id || unsolicitedSaving) return;
        if (unsolicitedMatchingNotes.trim().length < 10 || unsolicitedAwardBasis.trim().length < 10 || (unsolicitedDecision === "MATCHED" && (!Number(unsolicitedMatchingAmount) || Number(unsolicitedMatchingAmount) <= 0)) || (unsolicitedDecision === "DECLINED" && !unsolicitedSelectedCompetingId)) {
            setUnsolicitedError("Complete the matching outcome and award basis."); return;
        }
        try {
            setUnsolicitedSaving(true); setUnsolicitedError("");
            const payload = { matching_decision: unsolicitedDecision, matching_notes: unsolicitedMatchingNotes.trim(), award_basis: unsolicitedAwardBasis.trim(), ...(unsolicitedDecision === "MATCHED" ? { matching_amount: Number(unsolicitedMatchingAmount).toFixed(2) } : { selected_competing_offer_id: unsolicitedSelectedCompetingId }) };
            const r = await recordUnsolicitedMatchingOutcome(id, payload); const d = r.data?.data ?? r.data;
            setPurchaseRequest(cur => ({ ...cur, procurement_activity: { ...(cur?.procurement_activity || {}), ...d } }));
            setActionMessage(r.data?.message || "Matching outcome submitted for Procurement Head review.");
        } catch (e) { setUnsolicitedError(e.response?.data?.message || "Unable to record matching outcome."); }
        finally { setUnsolicitedSaving(false); }
    };

    const handleSaveRepeatOrder = async (event) => {
        event.preventDefault();
        const amount = Number(repeatOrderAmount);
        if (!id || savingRepeatOrder) return;
        if (!repeatOrderPreviousPO.trim() || repeatOrderJustification.trim().length < 10 || !repeatOrderSupplierId || !Number.isFinite(amount) || amount <= 0 || amount > Number(purchaseRequest?.total_amount || 0) || repeatOrderBasis.trim().length < 10) {
            setRepeatOrderError("Enter the previous PO/contract reference, clear justification, verified supplier, valid amount within the PR budget, and supplier/price basis.");
            return;
        }
        try {
            setSavingRepeatOrder(true); setRepeatOrderError("");
            const response = await recordRepeatOrder(id, {
                repeat_order_previous_po_number: repeatOrderPreviousPO.trim(),
                repeat_order_justification: repeatOrderJustification.trim(),
                repeat_order_document_url: repeatOrderDocumentUrl.trim(),
                repeat_order_document_name: repeatOrderDocumentName.trim(),
                supplier_id: repeatOrderSupplierId,
                agreed_amount: amount.toFixed(2),
                supplier_selection_basis: repeatOrderBasis.trim(),
            });
            const payload = response.data?.data ?? response.data;
            setPurchaseRequest(current => ({ ...current, procurement_activity: { ...(current?.procurement_activity || {}), ...payload } }));
            setShowRepeatOrderForm(false);
            setActionMessage(response.data?.message || "Repeat Order recommendation submitted for Procurement Head review.");
        } catch (err) {
            setRepeatOrderError(err.response?.data?.message ?? err.response?.data?.error ?? "Unable to submit the Repeat Order recommendation.");
        } finally { setSavingRepeatOrder(false); }
    };

    const handleSaveNegotiatedJustification = async (event) => {
        event.preventDefault();
        if (!id || savingNegotiatedJustification) return;
        if (!negotiatedCase || negotiatedJustification.trim().length < 10) {
            setNegotiatedError("Select the applicable case and provide a clear justification.");
            return;
        }
        try {
            setSavingNegotiatedJustification(true);
            setNegotiatedError("");
            const response = await recordNegotiatedProcurementJustification(id, {
                negotiated_procurement_case: negotiatedCase,
                negotiated_procurement_justification: negotiatedJustification.trim(),
                negotiated_procurement_document_url: negotiatedDocumentUrl.trim(),
                negotiated_procurement_document_name: negotiatedDocumentName.trim(),
            });
            const payload = response.data?.data ?? response.data;
            setPurchaseRequest((current) => ({
                ...current,
                procurement_activity: {
                    ...(current?.procurement_activity || {}),
                    negotiated_procurement_case: payload?.negotiated_procurement_case || negotiatedCase,
                    negotiated_procurement_justification: payload?.negotiated_procurement_justification || negotiatedJustification.trim(),
                    negotiated_procurement_document_url: payload?.negotiated_procurement_document_url || negotiatedDocumentUrl.trim(),
                    negotiated_procurement_document_name: payload?.negotiated_procurement_document_name || negotiatedDocumentName.trim(),
                    negotiated_procurement_recorded_at: payload?.negotiated_procurement_recorded_at,
                },
            }));
            setShowNegotiatedForm(false);
            setActionMessage(response.data?.message || payload?.message || "Negotiated Procurement justification saved.");
        } catch (err) {
            setNegotiatedError(
                err.response?.data?.message ??
                err.response?.data?.error ??
                "Unable to save the Negotiated Procurement justification."
            );
        } finally {
            setSavingNegotiatedJustification(false);
        }
    };

    const handleOpenNegotiatedOfferForm = async () => {
        setShowNegotiatedOfferForm(true);
        setNegotiatedOfferError("");
        if (negotiatedSuppliers.length) return;
        try {
            setLoadingNegotiatedSuppliers(true);
            const response = await getDirectAcquisitionSuppliers();
            const payload = response.data?.data ?? response.data;
            setNegotiatedSuppliers(Array.isArray(payload) ? payload : []);
        } catch (err) {
            setNegotiatedOfferError(err.response?.data?.message ?? err.response?.data?.error ?? "Unable to load verified suppliers.");
        } finally {
            setLoadingNegotiatedSuppliers(false);
        }
    };

    const handleSaveNegotiatedOffer = async (event) => {
        event.preventDefault();
        if (!id || savingNegotiatedOffer) return;
        const amount = Number(negotiatedOfferAmount);
        if (!negotiatedSupplierId || !Number.isFinite(amount) || amount <= 0 || amount > Number(purchaseRequest?.total_amount || 0) || negotiatedSupplierBasis.trim().length < 10) {
            setNegotiatedOfferError("Choose a verified supplier, enter a valid amount within the PR budget, and provide the selection basis.");
            return;
        }
        try {
            setSavingNegotiatedOffer(true);
            setNegotiatedOfferError("");
            const response = await recordNegotiatedProcurementOffer(id, {
                supplier_id: negotiatedSupplierId,
                agreed_amount: amount.toFixed(2),
                supplier_selection_basis: negotiatedSupplierBasis.trim(),
            });
            const payload = response.data?.data ?? response.data;
            setPurchaseRequest((current) => ({
                ...current,
                procurement_activity: {
                    ...(current?.procurement_activity || {}),
                    negotiated_procurement_supplier_id: payload?.supplier_id || negotiatedSupplierId,
                    negotiated_procurement_supplier_name: payload?.supplier_name,
                    negotiated_procurement_offer_amount: payload?.agreed_amount || amount,
                    negotiated_procurement_supplier_basis: payload?.supplier_selection_basis || negotiatedSupplierBasis.trim(),
                    status: payload?.status || "AWARD_RECOMMENDED",
                },
            }));
            setShowNegotiatedOfferForm(false);
            setActionMessage(response.data?.message || "Negotiated offer submitted for Procurement Head approval.");
        } catch (err) {
            setNegotiatedOfferError(err.response?.data?.message ?? err.response?.data?.error ?? "Unable to save the negotiated offer.");
        } finally {
            setSavingNegotiatedOffer(false);
        }
    };

    const activity = purchaseRequest?.procurement_activity;
    const activityStatus = activity?.status || "PENDING_MODE";
    const items = purchaseRequest?.items || [];

    const normalizedMethod = String(
        activity?.procurement_method || ""
    )
        .trim()
        .toUpperCase()
        .replace(/[^A-Z0-9]+/g, "_")
        .replace(/^_+|_+$/g, "");

    // These methods use the shared RFQ/invitation workflow after BAC starts.
    // Keep the method allowlist explicit so unrelated procurement methods
    // do not accidentally display the RFQ action.
    const canCreateRFQ =
        [
            "SMALL_VALUE_PROCUREMENT",
            "DIRECT_CONTRACTING",
            "COMPETITIVE_DIALOGUE",
            "LIMITED_SOURCE_BIDDING",
        ].includes(normalizedMethod) &&
        activityStatus === "BAC_IN_PROGRESS";

    const selectedCandidate = candidates.find(
        (candidate) => String(candidate.id) === String(selectedRuleId)
    );

    if (loading) {
        return (
            <ProcurementStaffLayout>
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
            </ProcurementStaffLayout>
        );
    }

    if (error && !purchaseRequest) {
        return (
            <ProcurementStaffLayout>
                <div style={{ marginBottom: "18px" }}>
                    <button
                        type="button"
                        onClick={() => navigate("/staff/pr")}
                        style={secondaryButton}
                    >
                        <ArrowLeft size={14} />
                        Back
                    </button>
                </div>

                <div
                    style={{
                        ...cardStyle,
                        padding: "24px",
                        textAlign: "center",
                    }}
                >
                    <AlertCircle size={34} color="#C0392B" />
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
            </ProcurementStaffLayout>
        );
    }

    /* ---------- Timeline steps ---------- */
    const timeline = [
        {
            title: "Created",
            by: purchaseRequest?.created_by_name || "-",
            when: formatDate(purchaseRequest?.created_at),
            done: true,
        },
        {
            title: "Purchase Request Approved",
            by: purchaseRequest?.approved_at
                ? purchaseRequest?.approved_by_name || "Procurement Head"
                : null,
            when: purchaseRequest?.approved_at
                ? formatDate(purchaseRequest.approved_at)
                : "Waiting for Approval",
            done: Boolean(purchaseRequest?.approved_at),
        },
    ];

    if (activity?.method_recommended_at) {
        timeline.push({
            title: "Procurement Method Recommended",
            by: `${activity.method_recommended_by || "Procurement Staff"} • ${formatMethod(
                activity.procurement_method
            )}`,
            when: formatDate(activity.method_recommended_at),
            done: true,
        });
    }

    if (activity?.method_approved_at) {
        timeline.push({
            title: "Procurement Method Approved",
            by: activity.method_approved_by || "Procurement Head",
            when: formatDate(activity.method_approved_at),
            done: true,
        });
    }


    return (
        <ProcurementStaffLayout>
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
                    onClick={() => navigate("/staff/pr")}
                    style={secondaryButton}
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
                            fontSize: "12px",
                            color: MUTED,
                            fontFamily,
                        }}
                    >
                        View the request and continue its procurement process.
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

            {actionMessage && (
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
                    <span>{actionMessage}</span>
                </div>
            )}

            {/* PR HEADER */}

            <div
                style={{
                    ...cardStyle,
                    marginBottom: "20px",
                    overflow: "hidden",
                }}
            >
                <div
                    style={{
                        padding: "22px 24px",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: "20px",
                        flexWrap: "wrap",
                    }}
                >
                    {/* Left: Purchase Request information */}
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "14px",
                            minWidth: 0,
                            flex: "1 1 280px",
                        }}
                    >
                        <div
                            style={{
                                width: "48px",
                                height: "48px",
                                minWidth: "48px",
                                borderRadius: "12px",
                                backgroundColor: "var(--brand-primary-soft)",
                                border: "1px solid var(--brand-primary-border)",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                color: CRIMSON,
                            }}
                        >
                            <FileText size={23} />
                        </div>

                        <div style={{ minWidth: 0 }}>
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
                                        fontSize: "22px",
                                        lineHeight: 1.3,
                                        fontWeight: 750,
                                        color: INK,
                                        fontFamily,
                                        overflowWrap: "anywhere",
                                    }}
                                >
                                    {purchaseRequest?.pr_number || "Purchase Request"}
                                </h3>

                                {statusPill(purchaseRequest?.status)}
                            </div>

                            <div
                                style={{
                                    marginTop: "5px",
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "6px",
                                    color: MUTED,
                                    fontSize: "13px",
                                    fontFamily,
                                }}
                            >
                                <span>Purchase Request</span>
                                {purchaseRequest?.created_at && (
                                    <>
                                        <span>·</span>
                                        <span>
                                            {new Date(
                                                purchaseRequest.created_at
                                            ).toLocaleDateString("en-PH", {
                                                year: "numeric",
                                                month: "short",
                                                day: "numeric",
                                            })}
                                        </span>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Right: Export and workflow actions */}
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "flex-end",
                            gap: "10px",
                            flexWrap: "wrap",
                            flex: "0 1 auto",
                        }}
                    >
                        {/* Export actions */}
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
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
                                    border: "1px solid var(--brand-primary-border)",
                                    display: "inline-flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    gap: "8px",
                                    opacity: downloadingPdf ? 0.65 : 1,
                                    cursor: downloadingPdf ? "wait" : "pointer",
                                }}
                                onClick={handleDownloadPdf}
                                disabled={downloadingPdf || downloadingDocx}
                                title="Download Purchase Request as PDF"
                            >
                                {downloadingPdf ? (
                                    <LoaderCircle
                                        size={15}
                                        style={{ animation: "spin 1s linear infinite" }}
                                    />
                                ) : (
                                    <FileDown size={15} />
                                )}
                                {downloadingPdf ? "Preparing PDF..." : "Export PDF"}
                            </button>

                            <button
                                type="button"
                                style={{
                                    ...primaryButton,
                                    backgroundColor: "#FFFFFF",
                                    color: INK,
                                    border: "1px solid #D1D5DB",
                                    display: "inline-flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    gap: "8px",
                                    opacity: downloadingDocx ? 0.65 : 1,
                                    cursor: downloadingDocx ? "wait" : "pointer",
                                }}
                                onClick={handleDownloadDocx}
                                disabled={downloadingPdf || downloadingDocx}
                                title="Download editable Word document"
                            >
                                {downloadingDocx ? (
                                    <LoaderCircle
                                        size={15}
                                        style={{ animation: "spin 1s linear infinite" }}
                                    />
                                ) : (
                                    <FileText size={15} />
                                )}
                                {downloadingDocx ? "Preparing Word..." : "Export Word"}
                            </button>
                        </div>

                        {/* Divider */}
                        {(purchaseRequest?.status === "SUBMITTED" || canCreateRFQ) && (
                            <div
                                style={{
                                    width: "1px",
                                    height: "30px",
                                    backgroundColor: "#E5E7EB",
                                    margin: "0 2px",
                                }}
                            />
                        )}

                        {/* Workflow actions */}
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "8px",
                                flexWrap: "wrap",
                            }}
                        >
                            {purchaseRequest?.status === "SUBMITTED" && (
                                <button
                                    type="button"
                                    onClick={() => setShowReviewModal(true)}
                                    style={{
                                        ...primaryButton,
                                        display: "inline-flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        gap: "8px",
                                    }}
                                >
                                    <Search size={15} />
                                    Review Request
                                </button>
                            )}

                            {canCreateRFQ && (
                                <button
                                    type="button"
                                    onClick={() =>
                                        navigate(`/staff/rfq/create/${id}`)
                                    }
                                    style={{
                                        ...primaryButton,
                                        display: "inline-flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        gap: "8px",
                                    }}
                                >
                                    <Plus size={15} />
                                    Create RFQ Draft
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>


            <div
                style={{
                    display: "grid",
                    gridTemplateColumns: "minmax(0, 1.55fr) minmax(260px, 0.8fr)",
                    gap: "16px",
                    marginBottom: "16px",
                }}
            >
                {/* REQUEST DETAILS */}
                <div style={cardStyle}>
                    <div style={sectionHeaderStyle}>
                        <h5
                            style={{
                                margin: 0,
                                color: CRIMSON,
                                fontWeight: 700,
                                fontSize: "15px",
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
                                gap: "16px",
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
                        </div>
                    </div>
                </div>

                {/* BUDGET */}
                <div style={cardStyle}>
                    <div style={sectionHeaderStyle}>
                        <h5
                            style={{
                                margin: 0,
                                color: CRIMSON,
                                fontWeight: 700,
                                fontSize: "15px",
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
                                backgroundColor: SOFT,
                                border: `1px solid ${BORDER}`,
                                borderRadius: "9px",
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
                                backgroundColor: SOFT,
                                border: `1px solid ${BORDER}`,
                                borderRadius: "9px",
                            }}
                        >
                            <span style={labelStyle}>Current PR</span>
                            <div
                                style={{
                                    ...valueStyle,
                                    color: CRIMSON,
                                    fontSize: "16px",
                                }}
                            >
                                {formatCurrency(purchaseRequest?.total_amount)}
                            </div>
                        </div>

                        <div
                            style={{
                                padding: "11px 12px",
                                backgroundColor: SOFT,
                                border: `1px solid ${BORDER}`,
                                borderRadius: "9px",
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
                            fontWeight: 700,
                            fontSize: "15px",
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
                                        className="small text-uppercase"
                                        style={{
                                            backgroundColor: CRIMSON,
                                            color: "#FFFFFF",
                                            padding: "11px 14px",
                                        }}
                                    >
                                        Item
                                    </th>
                                    <th
                                        className="small text-uppercase"
                                        style={{
                                            backgroundColor: CRIMSON,
                                            color: "#FFFFFF",
                                            padding: "11px 14px",
                                        }}
                                    >
                                        Budget Object
                                    </th>
                                    <th
                                        className="small text-uppercase"
                                        style={{
                                            backgroundColor: CRIMSON,
                                            color: "#FFFFFF",
                                            padding: "11px 14px",
                                        }}
                                    >
                                        Specification
                                    </th>
                                    <th
                                        className="small text-uppercase text-center"
                                        style={{
                                            backgroundColor: CRIMSON,
                                            color: "#FFFFFF",
                                            padding: "11px 14px",
                                        }}
                                    >
                                        Qty
                                    </th>
                                    <th
                                        className="small text-uppercase text-end"
                                        style={{
                                            backgroundColor: CRIMSON,
                                            color: "#FFFFFF",
                                            padding: "11px 14px",
                                        }}
                                    >
                                        Unit Cost
                                    </th>
                                    <th
                                        className="small text-uppercase text-end"
                                        style={{
                                            backgroundColor: CRIMSON,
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
                                                color: "#4B4B4B",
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

            {/* PROCUREMENT PROCESS */}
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
                                fontWeight: 700,
                                fontSize: "15px",
                                fontFamily,
                            }}
                        >
                            Procurement Process
                        </h5>
                    </div>
                </div>

                <div style={{ padding: "18px" }}>
                    <div
                        style={{
                            display: "grid",
                            gridTemplateColumns:
                                "repeat(3, minmax(0, 1fr))",
                            gap: "10px",
                            marginBottom: "18px",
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
                            <span style={labelStyle}>PR Status</span>
                            {statusPill(purchaseRequest?.status)}
                        </div>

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
                                {formatMethod(activity?.procurement_method)}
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
                            <span style={labelStyle}>Process Status</span>
                            {statusPill(
                                activityStatus,
                                procurementStatusConfig
                            )}
                        </div>
                    </div>

                    {/* METHOD SELECTION */}
                    {purchaseRequest?.status === "APPROVED" &&
                        activityStatus === "PENDING_MODE" && (
                            <div
                                style={{
                                    border: `1px solid ${BORDER}`,
                                    borderRadius: "11px",
                                    padding: "15px",
                                }}
                            >
                                <div style={{ marginBottom: "13px" }}>
                                    <div
                                        style={{
                                            fontWeight: 700,
                                            color: INK,
                                            fontSize: "15px",
                                            fontFamily,
                                        }}
                                    >
                                        Select Procurement Method
                                    </div>
                                    <div
                                        style={{
                                            marginTop: "3px",
                                            color: MUTED,
                                            fontSize: "12.5px",
                                            fontFamily,
                                        }}
                                    >
                                        Choose one of the applicable methods
                                        for this Purchase Request.
                                    </div>
                                </div>

                                {loadingCandidates ? (
                                    <div
                                        style={{
                                            padding: "32px 15px",
                                            textAlign: "center",
                                            color: MUTED,
                                            fontFamily,
                                        }}
                                    >
                                        <Loader2
                                            size={23}
                                            color={CRIMSON}
                                            style={{
                                                animation:
                                                    "spin 1s linear infinite",
                                                marginBottom: "7px",
                                            }}
                                        />
                                        <div style={{ fontWeight: 600 }}>
                                            Loading applicable methods...
                                        </div>
                                    </div>
                                ) : candidateError ? (
                                    <div
                                        style={{
                                            padding: "12px 13px",
                                            borderRadius: "8px",
                                            backgroundColor: "#FFF8F2",
                                            border: "1px solid #F1D6BC",
                                            color: "#8A5A2B",
                                            fontSize: "12.5px",
                                            fontFamily,
                                        }}
                                    >
                                        {candidateError}
                                    </div>
                                ) : candidates.length === 0 ? (
                                    <div
                                        style={{
                                            padding: "12px 13px",
                                            borderRadius: "8px",
                                            backgroundColor: "#FFF8F2",
                                            border: "1px solid #F1D6BC",
                                            color: "#8A5A2B",
                                            fontSize: "12.5px",
                                            fontFamily,
                                        }}
                                    >
                                        No applicable procurement methods were
                                        found for this Purchase Request.
                                    </div>
                                ) : (
                                    <>
                                        <div
                                            style={{
                                                display: "grid",
                                                gap: "9px",
                                            }}
                                        >
                                            {candidates.map((candidate) => {
                                                const isSelected =
                                                    String(
                                                        candidate.id
                                                    ) ===
                                                    String(selectedRuleId);

                                                const isExpanded =
                                                    String(
                                                        candidate.id
                                                    ) ===
                                                    String(expandedRuleId);

                                                return (
                                                    <div
                                                        key={candidate.id}
                                                        style={{
                                                            border: isSelected
                                                                ? `2px solid ${CRIMSON}`
                                                                : `1px solid ${BORDER}`,
                                                            borderRadius: "10px",
                                                            backgroundColor:
                                                                isSelected
                                                                    ? "#FFF9F8"
                                                                    : "#FFFFFF",
                                                        }}
                                                    >
                                                        <label
                                                            style={{
                                                                display: "flex",
                                                                gap: "11px",
                                                                alignItems:
                                                                    "flex-start",
                                                                padding: "13px",
                                                                cursor: "pointer",
                                                            }}
                                                        >
                                                            <input
                                                                type="radio"
                                                                name="procurementRule"
                                                                value={
                                                                    candidate.id
                                                                }
                                                                checked={
                                                                    isSelected
                                                                }
                                                                onChange={() =>
                                                                    setSelectedRuleId(
                                                                        String(
                                                                            candidate.id
                                                                        )
                                                                    )
                                                                }
                                                                style={{
                                                                    marginTop:
                                                                        "3px",
                                                                    accentColor:
                                                                        CRIMSON,
                                                                }}
                                                            />

                                                            <div
                                                                style={{
                                                                    flex: 1,
                                                                    minWidth: 0,
                                                                }}
                                                            >
                                                                <div
                                                                    style={{
                                                                        display:
                                                                            "flex",
                                                                        justifyContent:
                                                                            "space-between",
                                                                        alignItems:
                                                                            "flex-start",
                                                                        gap: "10px",
                                                                    }}
                                                                >
                                                                    <div>
                                                                        <div
                                                                            style={{
                                                                                fontSize:
                                                                                    "14px",
                                                                                fontWeight: 700,
                                                                                color: INK,
                                                                                fontFamily,
                                                                            }}
                                                                        >
                                                                            {formatMethod(
                                                                                candidate.procurement_method
                                                                            )}
                                                                        </div>

                                                                        <div
                                                                            style={{
                                                                                display:
                                                                                    "flex",
                                                                                gap: "6px",
                                                                                flexWrap:
                                                                                    "wrap",
                                                                                marginTop:
                                                                                    "7px",
                                                                            }}
                                                                        >
                                                                            {candidate.requires_bac ? (
                                                                                <span
                                                                                    style={{
                                                                                        padding:
                                                                                            "4px 7px",
                                                                                        borderRadius:
                                                                                            "6px",
                                                                                        backgroundColor:
                                                                                            "#FFF0E6",
                                                                                        color: "#B35A00",
                                                                                        fontSize:
                                                                                            "10.5px",
                                                                                        fontWeight: 700,
                                                                                        fontFamily,
                                                                                    }}
                                                                                >
                                                                                    BAC Required
                                                                                </span>
                                                                            ) : (
                                                                                <span
                                                                                    style={{
                                                                                        padding:
                                                                                            "4px 7px",
                                                                                        borderRadius:
                                                                                            "6px",
                                                                                        backgroundColor:
                                                                                            "#E3F6E8",
                                                                                        color: GREEN,
                                                                                        fontSize:
                                                                                            "10.5px",
                                                                                        fontWeight: 700,
                                                                                        fontFamily,
                                                                                    }}
                                                                                >
                                                                                    BAC Not Required
                                                                                </span>
                                                                            )}

                                                                            {candidate.minimum_amount !=
                                                                                null &&
                                                                                candidate.maximum_amount !=
                                                                                null && (
                                                                                    <span
                                                                                        style={{
                                                                                            padding:
                                                                                                "4px 7px",
                                                                                            borderRadius:
                                                                                                "6px",
                                                                                            backgroundColor:
                                                                                                SOFT,
                                                                                            color: MUTED,
                                                                                            fontSize:
                                                                                                "10.5px",
                                                                                            fontWeight: 600,
                                                                                            fontFamily,
                                                                                        }}
                                                                                    >
                                                                                        {formatCurrency(
                                                                                            candidate.minimum_amount
                                                                                        )}{" "}
                                                                                        –{" "}
                                                                                        {formatCurrency(
                                                                                            candidate.maximum_amount
                                                                                        )}
                                                                                    </span>
                                                                                )}
                                                                        </div>
                                                                    </div>

                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            setExpandedRuleId(
                                                                                isExpanded
                                                                                    ? null
                                                                                    : String(
                                                                                        candidate.id
                                                                                    )
                                                                            )
                                                                        }
                                                                        style={{
                                                                            border: "none",
                                                                            background:
                                                                                "none",
                                                                            color: CRIMSON,
                                                                            padding:
                                                                                "2px",
                                                                            cursor: "pointer",
                                                                            flexShrink: 0,
                                                                        }}
                                                                        title="View rule details"
                                                                    >
                                                                        {isExpanded ? (
                                                                            <ChevronUp
                                                                                size={
                                                                                    17
                                                                                }
                                                                            />
                                                                        ) : (
                                                                            <ChevronDown
                                                                                size={
                                                                                    17
                                                                                }
                                                                            />
                                                                        )}
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        </label>

                                                        {isExpanded && (
                                                            <div
                                                                style={{
                                                                    borderTop: `1px solid ${BORDER}`,
                                                                    padding: "12px 14px 14px 39px",
                                                                    backgroundColor:
                                                                        SOFT,
                                                                }}
                                                            >
                                                                {candidate.rule_type_display && (
                                                                    <div
                                                                        style={{
                                                                            marginBottom:
                                                                                "8px",
                                                                        }}
                                                                    >
                                                                        <span
                                                                            style={
                                                                                labelStyle
                                                                            }
                                                                        >
                                                                            Rule Type
                                                                        </span>
                                                                        <div
                                                                            style={
                                                                                valueStyle
                                                                            }
                                                                        >
                                                                            {
                                                                                candidate.rule_type_display
                                                                            }
                                                                        </div>
                                                                    </div>
                                                                )}

                                                                {candidate.rule_type &&
                                                                    !candidate.rule_type_display && (
                                                                        <div
                                                                            style={{
                                                                                marginBottom:
                                                                                    "8px",
                                                                            }}
                                                                        >
                                                                            <span
                                                                                style={
                                                                                    labelStyle
                                                                                }
                                                                            >
                                                                                Rule Type
                                                                            </span>
                                                                            <div
                                                                                style={
                                                                                    valueStyle
                                                                                }
                                                                            >
                                                                                {formatRuleType(
                                                                                    candidate.rule_type
                                                                                )}
                                                                            </div>
                                                                        </div>
                                                                    )}

                                                                {candidate.legal_reference && (
                                                                    <div
                                                                        style={{
                                                                            marginBottom:
                                                                                "8px",
                                                                        }}
                                                                    >
                                                                        <span
                                                                            style={
                                                                                labelStyle
                                                                            }
                                                                        >
                                                                            Legal Reference
                                                                        </span>
                                                                        <div
                                                                            style={
                                                                                valueStyle
                                                                            }
                                                                        >
                                                                            {
                                                                                candidate.legal_reference
                                                                            }
                                                                        </div>
                                                                    </div>
                                                                )}

                                                                {candidate.description && (
                                                                    <div
                                                                        style={{
                                                                            marginBottom:
                                                                                "8px",
                                                                        }}
                                                                    >
                                                                        <span
                                                                            style={
                                                                                labelStyle
                                                                            }
                                                                        >
                                                                            Description
                                                                        </span>
                                                                        <div
                                                                            style={{
                                                                                color: "#4B4B4B",
                                                                                fontSize:
                                                                                    "12.5px",
                                                                                lineHeight: 1.55,
                                                                                fontFamily,
                                                                            }}
                                                                        >
                                                                            {
                                                                                candidate.description
                                                                            }
                                                                        </div>
                                                                    </div>
                                                                )}

                                                                {candidate.applicability_conditions && (
                                                                    <div>
                                                                        <span
                                                                            style={
                                                                                labelStyle
                                                                            }
                                                                        >
                                                                            Applicability
                                                                        </span>
                                                                        <div
                                                                            style={{
                                                                                color: "#4B4B4B",
                                                                                fontSize:
                                                                                    "12.5px",
                                                                                lineHeight: 1.55,
                                                                                fontFamily,
                                                                            }}
                                                                        >
                                                                            {
                                                                                candidate.applicability_conditions
                                                                            }
                                                                        </div>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>

                                        <div
                                            style={{
                                                marginTop: "14px",
                                                paddingTop: "14px",
                                                borderTop: `1px solid ${BORDER}`,
                                                display: "flex",
                                                justifyContent:
                                                    "space-between",
                                                alignItems: "center",
                                                gap: "10px",
                                                flexWrap: "wrap",
                                            }}
                                        >
                                            <div
                                                style={{
                                                    color: MUTED,
                                                    fontSize: "12px",
                                                    fontFamily,
                                                }}
                                            >
                                                {selectedCandidate
                                                    ? `Selected: ${formatMethod(
                                                        selectedCandidate.procurement_method
                                                    )}`
                                                    : "Select one method to continue."}
                                            </div>

                                            <button
                                                type="button"
                                                onClick={handleRecommend}
                                                disabled={
                                                    !selectedRuleId ||
                                                    recommending
                                                }
                                                style={{
                                                    ...primaryButton,
                                                    opacity:
                                                        !selectedRuleId ||
                                                            recommending
                                                            ? 0.55
                                                            : 1,
                                                    cursor:
                                                        !selectedRuleId ||
                                                            recommending
                                                            ? "not-allowed"
                                                            : "pointer",
                                                }}
                                            >
                                                {recommending ? (
                                                    <>
                                                        <Loader2
                                                            size={14}
                                                            style={{
                                                                animation:
                                                                    "spin 1s linear infinite",
                                                            }}
                                                        />
                                                        Recommending...
                                                    </>
                                                ) : (
                                                    <>
                                                        <CheckCircle2 size={14} />
                                                        Recommend Method
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    </>
                                )}
                            </div>
                        )}

                    {/* WAITING FOR HEAD */}
                    {purchaseRequest?.status === "APPROVED" &&
                        activityStatus === "MODE_RECOMMENDED" && (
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
                                        gap: "8px",
                                        color: BLUE,
                                        fontWeight: 700,
                                        fontSize: "13px",
                                        fontFamily,
                                    }}
                                >
                                    <Clock3 size={15} />
                                    Waiting for Procurement Head approval
                                </div>

                                <div
                                    style={{
                                        marginTop: "5px",
                                        color: MUTED,
                                        fontSize: "12.5px",
                                        fontFamily,
                                    }}
                                >
                                    Recommended method:{" "}
                                    <strong>
                                        {formatMethod(
                                            activity?.procurement_method
                                        )}
                                    </strong>
                                </div>
                            </div>
                        )}

                    {/* WAITING FOR BAC */}
                    {activityStatus === "AWAITING_BAC" && (
                        <div
                            style={{
                                padding: "13px",
                                borderRadius: "9px",
                                backgroundColor: "#FFF9F0",
                                border: "1px solid #F0DFC0",
                            }}
                        >
                            <div
                                style={{
                                    fontWeight: 700,
                                    color: WARNING,
                                    fontSize: "13px",
                                    fontFamily,
                                }}
                            >
                                Procurement method approved.
                            </div>

                            <div
                                style={{
                                    marginTop: "5px",
                                    color: MUTED,
                                    fontSize: "12.5px",
                                    fontFamily,
                                }}
                            >
                                This request is waiting for the BAC to begin
                                processing.
                            </div>
                        </div>
                    )}

                    {/* BAC IN PROGRESS */}
                    {canCreateRFQ && (
                        <div
                            style={{
                                marginTop: "10px",
                                padding: "13px",
                                borderRadius: "9px",
                                backgroundColor: "#F7FBF8",
                                border: "1px solid #CFE4D5",
                            }}
                        >
                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "8px",
                                    color: GREEN,
                                    fontWeight: 700,
                                    fontSize: "13px",
                                    fontFamily,
                                }}
                            >
                                <CheckCircle2 size={15} />
                                BAC processing has started
                            </div>

                            <div
                                style={{
                                    marginTop: "5px",
                                    color: MUTED,
                                    fontSize: "12.5px",
                                    fontFamily,
                                }}
                            >
                                BAC processing has started. The Staff can now prepare the Request for
                                Quotation.
                            </div>

                            <button
                                type="button"
                                onClick={() =>
                                    navigate(`/staff/rfq/create/${id}`)
                                }
                                style={{
                                    ...primaryButton,
                                    width: "100%",
                                    marginTop: "11px",
                                }}
                            >
                                Create RFQ Draft
                            </button>
                        </div>
                    )}

                    {/* NEGOTIATED PROCUREMENT: record case and justification */}
                    {["IN_PROGRESS", "BAC_IN_PROGRESS"].includes(activityStatus) && normalizedMethod === "NEGOTIATED_PROCUREMENT" && (
                        <div style={{ padding: "14px", borderRadius: "10px", backgroundColor: "#F7FAFD", border: "1px solid #D8E4F0", marginBottom: 12 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#2867A8", fontWeight: 700, fontSize: 13, fontFamily }}>
                                <FileText size={16} /> Negotiated Procurement — Case & Justification
                            </div>
                            <p style={{ margin: "7px 0 12px", color: MUTED, fontSize: 12.5, lineHeight: 1.5, fontFamily }}>
                                Record the applicable case, written justification, and supporting document link before proceeding to supplier selection and offer recording.
                            </p>
                            {activity?.negotiated_procurement_justification ? (
                                <div style={{ padding: 12, borderRadius: 8, border: `1px solid ${BORDER}`, background: "#fff", marginBottom: 10 }}>
                                    <div style={{ fontSize: 12, color: MUTED, fontWeight: 700, marginBottom: 4 }}>Saved case</div>
                                    <div style={{ fontSize: 13, color: INK, fontWeight: 700 }}>{String(activity.negotiated_procurement_case || "").replaceAll("_", " ")}</div>
                                    <div style={{ fontSize: 12.5, color: INK, marginTop: 7, whiteSpace: "pre-wrap" }}>{activity.negotiated_procurement_justification}</div>
                                    {activity.negotiated_procurement_document_url && <a href={activity.negotiated_procurement_document_url} target="_blank" rel="noreferrer" style={{ display: "inline-block", marginTop: 8, color: CRIMSON, fontSize: 12.5 }}>Open supporting document{activity.negotiated_procurement_document_name ? `: ${activity.negotiated_procurement_document_name}` : ""}</a>}
                                    <button type="button" onClick={() => { setNegotiatedCase(activity.negotiated_procurement_case || ""); setNegotiatedJustification(activity.negotiated_procurement_justification || ""); setNegotiatedDocumentUrl(activity.negotiated_procurement_document_url || ""); setNegotiatedDocumentName(activity.negotiated_procurement_document_name || ""); setShowNegotiatedForm(true); }} style={{ ...secondaryButton, marginTop: 10 }}>Edit Justification</button>
                                </div>
                            ) : null}
                            {!showNegotiatedForm && !activity?.negotiated_procurement_justification ? (
                                <button type="button" onClick={() => setShowNegotiatedForm(true)} style={{ ...primaryButton, width: "100%" }}>Record Case & Justification</button>
                            ) : null}
                            {showNegotiatedForm && (
                                <form onSubmit={handleSaveNegotiatedJustification} style={{ display: "grid", gap: 11 }}>
                                    {negotiatedError && <div role="alert" style={{ padding: "9px 11px", borderRadius: 7, background: "#FCE6E6", color: "#C0392B", fontSize: 12.5 }}>{negotiatedError}</div>}
                                    <div>
                                        <label style={labelStyle}>Applicable Case *</label>
                                        <input required maxLength={100} value={negotiatedCase} onChange={(e) => setNegotiatedCase(e.target.value)} placeholder="Enter the applicable case under your approved rule" style={{ width: "100%", boxSizing: "border-box", padding: "10px 11px", border: `1px solid ${BORDER}`, borderRadius: 8, fontFamily, fontSize: 13 }} />
                                        <div style={{ marginTop: 4, color: MUTED, fontSize: 11.5 }}>Use the exact applicable case/ground from the procurement rule or approved legal guidance; the system does not determine legal applicability.</div>
                                    </div>
                                    <div>
                                        <label style={labelStyle}>Justification *</label>
                                        <textarea required minLength={10} rows={4} value={negotiatedJustification} onChange={(e) => setNegotiatedJustification(e.target.value)} placeholder="Explain why Negotiated Procurement applies to this request." style={{ width: "100%", boxSizing: "border-box", padding: "10px 11px", border: `1px solid ${BORDER}`, borderRadius: 8, fontFamily, fontSize: 13, resize: "vertical" }} />
                                    </div>
                                    <div>
                                        <label style={labelStyle}>Supporting Document Name</label>
                                        <input value={negotiatedDocumentName} onChange={(e) => setNegotiatedDocumentName(e.target.value)} placeholder="e.g., BAC Resolution / supporting memo" style={{ width: "100%", boxSizing: "border-box", padding: "10px 11px", border: `1px solid ${BORDER}`, borderRadius: 8, fontFamily, fontSize: 13 }} />
                                    </div>
                                    <div>
                                        <label style={labelStyle}>Supporting Document URL</label>
                                        <input type="url" value={negotiatedDocumentUrl} onChange={(e) => setNegotiatedDocumentUrl(e.target.value)} placeholder="Paste the Supabase Storage document URL" style={{ width: "100%", boxSizing: "border-box", padding: "10px 11px", border: `1px solid ${BORDER}`, borderRadius: 8, fontFamily, fontSize: 13 }} />
                                    </div>
                                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                                        <button type="submit" disabled={savingNegotiatedJustification} style={{ ...primaryButton, opacity: savingNegotiatedJustification ? 0.65 : 1 }}>{savingNegotiatedJustification ? "Saving..." : "Save Justification"}</button>
                                        <button type="button" onClick={() => { setShowNegotiatedForm(false); setNegotiatedError(""); }} style={secondaryButton}>Cancel</button>
                                    </div>
                                </form>
                            )}
                        </div>
                    )}

                    {["IN_PROGRESS", "BAC_IN_PROGRESS"].includes(activityStatus) && normalizedMethod === "NEGOTIATED_PROCUREMENT" && activity?.negotiated_procurement_justification && (
                        <div style={{ padding: 14, borderRadius: 10, backgroundColor: "#F7FAFD", border: "1px solid #D8E4F0", marginBottom: 12 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#2867A8", fontWeight: 700, fontSize: 13, fontFamily }}><Users size={16} /> Negotiated Procurement — Supplier & Offer</div>
                            <p style={{ margin: "7px 0 12px", color: MUTED, fontSize: 12.5, lineHeight: 1.5, fontFamily }}>Select the verified supplier, record the negotiated offer amount and selection basis, then submit the award recommendation for Procurement Head approval.</p>
                            {activity?.negotiated_procurement_offer_amount ? (
                                <div style={{ padding: 12, borderRadius: 8, border: `1px solid ${BORDER}`, background: "#fff" }}>
                                    <div style={{ fontSize: 12, color: MUTED, fontWeight: 700 }}>Recommended Supplier</div>
                                    <div style={{ fontSize: 13, color: INK, fontWeight: 700 }}>{activity.negotiated_procurement_supplier_name || "Supplier selected"}</div>
                                    <div style={{ fontSize: 12, color: MUTED, marginTop: 8 }}>Negotiated Offer</div>
                                    <div style={{ fontSize: 15, color: CRIMSON, fontWeight: 700 }}>{formatCurrency(activity.negotiated_procurement_offer_amount)}</div>
                                    <div style={{ fontSize: 12.5, color: INK, marginTop: 8, whiteSpace: "pre-wrap" }}>{activity.negotiated_procurement_supplier_basis}</div>
                                </div>
                            ) : !showNegotiatedOfferForm ? (
                                <button type="button" onClick={handleOpenNegotiatedOfferForm} style={{ ...primaryButton, width: "100%" }}>Select Supplier & Recommend Award</button>
                            ) : null}
                            {showNegotiatedOfferForm && (
                                <form onSubmit={handleSaveNegotiatedOffer} style={{ display: "grid", gap: 11 }}>
                                    {negotiatedOfferError && <div role="alert" style={{ padding: "9px 11px", borderRadius: 7, background: "#FCE6E6", color: "#C0392B", fontSize: 12.5 }}>{negotiatedOfferError}</div>}
                                    <div>
                                        <label style={labelStyle}>Verified Supplier *</label>
                                        {loadingNegotiatedSuppliers ? <div style={{ padding: 10, color: MUTED, fontSize: 13 }}>Loading verified suppliers...</div> : <select required value={negotiatedSupplierId} onChange={(e) => setNegotiatedSupplierId(e.target.value)} style={{ width: "100%", padding: "10px 11px", border: `1px solid ${BORDER}`, borderRadius: 8, fontFamily, fontSize: 13, background: "#fff" }}><option value="">Choose a verified supplier</option>{negotiatedSuppliers.map((supplier) => <option key={supplier.id} value={supplier.id}>{supplier.company_name}{supplier.contact_person ? ` — ${supplier.contact_person}` : ""}{supplier.email ? ` (${supplier.email})` : ""}</option>)}</select>}
                                    </div>
                                    <div><label style={labelStyle}>Negotiated Offer Amount (PHP) *</label><input type="number" required min="0.01" max={Number(purchaseRequest?.total_amount || 0)} step="0.01" value={negotiatedOfferAmount} onChange={(e) => setNegotiatedOfferAmount(e.target.value)} placeholder="Enter agreed amount" style={{ width: "100%", boxSizing: "border-box", padding: "10px 11px", border: `1px solid ${BORDER}`, borderRadius: 8, fontFamily, fontSize: 13 }} /></div>
                                    <div><label style={labelStyle}>Supplier Selection Basis *</label><textarea required minLength={10} rows={3} value={negotiatedSupplierBasis} onChange={(e) => setNegotiatedSupplierBasis(e.target.value)} placeholder="Document the basis for selecting this supplier and accepting the offer." style={{ width: "100%", boxSizing: "border-box", padding: "10px 11px", border: `1px solid ${BORDER}`, borderRadius: 8, fontFamily, fontSize: 13, resize: "vertical" }} /></div>
                                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}><button type="submit" disabled={savingNegotiatedOffer || loadingNegotiatedSuppliers || negotiatedSuppliers.length === 0} style={{ ...primaryButton, opacity: savingNegotiatedOffer || loadingNegotiatedSuppliers || negotiatedSuppliers.length === 0 ? 0.65 : 1 }}>{savingNegotiatedOffer ? "Submitting..." : "Submit Award Recommendation"}</button><button type="button" onClick={() => { setShowNegotiatedOfferForm(false); setNegotiatedOfferError(""); }} style={secondaryButton}>Cancel</button></div>
                                </form>
                            )}
                        </div>
                    )}

                    {/* UNSOLICITED OFFER WITH BID MATCHING */}
                    {["IN_PROGRESS", "BAC_IN_PROGRESS", "AWARD_RECOMMENDED", "AWARDED"].includes(activityStatus) && ["UNSOLICITED_OFFER_WITH_BID_MATCHING", "UNSOLICITED_OFFER_BID_MATCHING"].includes(normalizedMethod) && (
                        <div style={{ padding: 14, borderRadius: 10, backgroundColor: "#F7FAFD", border: "1px solid #D8E4F0", marginBottom: 12 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#2867A8", fontWeight: 700, fontSize: 13, fontFamily }}><FileText size={16} /> Unsolicited Offer with Bid Matching</div>
                            <p style={{ margin: "7px 0 12px", color: MUTED, fontSize: 12.5, lineHeight: 1.5, fontFamily }}>Record the original offer, competing offers, and the original offeror's matching decision separately. Confirm all applicable method-specific requirements before submitting the award recommendation.</p>
                            {unsolicitedError && <div role="alert" style={{ padding: 9, marginBottom: 10, borderRadius: 7, background: "#FCE6E6", color: "#C0392B", fontSize: 12.5 }}>{unsolicitedError}</div>}
                            {activity?.unsolicited_original_supplier_id ? <div style={{ display: "grid", gap: 6, marginBottom: 12, fontSize: 13 }}><div><strong>Original offeror:</strong> {activity.unsolicited_original_supplier_name}</div><div><strong>Original amount:</strong> {formatCurrency(activity.unsolicited_original_offer_amount)}</div><div>{activity.unsolicited_original_offer_description}</div><div>{activity.unsolicited_justification}</div>{activity.unsolicited_document_url && <a href={activity.unsolicited_document_url} target="_blank" rel="noreferrer" style={{ color: CRIMSON }}>Open original offer document{activity.unsolicited_document_name ? `: ${activity.unsolicited_document_name}` : ""}</a>}</div> : <form onSubmit={handleSaveUnsolicitedOriginal} style={{ display: "grid", gap: 9, marginBottom: 14 }}><strong style={{ fontSize: 13 }}>1. Original unsolicited offer</strong><select required value={unsolicitedOriginalSupplierId} onChange={e => setUnsolicitedOriginalSupplierId(e.target.value)} style={{ width: "100%", padding: 10, border: `1px solid ${BORDER}`, borderRadius: 8, background: "white", fontFamily }}><option value="">Choose verified original offeror</option>{directAcquisitionSuppliers.map(x => <option key={x.id} value={x.id}>{x.company_name}</option>)}</select><input required type="number" min="0.01" max={Number(purchaseRequest?.total_amount || 0)} step="0.01" value={unsolicitedOriginalAmount} onChange={e => setUnsolicitedOriginalAmount(e.target.value)} placeholder="Original offer amount (PHP)" style={{ padding: 10, border: `1px solid ${BORDER}`, borderRadius: 8, fontFamily }} /><textarea required value={unsolicitedDescription} onChange={e => setUnsolicitedDescription(e.target.value)} placeholder="Describe the unsolicited offer" rows={2} style={{ padding: 10, border: `1px solid ${BORDER}`, borderRadius: 8, fontFamily }} /><textarea required minLength={10} value={unsolicitedJustification} onChange={e => setUnsolicitedJustification(e.target.value)} placeholder="Justification and applicable basis" rows={2} style={{ padding: 10, border: `1px solid ${BORDER}`, borderRadius: 8, fontFamily }} /><input type="url" value={unsolicitedDocumentUrl} onChange={e => setUnsolicitedDocumentUrl(e.target.value)} placeholder="Supporting document URL (optional)" style={{ padding: 10, border: `1px solid ${BORDER}`, borderRadius: 8, fontFamily }} /><input value={unsolicitedDocumentName} onChange={e => setUnsolicitedDocumentName(e.target.value)} placeholder="Document name (optional)" style={{ padding: 10, border: `1px solid ${BORDER}`, borderRadius: 8, fontFamily }} /><button type="submit" disabled={unsolicitedSaving || loadingDirectAcquisitionSuppliers} style={primaryButton}>{unsolicitedSaving ? "Saving…" : "Save Original Offer"}</button></form>}
                            {activity?.unsolicited_original_supplier_id && activity?.status !== "AWARD_RECOMMENDED" && activity?.status !== "AWARDED" && <><form onSubmit={handleSaveUnsolicitedCompeting} style={{ display: "grid", gap: 9, borderTop: `1px solid ${BORDER}`, paddingTop: 12, marginTop: 10, marginBottom: 14 }}><strong style={{ fontSize: 13 }}>2. Add competing offer</strong><select required value={unsolicitedCompetingSupplierId} onChange={e => setUnsolicitedCompetingSupplierId(e.target.value)} style={{ width: "100%", padding: 10, border: `1px solid ${BORDER}`, borderRadius: 8, background: "white", fontFamily }}><option value="">Choose verified competing supplier</option>{directAcquisitionSuppliers.filter(x => x.id !== activity.unsolicited_original_supplier_id).map(x => <option key={x.id} value={x.id}>{x.company_name}</option>)}</select><input required type="number" min="0.01" max={Number(purchaseRequest?.total_amount || 0)} step="0.01" value={unsolicitedCompetingAmount} onChange={e => setUnsolicitedCompetingAmount(e.target.value)} placeholder="Competing offer amount (PHP)" style={{ padding: 10, border: `1px solid ${BORDER}`, borderRadius: 8, fontFamily }} /><textarea required minLength={10} value={unsolicitedCompetingBasis} onChange={e => setUnsolicitedCompetingBasis(e.target.value)} placeholder="Offer basis / comparison notes" rows={2} style={{ padding: 10, border: `1px solid ${BORDER}`, borderRadius: 8, fontFamily }} /><input type="url" value={unsolicitedCompetingDocumentUrl} onChange={e => setUnsolicitedCompetingDocumentUrl(e.target.value)} placeholder="Competing offer document URL (optional)" style={{ padding: 10, border: `1px solid ${BORDER}`, borderRadius: 8, fontFamily }} /><button type="submit" disabled={unsolicitedSaving} style={secondaryButton}>{unsolicitedSaving ? "Saving…" : "Add Competing Offer"}</button></form><div style={{ display: "grid", gap: 8, marginBottom: 14 }}><strong style={{ fontSize: 13 }}>Recorded competing offers</strong>{(activity?.unsolicited_competing_offers || []).length ? activity.unsolicited_competing_offers.map(o => <div key={o.id} style={{ padding: 9, background: "white", border: `1px solid ${BORDER}`, borderRadius: 8, fontSize: 12.5 }}><strong>{o.supplier_name}</strong> — {formatCurrency(o.offer_amount)}<div>{o.offer_basis}</div>{o.document_url && <a href={o.document_url} target="_blank" rel="noreferrer" style={{ color: CRIMSON }}>Supporting document</a>}</div>) : <div style={{ color: MUTED, fontSize: 12.5 }}>No competing offers recorded yet.</div>}</div>{(activity?.unsolicited_competing_offers || []).length > 0 && <form onSubmit={handleSaveUnsolicitedMatching} style={{ display: "grid", gap: 9, borderTop: `1px solid ${BORDER}`, paddingTop: 12 }}><strong style={{ fontSize: 13 }}>3. Record matching outcome and recommend award</strong><select value={unsolicitedDecision} onChange={e => setUnsolicitedDecision(e.target.value)} style={{ padding: 10, border: `1px solid ${BORDER}`, borderRadius: 8, background: "white", fontFamily }}><option value="MATCHED">Original offeror matched</option><option value="DECLINED">Original offeror declined / did not match</option></select>{unsolicitedDecision === "MATCHED" ? <input required type="number" min="0.01" step="0.01" value={unsolicitedMatchingAmount} onChange={e => setUnsolicitedMatchingAmount(e.target.value)} placeholder="Original offeror's matching amount (PHP)" style={{ padding: 10, border: `1px solid ${BORDER}`, borderRadius: 8, fontFamily }} /> : <select required value={unsolicitedSelectedCompetingId} onChange={e => setUnsolicitedSelectedCompetingId(e.target.value)} style={{ padding: 10, border: `1px solid ${BORDER}`, borderRadius: 8, background: "white", fontFamily }}><option value="">Select competing offer for award consideration</option>{activity.unsolicited_competing_offers.map(o => <option key={o.id} value={o.id}>{o.supplier_name} — {formatCurrency(o.offer_amount)}</option>)}</select>}<textarea required minLength={10} value={unsolicitedMatchingNotes} onChange={e => setUnsolicitedMatchingNotes(e.target.value)} placeholder="Record notice, response, and matching outcome" rows={2} style={{ padding: 10, border: `1px solid ${BORDER}`, borderRadius: 8, fontFamily }} /><textarea required minLength={10} value={unsolicitedAwardBasis} onChange={e => setUnsolicitedAwardBasis(e.target.value)} placeholder="Award recommendation basis" rows={2} style={{ padding: 10, border: `1px solid ${BORDER}`, borderRadius: 8, fontFamily }} /><button type="submit" disabled={unsolicitedSaving} style={primaryButton}>{unsolicitedSaving ? "Submitting…" : "Submit Matching Outcome & Award Recommendation"}</button></form>}</>}
                            {(activity?.status === "AWARD_RECOMMENDED" || activity?.status === "AWARDED") && <div style={{ marginTop: 10, padding: 10, borderRadius: 8, background: "#E3F6E8", color: GREEN, fontSize: 13 }}>Matching outcome: {activity.unsolicited_matching_decision}. Recommended supplier: {activity.unsolicited_award_supplier_name} — {formatCurrency(activity.unsolicited_award_amount)}. {activity.status === "AWARDED" ? "Award approved." : "Waiting for Procurement Head approval."}</div>}
                        </div>
                    )}

                    {/* REPEAT ORDER — previous PO reference and recommendation */}
                    {["IN_PROGRESS", "BAC_IN_PROGRESS", "AWARD_RECOMMENDED", "AWARDED"].includes(activityStatus) && normalizedMethod === "REPEAT_ORDER" && (
                        <div style={{ padding: 14, borderRadius: 10, backgroundColor: "#F7FAFD", border: "1px solid #D8E4F0", marginBottom: 12 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#2867A8", fontWeight: 700, fontSize: 13, fontFamily }}><FileText size={16} /> Repeat Order — Reference & Recommendation</div>
                            <p style={{ margin: "7px 0 12px", color: MUTED, fontSize: 12.5, lineHeight: 1.5, fontFamily }}>Record the prior PO/contract, justification, supporting evidence, supplier and proposed amount for Procurement Head review. The prior reference and applicable Repeat Order conditions must be checked before approval.</p>
                            {activity?.repeat_order_previous_po_number ? (
                                <div style={{ display: "grid", gap: 8, color: INK, fontSize: 13 }}>
                                    <div><strong>Previous PO/Contract:</strong> {activity.repeat_order_previous_po_number}</div>
                                    <div><strong>Supplier:</strong> {activity.repeat_order_supplier_name || "-"}</div>
                                    <div><strong>Proposed amount:</strong> {formatCurrency(activity.repeat_order_amount)}</div>
                                    <div style={{ whiteSpace: "pre-wrap" }}><strong>Justification:</strong> {activity.repeat_order_justification}</div>
                                    {activity.repeat_order_document_url && <a href={activity.repeat_order_document_url} target="_blank" rel="noreferrer" style={{ color: CRIMSON }}>Open supporting document{activity.repeat_order_document_name ? `: ${activity.repeat_order_document_name}` : ""}</a>}
                                    <div style={{ color: GREEN, fontWeight: 700 }}>{activity?.status === "AWARDED" ? "Repeat Order approved by Procurement Head." : "Submitted for Procurement Head review."}</div>
                                </div>
                            ) : !showRepeatOrderForm ? (
                                <button type="button" onClick={async () => { setShowRepeatOrderForm(true); setRepeatOrderError(""); if (!directAcquisitionSuppliers.length) { try { setLoadingDirectAcquisitionSuppliers(true); const r = await getDirectAcquisitionSuppliers(); const d = r.data?.data ?? r.data; setDirectAcquisitionSuppliers(Array.isArray(d) ? d : []); } catch (e) { setRepeatOrderError(e.response?.data?.message || "Unable to load verified suppliers."); } finally { setLoadingDirectAcquisitionSuppliers(false); } } }} style={{ ...primaryButton, width: "100%" }}>Record Repeat Order Details</button>
                            ) : null}
                            {showRepeatOrderForm && (
                                <form onSubmit={handleSaveRepeatOrder} style={{ display: "grid", gap: 10, marginTop: 10 }}>
                                    {repeatOrderError && <div role="alert" style={{ padding: 9, borderRadius: 7, background: "#FCE6E6", color: "#C0392B", fontSize: 12.5 }}>{repeatOrderError}</div>}
                                    <div><label style={labelStyle}>Previous PO / Contract Reference *</label><input required value={repeatOrderPreviousPO} onChange={e => setRepeatOrderPreviousPO(e.target.value)} placeholder="Enter previous PO or contract number" style={{ width: "100%", boxSizing: "border-box", padding: 10, border: `1px solid ${BORDER}`, borderRadius: 8, fontFamily }} /></div>
                                    <div><label style={labelStyle}>Justification *</label><textarea required minLength={10} rows={3} value={repeatOrderJustification} onChange={e => setRepeatOrderJustification(e.target.value)} placeholder="Explain the basis for using Repeat Order and reference the applicable requirements." style={{ width: "100%", boxSizing: "border-box", padding: 10, border: `1px solid ${BORDER}`, borderRadius: 8, fontFamily }} /></div>
                                    <div><label style={labelStyle}>Supporting Document URL</label><input type="url" value={repeatOrderDocumentUrl} onChange={e => setRepeatOrderDocumentUrl(e.target.value)} placeholder="https://..." style={{ width: "100%", boxSizing: "border-box", padding: 10, border: `1px solid ${BORDER}`, borderRadius: 8, fontFamily }} /></div>
                                    <div><label style={labelStyle}>Document Name</label><input value={repeatOrderDocumentName} onChange={e => setRepeatOrderDocumentName(e.target.value)} placeholder="Optional filename / description" style={{ width: "100%", boxSizing: "border-box", padding: 10, border: `1px solid ${BORDER}`, borderRadius: 8, fontFamily }} /></div>
                                    <div><label style={labelStyle}>Verified Supplier *</label><select required value={repeatOrderSupplierId} onChange={e => setRepeatOrderSupplierId(e.target.value)} style={{ width: "100%", padding: 10, border: `1px solid ${BORDER}`, borderRadius: 8, background: "white", fontFamily }}><option value="">Choose verified supplier</option>{directAcquisitionSuppliers.map(x => <option key={x.id} value={x.id}>{x.company_name}</option>)}</select>{loadingDirectAcquisitionSuppliers && <small>Loading suppliers…</small>}</div>
                                    <div><label style={labelStyle}>Proposed Amount (PHP) *</label><input type="number" required min="0.01" max={Number(purchaseRequest?.total_amount || 0)} step="0.01" value={repeatOrderAmount} onChange={e => setRepeatOrderAmount(e.target.value)} style={{ width: "100%", boxSizing: "border-box", padding: 10, border: `1px solid ${BORDER}`, borderRadius: 8, fontFamily }} /></div>
                                    <div><label style={labelStyle}>Supplier / Price Basis *</label><textarea required minLength={10} rows={3} value={repeatOrderBasis} onChange={e => setRepeatOrderBasis(e.target.value)} placeholder="Document how the supplier and proposed price satisfy the applicable Repeat Order conditions." style={{ width: "100%", boxSizing: "border-box", padding: 10, border: `1px solid ${BORDER}`, borderRadius: 8, fontFamily }} /></div>
                                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}><button type="submit" disabled={savingRepeatOrder || loadingDirectAcquisitionSuppliers} style={primaryButton}>{savingRepeatOrder ? "Submitting…" : "Submit for Head Review"}</button><button type="button" onClick={() => setShowRepeatOrderForm(false)} style={secondaryButton}>Cancel</button></div>
                                </form>
                            )}
                        </div>
                    )}

                    {/* DIRECT PROCUREMENT STI: select supplier and generate draft PO */}
                    {activityStatus === "IN_PROGRESS" && normalizedMethod === "DIRECT_PROCUREMENT_STI" && (
                        <div style={{ padding: "14px", borderRadius: "10px", backgroundColor: "#F7FAFD", border: "1px solid #D8E4F0" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "#2867A8", fontWeight: 700, fontSize: "13px", fontFamily }}>
                                <Users size={16} /> Direct Procurement for STI — Supplier and Offer
                            </div>
                            <p style={{ margin: "7px 0 12px", color: MUTED, fontSize: "12.5px", lineHeight: 1.5, fontFamily }}>
                                Record the selected verified supplier, agreed offer amount, and documented selection basis, then generate the draft Purchase Order. The agreed amount must not exceed the PR amount ({formatCurrency(purchaseRequest?.total_amount)}).
                            </p>
                            {actionMessage && <div role="status" style={{ marginBottom: 10, padding: "9px 11px", borderRadius: 7, background: "#E3F6E8", color: GREEN, fontSize: 12.5 }}>{actionMessage}</div>}
                            {!showDirectAcquisitionForm ? (
                                <button type="button" onClick={handleOpenDirectProcurementSTIForm} style={{ ...primaryButton, width: "100%" }}>Select Supplier & Generate PO</button>
                            ) : (
                                <form onSubmit={handleGenerateDirectProcurementSTIPO} style={{ display: "grid", gap: 12 }}>
                                    {directAcquisitionError && <div role="alert" style={{ padding: "9px 11px", borderRadius: 7, background: "#FCE6E6", color: "#C0392B", fontSize: 12.5 }}>{directAcquisitionError}</div>}
                                    <div>
                                        <label style={labelStyle}>Verified Supplier *</label>
                                        {loadingDirectAcquisitionSuppliers ? (
                                            <div style={{ padding: 10, color: MUTED, fontSize: 13 }}><Loader2 size={14} style={{ verticalAlign: "middle", marginRight: 6 }} />Loading verified suppliers...</div>
                                        ) : (
                                            <select required value={selectedDirectSupplierId} onChange={(e) => setSelectedDirectSupplierId(e.target.value)} style={{ width: "100%", padding: "10px 11px", border: `1px solid ${BORDER}`, borderRadius: 8, fontFamily, fontSize: 13, background: "#fff" }}>
                                                <option value="">Choose a verified supplier</option>
                                                {directAcquisitionSuppliers.map((supplier) => <option key={supplier.id} value={supplier.id}>{supplier.company_name}{supplier.contact_person ? ` — ${supplier.contact_person}` : ""}{supplier.email ? ` (${supplier.email})` : ""}</option>)}
                                            </select>
                                        )}
                                        {!loadingDirectAcquisitionSuppliers && directAcquisitionSuppliers.length === 0 && <div style={{ marginTop: 5, color: MUTED, fontSize: 12 }}>No verified suppliers were returned. Confirm the supplier endpoint and tenant's verified supplier records.</div>}
                                    </div>
                                    <div>
                                        <label style={labelStyle}>Agreed Amount (PHP) *</label>
                                        <input type="number" required min="0.01" max={Number(purchaseRequest?.total_amount || 0)} step="0.01" value={agreedAmount} onChange={(e) => setAgreedAmount(e.target.value)} placeholder="Enter agreed amount" style={{ width: "100%", boxSizing: "border-box", padding: "10px 11px", border: `1px solid ${BORDER}`, borderRadius: 8, fontFamily, fontSize: 13 }} />
                                    </div>
                                    <div>
                                        <label style={labelStyle}>Supplier Selection Basis *</label>
                                        <textarea required rows={3} value={supplierSelectionBasis} onChange={(e) => setSupplierSelectionBasis(e.target.value)} placeholder="Explain why this supplier was selected" style={{ width: "100%", boxSizing: "border-box", padding: "10px 11px", border: `1px solid ${BORDER}`, borderRadius: 8, fontFamily, fontSize: 13, resize: "vertical" }} />
                                    </div>
                                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                                        <button type="submit" disabled={generatingDirectPO || loadingDirectAcquisitionSuppliers || directAcquisitionSuppliers.length === 0} style={{ ...primaryButton, opacity: generatingDirectPO || loadingDirectAcquisitionSuppliers || directAcquisitionSuppliers.length === 0 ? 0.65 : 1 }}>
                                            {generatingDirectPO ? <><Loader2 size={14} /> Generating...</> : "Generate Draft PO"}
                                        </button>
                                        <button type="button" onClick={() => { setShowDirectAcquisitionForm(false); setDirectAcquisitionError(""); }} style={secondaryButton}>Cancel</button>
                                    </div>
                                </form>
                            )}
                        </div>
                    )}

                    {/* OTHER IN-PROGRESS STATUS */}
                    {activityStatus === "IN_PROGRESS" && !canCreateRFQ && normalizedMethod !== "DIRECT_PROCUREMENT_STI" && (
                        <div style={{ padding: "13px", borderRadius: "9px", backgroundColor: "#F7FAFD", border: "1px solid #D8E4F0", color: "#2867A8", fontSize: "12.5px", fontFamily }}>
                            Procurement processing is in progress for this Purchase Request.
                        </div>
                    )}
                </div>
            </div>

            {/* ===================================== */}
            {/* Activity Timeline */}
            {/* ===================================== */}

            <div style={{ ...cardStyle, marginBottom: "20px" }}>

                <div style={cardHeaderStyle}>
                    <h5 style={cardTitleStyle}>Activity Timeline</h5>
                </div>

                <div style={{ padding: "20px" }}>
                    <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>

                        {timeline.map((step, index) => {
                            const isLast = index === timeline.length - 1;

                            return (
                                <li key={step.title} style={{ display: "flex", gap: "16px" }}>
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
                                                backgroundColor: step.done ? CRIMSON : "#FFFFFF",
                                                border: step.done ? "none" : "2px solid #D9D9D9",
                                                flexShrink: 0,
                                                marginTop: "6px",
                                                boxSizing: "border-box",
                                            }}
                                        />

                                        {!isLast && (
                                            <span
                                                style={{
                                                    flex: 1,
                                                    width: "2px",
                                                    backgroundColor: "#E8DADA",
                                                    marginTop: "4px",
                                                    marginBottom: "4px",
                                                }}
                                            />
                                        )}
                                    </div>

                                    <div style={{ paddingBottom: isLast ? 0 : "24px" }}>
                                        <div style={{ fontWeight: 700, color: "#000000", fontSize: "1rem" }}>
                                            {step.title}
                                        </div>

                                        {step.by && (
                                            <div style={{ color: "#6B6B6B", fontSize: "0.88rem", marginTop: "2px" }}>
                                                {step.by}
                                            </div>
                                        )}

                                        <div style={{ color: MUTED, fontSize: "0.88rem", marginTop: "2px" }}>
                                            {step.when}
                                        </div>
                                    </div>
                                </li>
                            );
                        })}

                    </ul>
                </div>

            </div>

            <ReviewPRModal
                show={showReviewModal}
                handleClose={() => setShowReviewModal(false)}
                purchaseRequestId={purchaseRequest?.id}
            />

            <style>{`
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }

                @media (max-width: 900px) {
                    .protrack-pr-grid {
                        grid-template-columns: 1fr !important;
                    }
                }
            `}</style>
        </ProcurementStaffLayout>
    );
};

export default PRReview;
