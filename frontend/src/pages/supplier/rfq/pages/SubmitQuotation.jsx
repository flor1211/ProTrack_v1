import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    AlertCircle,
    ArrowLeft,
    ArrowRight,
    Check,
    CheckCircle2,
    FileText,
    Info,
    Send,
    Upload,
} from "lucide-react";
import {
    getRFQDetails,
    submitQuotation,
} from "../../../../services/supplierRFQService";
import { uploadFile } from "../../../../services/uploadService";
import SupplierLayout from "../../../../layouts/SupplierLayout";

const PRIMARY = "var(--brand-primary)";
const PRIMARY_SOFT = "var(--brand-primary-soft)";
const INK = "#1F2329";
const MUTED = "#6B6B6B";
const LIGHT_TEXT = "#8A8A8A";
const BORDER = "#D9DDE2";
const BORDER_LIGHT = "#ECEFF2";
const SURFACE = "#FFFFFF";
const SURFACE_SOFT = "#FAFAFB";
const SUCCESS = "#1E8E4C";
const SUCCESS_SOFT = "#E8F7EE";
const WARNING = "#A86A00";
const WARNING_SOFT = "#FFF6DF";
const DANGER = "#C0392B";
const DANGER_SOFT = "#FCE8E8";

const FONT_STACK =
    '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const cardStyle = {
    backgroundColor: SURFACE,
    border: `1px solid ${BORDER_LIGHT}`,
    borderRadius: "16px",
    boxShadow: "0 3px 14px rgba(0, 0, 0, 0.05)",
};

const fieldLabelStyle = {
    display: "block",
    fontSize: "12.5px",
    fontWeight: 700,
    color: INK,
    marginBottom: "7px",
};

const inputStyle = {
    width: "100%",
    border: `1px solid ${BORDER}`,
    borderRadius: "10px",
    padding: "11px 13px",
    fontSize: "14px",
    color: INK,
    fontFamily: FONT_STACK,
    backgroundColor: "#FFFFFF",
    outline: "none",
    boxSizing: "border-box",
};

const buttonStyle = (variant = "primary", disabled = false) => {
    const base = {
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "8px",
        minHeight: "42px",
        padding: "10px 16px",
        borderRadius: "10px",
        fontSize: "13px",
        fontWeight: 700,
        fontFamily: FONT_STACK,
        cursor: disabled ? "not-allowed" : "pointer",
        transition: "all .15s ease",
        opacity: disabled ? 0.58 : 1,
    };

    if (variant === "outline") {
        return {
            ...base,
            backgroundColor: SURFACE,
            color: PRIMARY,
            border: `1px solid ${PRIMARY}`,
        };
    }

    if (variant === "soft") {
        return {
            ...base,
            backgroundColor: PRIMARY_SOFT,
            color: PRIMARY,
            border: "1px solid var(--brand-primary-border)",
        };
    }

    return {
        ...base,
        backgroundColor: PRIMARY,
        color: "var(--brand-primary-foreground)",
        border: `1px solid ${PRIMARY}`,
    };
};

const formatCurrency = (value) =>
    Number(value || 0).toLocaleString("en-PH", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });

const formatDate = (value) => {
    if (!value) return "-";
    return new Date(value).toLocaleString("en-PH", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
};

const getDaysLeft = (closingDate) => {
    if (!closingDate) return 0;
    const diff = new Date(closingDate).getTime() - Date.now();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
};

export default function SubmitQuotation() {
    const navigate = useNavigate();
    const { rfqId } = useParams();

    const [loading, setLoading] = useState(true);
    const [rfq, setRFQ] = useState(null);
    const [step, setStep] = useState(1);
    const [items, setItems] = useState([]);

    const [remarks, setRemarks] = useState("");
    const [quotationFile, setQuotationFile] = useState(null);
    const [agree, setAgree] = useState(false);

    const [pageError, setPageError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        loadRFQ();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [rfqId]);

    const loadRFQ = async () => {
        setLoading(true);
        setPageError("");

        try {
            const response = await getRFQDetails(rfqId);
            const data = response?.data?.data;

            if (!data) {
                throw new Error("RFQ details were not returned by the server.");
            }

            setRFQ(data);
            setItems(
                (data.items || []).map((item) => ({
                    ...item,
                    offered_item_name: item.requested_item || item.item_name || "",
                    offered_specifications: item.requested_specification || item.specification || "",
                    unit_price: "",
                    line_total: 0,
                }))
            );
        } catch (error) {
            console.error(error);
            setPageError(
                error?.response?.data?.message ||
                error?.message ||
                "Unable to load the RFQ."
            );
        } finally {
            setLoading(false);
        }
    };

    const normalizedProcurementMethod = String(
        rfq?.procurement_method || rfq?.procurement_activity?.procurement_method || ""
    )
        .trim()
        .toUpperCase()
        .replaceAll("-", "_")
        .replaceAll(" ", "_");

    const isDirectContracting =
        normalizedProcurementMethod === "DIRECT_CONTRACTING";

    const isSVP =
        normalizedProcurementMethod === "SMALL_VALUE_PROCUREMENT";
    const isLimitedSourceBidding =
        normalizedProcurementMethod === "COMPETITIVE_DIALOGUE";

    const procurementMethodLabel = isDirectContracting
        ? "Direct Contracting"
        : isSVP
            ? "Small Value Procurement"
            : isLimitedSourceBidding
                ? "Competitive Dialogue"
                : String(rfq?.procurement_method || "Procurement Method")
                    .replaceAll("_", " ");

    const daysLeft = useMemo(
        () => getDaysLeft(rfq?.closing_date),
        [rfq?.closing_date]
    );

    const submissionUnavailable =
        !rfq ||
        rfq.status !== "PUBLISHED" ||
        rfq.can_submit === false ||
        rfq.has_submitted === true ||
        daysLeft < 0;

    // The current supplier API distinguishes consolidated lines by omitting
    // estimated_unit_cost and expects rfq_item_id for those lines. Legacy
    // lines include estimated_unit_cost and continue to use pr_item_id.
    const isConsolidatedRFQ = Boolean(rfq?.items?.length) &&
        rfq.items.every((item) => !Object.prototype.hasOwnProperty.call(item, "estimated_unit_cost"));

    const allPricesValid =
        items.length > 0 && items.every((item) => Number(item.unit_price) > 0);

    const allProductDetailsValid =
        items.length > 0 &&
        items.every(
            (item) =>
                item.offered_item_name?.trim() &&
                item.offered_specifications?.trim()
        );

    const pricingComplete = allProductDetailsValid && allPricesValid;
    const documentComplete = quotationFile != null;

    const grandTotal = useMemo(
        () =>
            items.reduce(
                (sum, item) => sum + Number(item.line_total || 0),
                0
            ),
        [items]
    );

    const updateItem = (index, field, value) => {
        setItems((current) =>
            current.map((item, itemIndex) => {
                if (itemIndex !== index) return item;

                const next = { ...item, [field]: value };

                if (field === "unit_price") {
                    const numericPrice = Number(value || 0);
                    next.line_total =
                        numericPrice * Number(next.quantity || 0);
                }

                return next;
            })
        );
        setPageError("");
    };

    const handleUnitPriceChange = (index, value) => {
        if (value !== "" && Number(value) < 0) return;
        updateItem(index, "unit_price", value);
    };

    const handleFileChange = (event) => {
        setPageError("");
        const file = event.target.files?.[0];

        if (!file) {
            setQuotationFile(null);
            return;
        }

        const isPdf =
            file.type === "application/pdf" ||
            file.name.toLowerCase().endsWith(".pdf");

        if (!isPdf) {
            setQuotationFile(null);
            event.target.value = "";
            setPageError("Please upload the signed quotation as a PDF file.");
            return;
        }

        if (file.size > MAX_FILE_SIZE) {
            setQuotationFile(null);
            event.target.value = "";
            setPageError("The quotation file must not exceed 10 MB.");
            return;
        }

        setQuotationFile(file);
    };

    const goToStep = (nextStep) => {
        setPageError("");

        if (nextStep === 2 && !pricingComplete) {
            setPageError(
                "Please complete the quoted product name, product specifications, and unit price for every item."
            );
            setStep(1);
            return;
        }

        if (nextStep === 3 && !documentComplete) {
            setPageError("Please upload your signed quotation PDF before continuing.");
            setStep(2);
            return;
        }

        setStep(nextStep);
    };

    const handleSubmitQuotation = async () => {
        setPageError("");

        if (submissionUnavailable) {
            setPageError(
                "This RFQ is no longer accepting quotations. Please return to the RFQ details page."
            );
            return;
        }

        if (!pricingComplete) {
            setPageError(
                "Please complete the quoted product name, product specifications, and unit price for every item."
            );
            setStep(1);
            return;
        }

        if (!quotationFile) {
            setPageError("Please upload your signed quotation PDF.");
            setStep(2);
            return;
        }

        if (!agree) {
            setPageError(
                "Please confirm the certification before submitting your quotation."
            );
            setStep(3);
            return;
        }

        try {
            setSubmitting(true);

            const fileUrl = await uploadFile(
                quotationFile,
                "quotation_documents"
            );

            const payload = {
                remarks,
                file_url: fileUrl,
                items: items.map((item) => ({
                    ...(isConsolidatedRFQ
                        ? { rfq_item_id: item.id }
                        : { pr_item_id: item.id }),
                    item_name: item.offered_item_name.trim(),
                    specifications: item.offered_specifications.trim(),
                    unit_price: Number(item.unit_price),
                })),
            };

            const response = await submitQuotation(rfq.id, payload);
            const data = response?.data?.data;

            if (!data?.quotation_id) {
                throw new Error(
                    response?.data?.message ||
                    "Quotation submission succeeded but no quotation ID was returned."
                );
            }

            navigate(`/supplier/quotations/${data.quotation_id}`);
        } catch (error) {
            console.error(error);
            setPageError(
                error?.response?.data?.message ||
                error?.message ||
                "Submission failed. Please try again."
            );
        } finally {
            setSubmitting(false);
        }
    };

    const Header = () => (
        <div className="sq-page-header">
            <button
                type="button"
                onClick={() => navigate(-1)}
                className="sq-back-button"
                aria-label="Back"
            >
                <ArrowLeft size={17} />
            </button>

            <div style={{ minWidth: 0 }}>
                <div className="sq-eyebrow">SUPPLIER PORTAL</div>
                <h1 className="sq-page-title">Submit Quotation</h1>
                <p className="sq-page-subtitle">
                    {rfq?.rfq_number
                        ? `Respond to ${rfq.rfq_number} with your offered product, specifications, pricing, and supporting document.`
                        : "Prepare and submit your quotation for this Request for Quotation."}
                </p>
            </div>
        </div>
    );

    const Stepper = () => {
        const steps = [
            { number: 1, label: "Quoted Items" },
            { number: 2, label: "Documents" },
            { number: 3, label: "Review & Submit" },
        ];

        return (
            <div className="sq-stepper" style={cardStyle}>
                {steps.map((item, index) => (
                    <div className="sq-stepper-item" key={item.number}>
                        <div
                            className={`sq-step-circle ${step >= item.number ? "active" : ""
                                }`}
                        >
                            {step > item.number ? (
                                <Check size={15} strokeWidth={3} />
                            ) : (
                                item.number
                            )}
                        </div>
                        <span
                            className={`sq-step-label ${step >= item.number ? "active" : ""
                                }`}
                        >
                            {item.label}
                        </span>
                        {index < steps.length - 1 && (
                            <div
                                className={`sq-step-line ${step > item.number ? "active" : ""
                                    }`}
                            />
                        )}
                    </div>
                ))}
            </div>
        );
    };

    const RFQSummary = () => (
        <div className="sq-context" style={cardStyle}>
            <div className="sq-context-main">
                <div className="sq-context-icon">
                    <FileText size={18} />
                </div>
                <div style={{ minWidth: 0 }}>
                    <div className="sq-context-label">REQUEST FOR QUOTATION</div>
                    <div className="sq-context-number">
                        {rfq?.rfq_number || "-"}
                    </div>
                    <div className="sq-context-title">
                        {rfq?.title || "-"}
                    </div>
                </div>
            </div>

            <div className="sq-context-meta">
                <div>
                    <span>Closing Date</span>
                    <strong>{formatDate(rfq?.closing_date)}</strong>
                </div>
                <div>
                    <span>Items</span>
                    <strong>{items.length}</strong>
                </div>
                <div>
                    <span>Procurement Method</span>
                    <strong>{procurementMethodLabel}</strong>
                </div>
                <div>
                    <span>Status</span>
                    <strong className={daysLeft <= 3 ? "danger-text" : ""}>
                        {daysLeft < 0
                            ? "Closed"
                            : daysLeft === 0
                                ? "Closes Today"
                                : `${daysLeft} day${daysLeft === 1 ? "" : "s"} left`}
                    </strong>
                </div>
            </div>
        </div>
    );

    const ErrorBanner = () =>
        pageError ? (
            <div className="sq-error-banner">
                <AlertCircle size={18} />
                <span>{pageError}</span>
            </div>
        ) : null;

    const UnavailableState = () => (
        <div className="sq-unavailable" style={cardStyle}>
            <div className="sq-unavailable-icon">
                <AlertCircle size={28} />
            </div>
            <h2>Quotation Submission Unavailable</h2>
            <p>
                {rfq?.has_submitted
                    ? "You have already submitted a quotation for this RFQ."
                    : rfq?.status !== "PUBLISHED"
                        ? "This RFQ is not currently accepting quotations."
                        : "The quotation submission period has ended."}
            </p>
            <button
                type="button"
                style={buttonStyle("outline")}
                onClick={() => navigate(`/supplier/rfqs/${rfq?.id}`)}
            >
                <ArrowLeft size={15} />
                Back to RFQ
            </button>
        </div>
    );

    return (
        <SupplierLayout>
            <style>{`
                @keyframes sq-spin {
                    to { transform: rotate(360deg); }
                }

                .sq-page {
                    font-family: ${FONT_STACK};
                    color: ${INK};
                    max-width: 1180px;
                    margin: 0 auto;
                }

                .sq-page-header {
                    display: flex;
                    align-items: flex-start;
                    gap: 14px;
                    margin-bottom: 18px;
                }

                .sq-back-button {
                    width: 38px;
                    height: 38px;
                    flex: 0 0 38px;
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    border: 1px solid ${BORDER};
                    border-radius: 10px;
                    background: ${SURFACE};
                    color: ${PRIMARY};
                    cursor: pointer;
                }

                .sq-eyebrow {
                    color: ${PRIMARY};
                    font-size: 10.5px;
                    font-weight: 800;
                    letter-spacing: .12em;
                    margin-bottom: 4px;
                }

                .sq-page-title {
                    margin: 0;
                    font-size: 28px;
                    line-height: 1.1;
                    font-weight: 800;
                    color: ${INK};
                }

                .sq-page-subtitle {
                    margin: 7px 0 0;
                    font-size: 13.5px;
                    line-height: 1.55;
                    color: ${MUTED};
                    max-width: 760px;
                }

                .sq-stepper {
                    padding: 20px 22px;
                    display: flex;
                    align-items: center;
                    margin-bottom: 16px;
                }

                .sq-stepper-item {
                    display: flex;
                    align-items: center;
                    flex: 1;
                    min-width: 0;
                }

                .sq-stepper-item:last-child {
                    flex: 0 0 auto;
                }

                .sq-step-circle {
                    width: 34px;
                    height: 34px;
                    border-radius: 50%;
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    flex: 0 0 34px;
                    border: 1px solid ${BORDER};
                    background: ${SURFACE};
                    color: ${MUTED};
                    font-size: 12px;
                    font-weight: 800;
                }

                .sq-step-circle.active {
                    background: ${PRIMARY};
                    color: var(--brand-primary-foreground);
                    border-color: ${PRIMARY};
                }

                .sq-step-label {
                    margin-left: 9px;
                    font-size: 12.5px;
                    font-weight: 700;
                    color: ${MUTED};
                    white-space: nowrap;
                }

                .sq-step-label.active {
                    color: ${INK};
                }

                .sq-step-line {
                    height: 2px;
                    flex: 1;
                    min-width: 24px;
                    margin: 0 12px;
                    background: ${BORDER_LIGHT};
                }

                .sq-step-line.active {
                    background: ${PRIMARY};
                }

                .sq-context {
                    display: grid;
                    grid-template-columns: 1.5fr 1fr;
                    gap: 0;
                    margin-bottom: 16px;
                }

                .sq-context-main {
                    display: flex;
                    align-items: center;
                    gap: 13px;
                    padding: 18px 20px;
                    min-width: 0;
                }

                .sq-context-icon {
                    width: 42px;
                    height: 42px;
                    border-radius: 12px;
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    flex: 0 0 42px;
                    background: ${PRIMARY_SOFT};
                    color: ${PRIMARY};
                }

                .sq-context-label {
                    color: ${LIGHT_TEXT};
                    font-size: 10px;
                    letter-spacing: .1em;
                    font-weight: 800;
                    margin-bottom: 3px;
                }

                .sq-context-number {
                    color: ${PRIMARY};
                    font-size: 14px;
                    font-weight: 800;
                }

                .sq-context-title {
                    color: ${INK};
                    font-size: 15px;
                    font-weight: 700;
                    margin-top: 2px;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }

                .sq-context-meta {
                    border-left: 1px solid ${BORDER_LIGHT};
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    align-items: center;
                    padding: 13px 16px;
                    gap: 12px;
                }

                .sq-context-meta div {
                    min-width: 0;
                }

                .sq-context-meta span {
                    display: block;
                    color: ${LIGHT_TEXT};
                    font-size: 10.5px;
                    font-weight: 600;
                    margin-bottom: 3px;
                }

                .sq-context-meta strong {
                    color: ${INK};
                    font-size: 12px;
                    font-weight: 800;
                    line-height: 1.35;
                }

                .sq-context-meta .danger-text {
                    color: ${DANGER};
                }

                .sq-error-banner {
                    display: flex;
                    align-items: flex-start;
                    gap: 9px;
                    padding: 12px 14px;
                    border: 1px solid #F2C4C4;
                    background: ${DANGER_SOFT};
                    color: ${DANGER};
                    border-radius: 10px;
                    font-size: 13px;
                    font-weight: 600;
                    margin-bottom: 16px;
                }

                .sq-section-head {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                    gap: 14px;
                    margin-bottom: 14px;
                }

                .sq-section-title {
                    margin: 0;
                    font-size: 18px;
                    font-weight: 800;
                    color: ${INK};
                }

                .sq-section-copy {
                    margin: 5px 0 0;
                    color: ${MUTED};
                    font-size: 13px;
                    line-height: 1.5;
                }

                .sq-section-count {
                    padding: 5px 9px;
                    border-radius: 999px;
                    background: #F3F4F6;
                    color: ${MUTED};
                    font-size: 11px;
                    font-weight: 800;
                    white-space: nowrap;
                }

                .sq-instruction {
                    display: flex;
                    align-items: flex-start;
                    gap: 9px;
                    margin-bottom: 16px;
                    padding: 12px 14px;
                    background: #F7F8FA;
                    border: 1px solid ${BORDER_LIGHT};
                    border-radius: 10px;
                    color: ${MUTED};
                    font-size: 12.5px;
                    line-height: 1.55;
                }

                .sq-instruction svg {
                    color: ${PRIMARY};
                    flex: 0 0 auto;
                    margin-top: 1px;
                }

                .sq-item-card {
                    padding: 0;
                    margin-bottom: 14px;
                    overflow: hidden;
                }

                .sq-item-top {
                    display: flex;
                    align-items: flex-start;
                    justify-content: space-between;
                    gap: 12px;
                    padding: 16px 18px;
                    border-bottom: 1px solid ${BORDER_LIGHT};
                    background: linear-gradient(180deg, #FFFFFF 0%, #FCFCFD 100%);
                }

                .sq-item-number {
                    width: 28px;
                    height: 28px;
                    border-radius: 8px;
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    background: ${PRIMARY};
                    color: var(--brand-primary-foreground);
                    font-size: 12px;
                    font-weight: 800;
                    flex: 0 0 28px;
                }

                .sq-item-title-row {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    min-width: 0;
                }

                .sq-item-title {
                    margin: 0;
                    font-size: 14.5px;
                    font-weight: 800;
                    color: ${INK};
                }

                .sq-item-meta {
                    margin-top: 3px;
                    color: ${MUTED};
                    font-size: 11.5px;
                }

                .sq-item-body {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 18px;
                    padding: 18px;
                }

                .sq-reference-box {
                    border: 1px solid ${BORDER_LIGHT};
                    background: ${SURFACE_SOFT};
                    border-radius: 12px;
                    padding: 14px;
                    min-width: 0;
                }

                .sq-offer-box {
                    border: 1px solid #E9D0D3;
                    background: #FFFDFD;
                    border-radius: 12px;
                    padding: 14px;
                    min-width: 0;
                }

                .sq-box-heading {
                    display: flex;
                    align-items: center;
                    gap: 7px;
                    font-size: 11px;
                    font-weight: 800;
                    text-transform: uppercase;
                    letter-spacing: .06em;
                    margin-bottom: 13px;
                }

                .sq-box-heading.reference {
                    color: ${MUTED};
                }

                .sq-box-heading.offer {
                    color: ${PRIMARY};
                }

                .sq-readonly-value {
                    border: 1px solid ${BORDER_LIGHT};
                    border-radius: 9px;
                    background: #FFFFFF;
                    padding: 10px 11px;
                    font-size: 13px;
                    color: ${INK};
                    line-height: 1.45;
                    min-height: 42px;
                    box-sizing: border-box;
                }

                .sq-readonly-value + .sq-readonly-value {
                    margin-top: 10px;
                }

                .sq-field {
                    margin-bottom: 13px;
                }

                .sq-field:last-child {
                    margin-bottom: 0;
                }

                .sq-required {
                    color: ${DANGER};
                }

                .sq-help {
                    margin-top: 5px;
                    color: ${LIGHT_TEXT};
                    font-size: 11px;
                    line-height: 1.4;
                }

                .sq-price-row {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 12px;
                    margin-top: 14px;
                }

                .sq-line-total {
                    border-radius: 10px;
                    background: ${PRIMARY_SOFT};
                    border: 1px solid var(--brand-primary-border);
                    padding: 11px 13px;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 10px;
                }

                .sq-line-total span {
                    color: ${PRIMARY};
                    font-size: 11px;
                    font-weight: 700;
                }

                .sq-line-total strong {
                    color: ${PRIMARY};
                    font-size: 14px;
                    font-weight: 800;
                    white-space: nowrap;
                }

                .sq-total-bar {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 14px;
                    padding: 18px 20px;
                    border-radius: 14px;
                    background: ${PRIMARY};
                    color: var(--brand-primary-foreground);
                    margin-top: 6px;
                }

                .sq-total-bar span {
                    font-size: 12px;
                    font-weight: 700;
                    opacity: .86;
                }

                .sq-total-bar strong {
                    font-size: 22px;
                    font-weight: 800;
                }

                .sq-document-layout {
                    display: grid;
                    grid-template-columns: 1.1fr .9fr;
                    gap: 16px;
                }

                .sq-card-body {
                    padding: 20px;
                }

                .sq-upload-zone {
                    border: 2px dashed #D5D9DE;
                    border-radius: 13px;
                    background: #FBFBFC;
                    padding: 28px 18px;
                    text-align: center;
                }

                .sq-upload-icon {
                    width: 44px;
                    height: 44px;
                    border-radius: 12px;
                    background: ${PRIMARY_SOFT};
                    color: ${PRIMARY};
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    margin-bottom: 10px;
                }

                .sq-upload-title {
                    font-size: 14px;
                    font-weight: 800;
                    color: ${INK};
                    margin: 0 0 4px;
                }

                .sq-upload-copy {
                    color: ${MUTED};
                    font-size: 12px;
                    margin: 0 0 15px;
                    line-height: 1.5;
                }

                .sq-upload-input {
                    width: 100%;
                    max-width: 330px;
                    font-size: 12px;
                }

                .sq-file-preview {
                    margin-top: 14px;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    padding: 11px 12px;
                    background: ${SUCCESS_SOFT};
                    border: 1px solid #C7E9D5;
                    border-radius: 10px;
                    text-align: left;
                }

                .sq-file-preview-icon {
                    color: ${SUCCESS};
                    flex: 0 0 auto;
                }

                .sq-file-name {
                    color: ${INK};
                    font-size: 12.5px;
                    font-weight: 700;
                    word-break: break-word;
                }

                .sq-file-size {
                    color: ${MUTED};
                    font-size: 11px;
                    margin-top: 2px;
                }

                .sq-notes-box {
                    height: 100%;
                }

                .sq-textarea {
                    min-height: 220px;
                    resize: vertical;
                }

                .sq-review-grid {
                    display: grid;
                    grid-template-columns: 330px minmax(0, 1fr);
                    gap: 16px;
                    align-items: start;
                }

                .sq-summary-card {
                    position: sticky;
                    top: 20px;
                }

                .sq-summary-row {
                    display: flex;
                    justify-content: space-between;
                    gap: 14px;
                    padding: 10px 0;
                    border-bottom: 1px solid ${BORDER_LIGHT};
                    font-size: 12.5px;
                }

                .sq-summary-row span:first-child {
                    color: ${MUTED};
                }

                .sq-summary-row span:last-child {
                    color: ${INK};
                    font-weight: 700;
                    text-align: right;
                    overflow-wrap: anywhere;
                }

                .sq-review-item {
                    border: 1px solid ${BORDER_LIGHT};
                    border-radius: 13px;
                    overflow: hidden;
                    margin-bottom: 12px;
                    background: #FFFFFF;
                }

                .sq-review-item-head {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 12px;
                    padding: 13px 15px;
                    border-bottom: 1px solid ${BORDER_LIGHT};
                    background: #FCFCFD;
                }

                .sq-review-item-name {
                    font-size: 13.5px;
                    font-weight: 800;
                    color: ${INK};
                }

                .sq-review-item-body {
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    gap: 12px;
                    padding: 14px 15px;
                }

                .sq-review-field span {
                    display: block;
                    font-size: 10.5px;
                    font-weight: 700;
                    color: ${LIGHT_TEXT};
                    margin-bottom: 4px;
                }

                .sq-review-field strong,
                .sq-review-field p {
                    display: block;
                    margin: 0;
                    color: ${INK};
                    font-size: 12.5px;
                    line-height: 1.5;
                    font-weight: 700;
                    overflow-wrap: anywhere;
                }

                .sq-certification {
                    border: 1px solid ${BORDER_LIGHT};
                    border-radius: 13px;
                    padding: 16px;
                    background: #FFFFFF;
                }

                .sq-check-row {
                    display: flex;
                    align-items: flex-start;
                    gap: 10px;
                    cursor: pointer;
                }

                .sq-check-row input {
                    width: 17px;
                    height: 17px;
                    margin-top: 2px;
                    accent-color: ${PRIMARY};
                    flex: 0 0 auto;
                }

                .sq-check-row span {
                    color: ${INK};
                    font-size: 12.5px;
                    line-height: 1.55;
                }

                .sq-actions {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 10px;
                    margin-top: 18px;
                    padding-top: 16px;
                    border-top: 1px solid ${BORDER_LIGHT};
                }

                .sq-actions-right {
                    display: flex;
                    gap: 10px;
                    margin-left: auto;
                }

                .sq-unavailable {
                    text-align: center;
                    padding: 58px 20px;
                }

                .sq-unavailable-icon {
                    width: 58px;
                    height: 58px;
                    margin: 0 auto 14px;
                    border-radius: 16px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: ${WARNING_SOFT};
                    color: ${WARNING};
                }

                .sq-unavailable h2 {
                    margin: 0;
                    color: ${INK};
                    font-size: 20px;
                    font-weight: 800;
                }

                .sq-unavailable p {
                    max-width: 560px;
                    margin: 8px auto 18px;
                    color: ${MUTED};
                    font-size: 13px;
                    line-height: 1.55;
                }

                .sq-loading {
                    min-height: 330px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .sq-spinner {
                    width: 34px;
                    height: 34px;
                    border-radius: 50%;
                    border: 3px solid ${BORDER_LIGHT};
                    border-top-color: ${PRIMARY};
                    animation: sq-spin .8s linear infinite;
                }

                @media (max-width: 900px) {
                    .sq-context,
                    .sq-document-layout,
                    .sq-review-grid {
                        grid-template-columns: 1fr;
                    }

                    .sq-context-meta {
                        border-left: none;
                        border-top: 1px solid ${BORDER_LIGHT};
                    }

                    .sq-summary-card {
                        position: static;
                    }
                }

                @media (max-width: 720px) {
                    .sq-item-body,
                    .sq-review-item-body {
                        grid-template-columns: 1fr;
                    }

                    .sq-price-row {
                        grid-template-columns: 1fr;
                    }

                    .sq-step-label {
                        display: none;
                    }

                    .sq-page-title {
                        font-size: 23px;
                    }
                }

                @media (max-width: 520px) {
                    .sq-page-header {
                        gap: 10px;
                    }

                    .sq-context-meta {
                        grid-template-columns: 1fr;
                    }

                    .sq-stepper {
                        padding: 16px;
                    }

                    .sq-step-line {
                        min-width: 12px;
                        margin: 0 7px;
                    }

                    .sq-actions {
                        flex-direction: column-reverse;
                        align-items: stretch;
                    }

                    .sq-actions-right {
                        width: 100%;
                        margin-left: 0;
                    }

                    .sq-actions-right button,
                    .sq-actions > button {
                        flex: 1;
                    }
                }
            `}</style>

            <div className="sq-page">
                <Header />

                {loading ? (
                    <div className="sq-loading" style={cardStyle}>
                        <div className="sq-spinner" />
                    </div>
                ) : !rfq ? (
                    <>
                        <ErrorBanner />
                        <div className="sq-unavailable" style={cardStyle}>
                            <div className="sq-unavailable-icon">
                                <AlertCircle size={28} />
                            </div>
                            <h2>Unable to Load RFQ</h2>
                            <p>Please return to the RFQ list and try again.</p>
                            <button
                                type="button"
                                style={buttonStyle("outline")}
                                onClick={() => navigate("/supplier/rfqs")}
                            >
                                <ArrowLeft size={15} />
                                Back to RFQs
                            </button>
                        </div>
                    </>
                ) : (
                    <>
                        <RFQSummary />

                        {submissionUnavailable ? (
                            <UnavailableState />
                        ) : (
                            <>
                                {isDirectContracting && (
                                    <div
                                        style={{
                                            ...cardStyle,
                                            marginBottom: "16px",
                                            padding: "14px 16px",
                                            backgroundColor: "#FFF8E8",
                                            border: "1px solid #F2D89B",
                                        }}
                                    >
                                        <div
                                            style={{
                                                display: "flex",
                                                alignItems: "flex-start",
                                                gap: "10px",
                                            }}
                                        >
                                            <Info
                                                size={18}
                                                color={WARNING}
                                                style={{ marginTop: "1px", flexShrink: 0 }}
                                            />
                                            <div>
                                                <div
                                                    style={{
                                                        color: INK,
                                                        fontWeight: 800,
                                                        fontSize: "13px",
                                                        marginBottom: "3px",
                                                    }}
                                                >
                                                    Direct Contracting
                                                </div>
                                                <div
                                                    style={{
                                                        color: MUTED,
                                                        fontSize: "12px",
                                                        lineHeight: 1.5,
                                                    }}
                                                >
                                                    You are the selected supplier for this procurement
                                                    request. Submit one quotation covering all requested
                                                    items, including the product you are offering,
                                                    specifications, and unit price for each item.
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <Stepper />
                                <ErrorBanner />

                                {step === 1 && (
                                    <div>
                                        <div className="sq-section-head">
                                            <div>
                                                <h2 className="sq-section-title">
                                                    Quote the Requested Items
                                                </h2>
                                                <p className="sq-section-copy">
                                                    Provide the exact product you are offering, its specifications, and your unit price for each requested item.
                                                </p>
                                            </div>
                                            <span className="sq-section-count">
                                                {items.length} {items.length === 1 ? "Item" : "Items"}
                                            </span>
                                        </div>

                                        <div className="sq-instruction">
                                            <Info size={16} />
                                            <span>
                                                The requested item, specification, quantity, and unit are shown for reference. Your quotation must include the <strong>product you are actually offering</strong>, its <strong>product specifications</strong>, and the <strong>unit price</strong>.
                                            </span>
                                        </div>

                                        {items.map((item, index) => (
                                            <div
                                                key={item.id}
                                                className="sq-item-card"
                                                style={cardStyle}
                                            >
                                                <div className="sq-item-top">
                                                    <div className="sq-item-title-row">
                                                        <span className="sq-item-number">
                                                            {index + 1}
                                                        </span>
                                                        <div style={{ minWidth: 0 }}>
                                                            <h3 className="sq-item-title">
                                                                {item.requested_item || item.item_name}
                                                            </h3>
                                                            <div className="sq-item-meta">
                                                                Requested quantity: {item.quantity} {item.unit}
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <span className="sq-section-count">
                                                        Required
                                                    </span>
                                                </div>

                                                <div className="sq-item-body">
                                                    <div className="sq-reference-box">
                                                        <div className="sq-box-heading reference">
                                                            <Info size={14} />
                                                            Requested Item
                                                        </div>

                                                        <div className="sq-field">
                                                            <span style={fieldLabelStyle}>
                                                                Requested Product
                                                            </span>
                                                            <div className="sq-readonly-value">
                                                                {item.requested_item || "-"}
                                                            </div>
                                                        </div>

                                                        <div className="sq-field">
                                                            <span style={fieldLabelStyle}>
                                                                Requested Specifications
                                                            </span>
                                                            <div className="sq-readonly-value">
                                                                {item.requested_specification || "No specification provided."}
                                                            </div>
                                                        </div>

                                                        <div className="sq-price-row">
                                                            <div>
                                                                <span style={fieldLabelStyle}>
                                                                    Quantity
                                                                </span>
                                                                <div className="sq-readonly-value">
                                                                    {item.quantity}
                                                                </div>
                                                            </div>
                                                            <div>
                                                                <span style={fieldLabelStyle}>
                                                                    Unit
                                                                </span>
                                                                <div className="sq-readonly-value">
                                                                    {item.unit || "-"}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="sq-offer-box">
                                                        <div className="sq-box-heading offer">
                                                            <Send size={14} />
                                                            Your Quotation
                                                        </div>

                                                        <div className="sq-field">
                                                            <label style={fieldLabelStyle}>
                                                                Quoted Product / Brand / Model <span className="sq-required">*</span>
                                                            </label>
                                                            <input
                                                                type="text"
                                                                value={item.offered_item_name}
                                                                onChange={(e) =>
                                                                    updateItem(
                                                                        index,
                                                                        "offered_item_name",
                                                                        e.target.value
                                                                    )
                                                                }
                                                                placeholder="e.g. Dell P2422H 24-inch Monitor"
                                                                maxLength={255}
                                                                style={inputStyle}
                                                            />
                                                            <div className="sq-help">
                                                                Enter the actual product you are offering. Include brand/model when applicable.
                                                            </div>
                                                        </div>

                                                        <div className="sq-field">
                                                            <label style={fieldLabelStyle}>
                                                                Product Specifications <span className="sq-required">*</span>
                                                            </label>
                                                            <textarea
                                                                value={item.offered_specifications}
                                                                onChange={(e) =>
                                                                    updateItem(
                                                                        index,
                                                                        "offered_specifications",
                                                                        e.target.value
                                                                    )
                                                                }
                                                                placeholder="Enter the specifications of the product you are quoting: dimensions, capacity, material, compatibility, warranty, technical specifications, etc."
                                                                rows={5}
                                                                style={{
                                                                    ...inputStyle,
                                                                    resize: "vertical",
                                                                    minHeight: "120px",
                                                                }}
                                                            />
                                                            <div className="sq-help">
                                                                These specifications will be recorded as part of your submitted quotation.
                                                            </div>
                                                        </div>

                                                        <div className="sq-field">
                                                            <label style={fieldLabelStyle}>
                                                                Your Unit Price <span className="sq-required">*</span>
                                                            </label>
                                                            <input
                                                                type="number"
                                                                min="0.01"
                                                                step="0.01"
                                                                value={item.unit_price}
                                                                onChange={(e) =>
                                                                    handleUnitPriceChange(
                                                                        index,
                                                                        e.target.value
                                                                    )
                                                                }
                                                                placeholder="0.00"
                                                                style={inputStyle}
                                                            />
                                                        </div>

                                                        <div className="sq-line-total">
                                                            <span>Line Total</span>
                                                            <strong>
                                                                ₱ {formatCurrency(item.line_total)}
                                                            </strong>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}

                                        <div className="sq-total-bar">
                                            <span>YOUR TOTAL QUOTATION AMOUNT</span>
                                            <strong>₱ {formatCurrency(grandTotal)}</strong>
                                        </div>

                                        <div className="sq-actions">
                                            <button
                                                type="button"
                                                style={buttonStyle("outline")}
                                                onClick={() => navigate(-1)}
                                            >
                                                <ArrowLeft size={15} />
                                                Back to RFQ
                                            </button>

                                            <div className="sq-actions-right">
                                                <button
                                                    type="button"
                                                    style={buttonStyle(
                                                        "primary",
                                                        !pricingComplete
                                                    )}
                                                    disabled={!pricingComplete}
                                                    onClick={() => goToStep(2)}
                                                >
                                                    Continue
                                                    <ArrowRight size={15} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {step === 2 && (
                                    <div>
                                        <div className="sq-section-head">
                                            <div>
                                                <h2 className="sq-section-title">
                                                    Documents & Additional Information
                                                </h2>
                                                <p className="sq-section-copy">
                                                    Upload your signed quotation and add any notes that procurement staff should know.
                                                </p>
                                            </div>
                                        </div>

                                        <div className="sq-document-layout">
                                            <div style={cardStyle}>
                                                <div className="sq-card-body">
                                                    <div className="sq-section-head">
                                                        <div>
                                                            <h3 className="sq-section-title" style={{ fontSize: 16 }}>
                                                                Signed Quotation
                                                            </h3>
                                                            <p className="sq-section-copy">
                                                                Required supporting document
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="sq-upload-zone">
                                                        <div className="sq-upload-icon">
                                                            <Upload size={20} />
                                                        </div>
                                                        <p className="sq-upload-title">
                                                            Upload your signed quotation
                                                        </p>
                                                        <p className="sq-upload-copy">
                                                            PDF only. Maximum file size is 10 MB.
                                                        </p>
                                                        <input
                                                            type="file"
                                                            accept="application/pdf,.pdf"
                                                            onChange={handleFileChange}
                                                            className="sq-upload-input"
                                                        />

                                                        {quotationFile && (
                                                            <div className="sq-file-preview">
                                                                <CheckCircle2
                                                                    className="sq-file-preview-icon"
                                                                    size={18}
                                                                />
                                                                <div>
                                                                    <div className="sq-file-name">
                                                                        {quotationFile.name}
                                                                    </div>
                                                                    <div className="sq-file-size">
                                                                        {(quotationFile.size / 1024 / 1024).toFixed(2)} MB
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            <div style={cardStyle} className="sq-notes-box">
                                                <div className="sq-card-body">
                                                    <div className="sq-section-head">
                                                        <div>
                                                            <h3 className="sq-section-title" style={{ fontSize: 16 }}>
                                                                Remarks
                                                            </h3>
                                                            <p className="sq-section-copy">
                                                                Optional notes for your quotation
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <textarea
                                                        value={remarks}
                                                        onChange={(e) => {
                                                            setRemarks(e.target.value);
                                                            setPageError("");
                                                        }}
                                                        className="sq-textarea"
                                                        style={{
                                                            ...inputStyle,
                                                        }}
                                                        placeholder="You may include warranty details, delivery notes, validity period, brand information, or other conditions related to your quotation."
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="sq-actions">
                                            <button
                                                type="button"
                                                style={buttonStyle("outline")}
                                                onClick={() => setStep(1)}
                                            >
                                                <ArrowLeft size={15} />
                                                Back
                                            </button>

                                            <div className="sq-actions-right">
                                                <button
                                                    type="button"
                                                    style={buttonStyle(
                                                        "primary",
                                                        !documentComplete
                                                    )}
                                                    disabled={!documentComplete}
                                                    onClick={() => goToStep(3)}
                                                >
                                                    Review Quotation
                                                    <ArrowRight size={15} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {step === 3 && (
                                    <div>
                                        <div className="sq-section-head">
                                            <div>
                                                <h2 className="sq-section-title">
                                                    Review & Submit
                                                </h2>
                                                <p className="sq-section-copy">
                                                    Review the information you are about to submit to the procuring entity.
                                                </p>
                                            </div>
                                        </div>

                                        <div className="sq-review-grid">
                                            <div className="sq-summary-card" style={cardStyle}>
                                                <div className="sq-card-body">
                                                    <h3 className="sq-section-title" style={{ fontSize: 16 }}>
                                                        Submission Summary
                                                    </h3>

                                                    <div className="sq-summary-row">
                                                        <span>RFQ Number</span>
                                                        <span>{rfq.rfq_number}</span>
                                                    </div>
                                                    <div className="sq-summary-row">
                                                        <span>Procurement Method</span>
                                                        <span>{procurementMethodLabel}</span>
                                                    </div>
                                                    <div className="sq-summary-row">
                                                        <span>Closing Date</span>
                                                        <span>{formatDate(rfq.closing_date)}</span>
                                                    </div>
                                                    <div className="sq-summary-row">
                                                        <span>Quoted Items</span>
                                                        <span>{items.length}</span>
                                                    </div>
                                                    <div className="sq-summary-row">
                                                        <span>Signed Quotation</span>
                                                        <span>{quotationFile?.name || "-"}</span>
                                                    </div>
                                                    <div className="sq-summary-row">
                                                        <span>Remarks</span>
                                                        <span>{remarks || "-"}</span>
                                                    </div>

                                                    <div
                                                        style={{
                                                            marginTop: 16,
                                                            paddingTop: 16,
                                                            borderTop: `1.5px solid #1F2329`,
                                                        }}
                                                    >
                                                        <div
                                                            style={{
                                                                display: "flex",
                                                                justifyContent: "space-between",
                                                                alignItems: "baseline",
                                                                gap: 10,
                                                            }}
                                                        >
                                                            <span
                                                                style={{
                                                                    color: MUTED,
                                                                    fontSize: 12,
                                                                    fontWeight: 700,
                                                                }}
                                                            >
                                                                Grand Total
                                                            </span>
                                                            <strong
                                                                style={{
                                                                    color: PRIMARY,
                                                                    fontSize: 21,
                                                                    fontWeight: 800,
                                                                }}
                                                            >
                                                                ₱ {formatCurrency(grandTotal)}
                                                            </strong>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            <div>
                                                {items.map((item, index) => (
                                                    <div
                                                        key={item.id}
                                                        className="sq-review-item"
                                                    >
                                                        <div className="sq-review-item-head">
                                                            <div className="sq-review-item-name">
                                                                {index + 1}. {item.offered_item_name}
                                                            </div>
                                                            <span className="sq-section-count">
                                                                Qty {item.quantity} {item.unit}
                                                            </span>
                                                        </div>

                                                        <div className="sq-review-item-body">
                                                            <div className="sq-review-field">
                                                                <span>Product Specifications</span>
                                                                <p>{item.offered_specifications}</p>
                                                            </div>
                                                            <div className="sq-review-field">
                                                                <span>Unit Price</span>
                                                                <strong>
                                                                    ₱ {formatCurrency(item.unit_price)}
                                                                </strong>
                                                            </div>
                                                            <div className="sq-review-field">
                                                                <span>Line Total</span>
                                                                <strong>
                                                                    ₱ {formatCurrency(item.line_total)}
                                                                </strong>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}

                                                <div className="sq-certification">
                                                    <label className="sq-check-row">
                                                        <input
                                                            type="checkbox"
                                                            checked={agree}
                                                            onChange={(e) => {
                                                                setAgree(e.target.checked);
                                                                setPageError("");
                                                            }}
                                                        />
                                                        <span>
                                                            I certify that the information in this quotation is accurate and that I am authorized to submit this quotation on behalf of our company.
                                                        </span>
                                                    </label>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="sq-actions">
                                            <button
                                                type="button"
                                                style={buttonStyle("outline")}
                                                onClick={() => setStep(2)}
                                                disabled={submitting}
                                            >
                                                <ArrowLeft size={15} />
                                                Back
                                            </button>

                                            <div className="sq-actions-right">
                                                <button
                                                    type="button"
                                                    style={buttonStyle(
                                                        "primary",
                                                        !agree || submitting
                                                    )}
                                                    disabled={!agree || submitting}
                                                    onClick={handleSubmitQuotation}
                                                >
                                                    {submitting ? (
                                                        <>
                                                            <span
                                                                style={{
                                                                    width: 14,
                                                                    height: 14,
                                                                    borderRadius: "50%",
                                                                    border: "2px solid rgba(255,255,255,.4)",
                                                                    borderTopColor: "#FFFFFF",
                                                                    animation: "sq-spin .8s linear infinite",
                                                                }}
                                                            />
                                                            Submitting...
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Send size={15} />
                                                            Submit Quotation
                                                        </>
                                                    )}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </>
                        )}
                    </>
                )}
            </div>
        </SupplierLayout>
    );
}
