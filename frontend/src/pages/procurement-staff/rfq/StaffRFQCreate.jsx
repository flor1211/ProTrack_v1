import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    AlertCircle,
    ArrowLeft,
    CalendarClock,
    CheckCircle2,
    ClipboardList,
    FileText,
    Info,
    Loader2,
    ShieldCheck,
    Users,
} from "lucide-react";

import ProcurementStaffLayout from "../../../layouts/ProcurementStaffLayout";
import ProcurementPageHeader from "../../../components/procurement/ProcurementPageHeader";

import { getPRDetails } from "../../../services/procurementService";
import { createRFQ } from "../../../services/rfqService";

const CRIMSON = "var(--brand-primary)";
const CRIMSON_DARK = "var(--brand-primary-hover)";
const INK = "#1A1A1A";
const MUTED = "#737373";
const BORDER = "#E7E2DD";
const SOFT = "#F8F6F3";
const GREEN = "#1E8E4C";
const GREEN_SOFT = "#F2FAF5";
const WARNING = "#9A7200";
const WARNING_SOFT = "#FFF9E8";
const PURPLE = "#6B4BA1";
const PURPLE_SOFT = "#F2ECFA";

const fontFamily =
    'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

const cardStyle = {
    backgroundColor: "#FFFFFF",
    border: `1px solid ${BORDER}`,
    borderRadius: "16px",
    overflow: "hidden",
};

const labelStyle = {
    display: "block",
    color: MUTED,
    fontSize: "10px",
    fontWeight: 800,
    letterSpacing: "0.06em",
    textTransform: "uppercase",
    marginBottom: "5px",
    fontFamily,
};

const valueStyle = {
    color: INK,
    fontSize: "14px",
    fontWeight: 650,
    fontFamily,
};

const toDateTimeLocal = (date) => {
    const d = new Date(date);
    const pad = (n) => String(n).padStart(2, "0");

    return [
        `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
        `${pad(d.getHours())}:${pad(d.getMinutes())}`,
    ].join("T");
};

const normalizeText = (value) =>
    String(value || "")
        .trim()
        .toUpperCase()
        .replaceAll("-", "_")
        .replaceAll(" ", "_");

const CreateStaffRFQ = () => {
    const navigate = useNavigate();
    const { id: prId } = useParams();

    const [purchaseRequest, setPurchaseRequest] = useState(null);
    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [createdRFQ, setCreatedRFQ] = useState(null);

    const [closingDate, setClosingDate] = useState(() => {
        const defaultDate = new Date();
        defaultDate.setDate(defaultDate.getDate() + 7);
        defaultDate.setHours(10, 0, 0, 0);
        return toDateTimeLocal(defaultDate);
    });

    useEffect(() => {
        loadPurchaseRequest();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [prId]);

    const loadPurchaseRequest = async () => {
        try {
            setLoading(true);
            setError("");
            setSuccess("");
            setCreatedRFQ(null);

            const response = await getPRDetails(prId);

            // The API returns { success, data: <PR serializer>, existing_rfq }.
            // Keep the top-level payload so the existing RFQ is not lost
            // when extracting the serialized Purchase Request.
            const payload = response?.data ?? {};
            const data = payload?.data ?? payload;
            const existingRFQ =
                payload?.existing_rfq ??
                data?.existing_rfq ??
                data?.rfq ??
                null;

            setPurchaseRequest(data);

            if (existingRFQ?.id) {
                setCreatedRFQ(existingRFQ);

                // Keep the existing deadline visible when reopening a draft.
                if (existingRFQ.closing_date) {
                    setClosingDate(toDateTimeLocal(existingRFQ.closing_date));
                }
            }
        } catch (err) {
            console.error(err);
            setError(
                err?.response?.data?.message ||
                err?.response?.data?.detail ||
                "Unable to load the Purchase Request."
            );
        } finally {
            setLoading(false);
        }
    };

    const activity = purchaseRequest?.procurement_activity;
    const items = purchaseRequest?.items || [];

    const normalizedMethod = normalizeText(activity?.procurement_method);
    const normalizedStatus = normalizeText(activity?.status);

    // Competitive Bidding reuses the existing RFQ draft and supplier-invitation
    // workflow, while keeping method-specific wording in this screen.
    const isCompetitiveBidding = ["COMPETITIVE_BIDDING", "BIDDING"].includes(
        normalizedMethod
    );
    const isLimitedSourceBidding = normalizedMethod === "LIMITED_SOURCE_BIDDING";
    const isCompetitiveDialogue = normalizedMethod === "COMPETITIVE_DIALOGUE";

    const canCreateRFQMethod = [
        "SMALL_VALUE_PROCUREMENT",
        "DIRECT_CONTRACTING",
        "COMPETITIVE_BIDDING",
        "BIDDING",
        "LIMITED_SOURCE_BIDDING",
        "COMPETITIVE_DIALOGUE",
    ].includes(normalizedMethod);

    const canCreate =
        normalizeText(purchaseRequest?.status) === "APPROVED" &&
        canCreateRFQMethod &&
        normalizedStatus === "BAC_IN_PROGRESS" &&
        (activity?.requires_bac === true ||
            String(activity?.requires_bac).toLowerCase() === "true") &&
        !createdRFQ;

    const grandTotal = useMemo(
        () =>
            items.reduce(
                (total, item) => total + Number(item?.line_total || 0),
                0
            ),
        [items]
    );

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

    const formatDate = (date) => {
        if (!date) return "-";

        const parsed = new Date(date);
        if (Number.isNaN(parsed.getTime())) return "-";

        return parsed.toLocaleString("en-PH", {
            year: "numeric",
            month: "long",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    const getMinClosingDate = () => toDateTimeLocal(new Date());

    const handleCreateRFQ = async () => {
        if (!canCreate || !closingDate || creating) return;

        const selectedDate = new Date(closingDate);

        if (Number.isNaN(selectedDate.getTime())) {
            setError("Please enter a valid RFQ closing date.");
            return;
        }

        if (selectedDate <= new Date()) {
            setError("The RFQ closing date must be in the future.");
            return;
        }

        const confirmed = window.confirm(
            `${isCompetitiveBidding ? "Create the bidding draft" : "Create the RFQ"} for ${purchaseRequest?.pr_number || "this Purchase Request"
            }?\n\nThe draft will be created in DRAFT status. You can then continue to supplier invitations.`
        );

        if (!confirmed) return;

        try {
            setCreating(true);
            setError("");
            setSuccess("");

            const response = await createRFQ(prId, {
                closing_date: selectedDate.toISOString(),
            });

            const payload = response?.data;
            const data = payload?.data ?? {};
            const rfq = data?.rfq ?? data;

            setCreatedRFQ(rfq);
            setSuccess(
                payload?.message || "RFQ draft created successfully."
            );
        } catch (err) {
            console.error(err);
            setError(
                err?.response?.data?.message ||
                err?.response?.data?.detail ||
                "Unable to create the RFQ draft."
            );
        } finally {
            setCreating(false);
        }
    };

    const handleContinue = () => {
        if (!createdRFQ?.id) return;
        navigate(`/staff/rfq/${createdRFQ.id}`);
    };

    if (loading) {
        return (
            <ProcurementStaffLayout>
                <ProcurementPageHeader
                    title={isCompetitiveBidding ? "Create Bidding Draft" : isLimitedSourceBidding ? "Create Limited Source Bidding Draft" : isCompetitiveDialogue ? "Create Competitive Dialogue Draft" : "Create RFQ"}
                    subtitle={isCompetitiveBidding ? "Prepare the Competitive Bidding draft." : isLimitedSourceBidding ? "Prepare the Limited Source Bidding draft before inviting selected suppliers." : isCompetitiveDialogue ? "Prepare the Competitive Dialogue draft before inviting suppliers." : "Preparing the Request for Quotation."}
                />

                <div
                    style={{
                        ...cardStyle,
                        padding: "56px 24px",
                        textAlign: "center",
                        marginTop: "8px",
                    }}
                >
                    <Loader2
                        size={28}
                        color={CRIMSON}
                        style={{
                            animation: "spin 1s linear infinite",
                            marginBottom: "12px",
                        }}
                    />
                    <div
                        style={{
                            color: INK,
                            fontWeight: 700,
                            fontFamily,
                        }}
                    >
                        Loading Purchase Request
                    </div>
                    <div
                        style={{
                            color: MUTED,
                            fontSize: "13px",
                            marginTop: "4px",
                            fontFamily,
                        }}
                    >
                        Preparing the information needed for the RFQ draft.
                    </div>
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
                <ProcurementPageHeader
                    title={isCompetitiveBidding ? "Create Bidding Draft" : isLimitedSourceBidding ? "Create Limited Source Bidding Draft" : isCompetitiveDialogue ? "Create Competitive Dialogue Draft" : "Create RFQ"}
                    subtitle={isCompetitiveBidding ? "Competitive Bidding" : isLimitedSourceBidding ? "Limited Source Bidding" : isCompetitiveDialogue ? "Competitive Dialogue" : "Request for Quotation"}
                />

                <div
                    className="alert d-flex align-items-start gap-2"
                    style={{
                        backgroundColor: "#FCE6E6",
                        border: "1px solid #F1C8C8",
                        color: "#A42B2B",
                        fontFamily,
                    }}
                >
                    <AlertCircle size={18} style={{ marginTop: "2px" }} />
                    <span>{error}</span>
                </div>

                <button
                    type="button"
                    className="btn btn-link text-decoration-none px-0"
                    onClick={() => navigate(`/staff/pr/${prId}`)}
                    style={{
                        color: CRIMSON,
                        fontWeight: 700,
                        fontFamily,
                    }}
                >
                    <ArrowLeft size={16} className="me-1" />
                    Back to Purchase Request
                </button>
            </ProcurementStaffLayout>
        );
    }

    const isReady = canCreate || Boolean(createdRFQ);

    return (
        <ProcurementStaffLayout>
            <ProcurementPageHeader
                title={isCompetitiveBidding ? "Create Bidding Draft" : isLimitedSourceBidding ? "Create Limited Source Bidding Draft" : isCompetitiveDialogue ? "Create Competitive Dialogue Draft" : "Create Request for Quotation"}
                subtitle={isCompetitiveBidding ? "Prepare the bidding draft before supplier invitations." : isLimitedSourceBidding ? "Prepare the draft before inviting selected suppliers." : isCompetitiveDialogue ? "Prepare the draft before supplier invitations." : "Prepare the RFQ draft before supplier invitations."}
            />

            <div
                style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "12px",
                    flexWrap: "wrap",
                    marginBottom: "16px",
                }}
            >
                <button
                    type="button"
                    className="btn btn-link text-decoration-none px-0"
                    onClick={() => navigate(`/staff/pr/${prId}`)}
                    style={{
                        color: CRIMSON,
                        fontWeight: 700,
                        fontFamily,
                    }}
                >
                    <ArrowLeft size={16} className="me-1" />
                    Back to Purchase Request
                </button>

                <div
                    style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "7px",
                        padding: "7px 11px",
                        borderRadius: "20px",
                        backgroundColor: PURPLE_SOFT,
                        color: PURPLE,
                        fontSize: "11px",
                        fontWeight: 800,
                        letterSpacing: "0.02em",
                        fontFamily,
                    }}
                >
                    <ShieldCheck size={14} />
                    BAC Processing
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
                    <AlertCircle size={18} style={{ marginTop: "2px" }} />
                    <span>{error}</span>
                </div>
            )}

            {success && (
                <div
                    className="alert d-flex align-items-start gap-2"
                    style={{
                        backgroundColor: GREEN_SOFT,
                        border: "1px solid #CBE8D6",
                        color: "#1E6F3C",
                        fontFamily,
                    }}
                >
                    <CheckCircle2 size={18} style={{ marginTop: "2px" }} />
                    <span>{success}</span>
                </div>
            )}

            {/* Workflow steps */}
            <div style={{ ...cardStyle, marginBottom: "16px" }}>
                <div style={{ padding: "18px 20px" }}>
                    <div
                        style={{
                            display: "grid",
                            gridTemplateColumns:
                                "repeat(3, minmax(0, 1fr))",
                            gap: "10px",
                        }}
                    >
                        {[
                            {
                                number: "01",
                                title: "Prepare RFQ",
                                description: "Set submission deadline",
                                active: !createdRFQ,
                                done: Boolean(createdRFQ),
                                icon: FileText,
                            },
                            {
                                number: "02",
                                title: "Invite Suppliers",
                                description: "Select verified suppliers",
                                active: Boolean(createdRFQ),
                                done: false,
                                icon: Users,
                            },
                            {
                                number: "03",
                                title: "BAC Publication",
                                description: "BAC publishes the RFQ",
                                active: false,
                                done: false,
                                icon: ShieldCheck,
                            },
                        ].map((step) => {
                            const Icon = step.icon;

                            return (
                                <div
                                    key={step.number}
                                    style={{
                                        minWidth: 0,
                                        padding: "13px",
                                        borderRadius: "12px",
                                        border: `1px solid ${step.active || step.done
                                            ? step.done
                                                ? "#CBE8D6"
                                                : "#E6CACA"
                                            : BORDER
                                            }`,
                                        backgroundColor: step.done
                                            ? GREEN_SOFT
                                            : step.active
                                                ? "#FFF8F7"
                                                : SOFT,
                                    }}
                                >
                                    <div
                                        style={{
                                            display: "flex",
                                            alignItems: "center",
                                            gap: "9px",
                                        }}
                                    >
                                        <div
                                            style={{
                                                width: "30px",
                                                height: "30px",
                                                borderRadius: "9px",
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                flexShrink: 0,
                                                backgroundColor: step.done
                                                    ? GREEN
                                                    : step.active
                                                        ? CRIMSON
                                                        : "#DDD8D2",
                                                color: "#FFFFFF",
                                            }}
                                        >
                                            {step.done ? (
                                                <CheckCircle2 size={16} />
                                            ) : (
                                                <Icon size={15} />
                                            )}
                                        </div>

                                        <div style={{ minWidth: 0 }}>
                                            <div
                                                style={{
                                                    fontSize: "12px",
                                                    fontWeight: 800,
                                                    color: INK,
                                                    fontFamily,
                                                }}
                                            >
                                                {step.number} · {step.title}
                                            </div>
                                            <div
                                                style={{
                                                    marginTop: "2px",
                                                    color: MUTED,
                                                    fontSize: "11px",
                                                    fontFamily,
                                                }}
                                            >
                                                {step.description}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* PR summary */}
            <div style={{ ...cardStyle, marginBottom: "16px" }}>
                <div
                    style={{
                        padding: "15px 20px",
                        borderBottom: `1px solid ${BORDER}`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "12px",
                        flexWrap: "wrap",
                    }}
                >
                    <div>
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "8px",
                            }}
                        >
                            <ClipboardList size={18} color={CRIMSON} />
                            <h5
                                className="mb-0"
                                style={{
                                    color: CRIMSON,
                                    fontWeight: 800,
                                    fontSize: "15px",
                                    fontFamily,
                                }}
                            >
                                Purchase Request
                            </h5>
                        </div>

                        <div
                            style={{
                                color: MUTED,
                                fontSize: "12px",
                                marginTop: "3px",
                                fontFamily,
                            }}
                        >
                            RFQ information is based on this approved request.
                        </div>
                    </div>

                    {purchaseRequest?.status === "APPROVED" && (
                        <span
                            style={{
                                padding: "6px 10px",
                                borderRadius: "20px",
                                backgroundColor: GREEN_SOFT,
                                color: GREEN,
                                fontSize: "10px",
                                fontWeight: 800,
                                textTransform: "uppercase",
                                letterSpacing: "0.04em",
                                fontFamily,
                            }}
                        >
                            Approved PR
                        </span>
                    )}
                </div>

                <div style={{ padding: "20px" }}>
                    <div className="row g-4">
                        <div className="col-md-4">
                            <span style={labelStyle}>PR Number</span>
                            <div style={valueStyle}>
                                {purchaseRequest?.pr_number || "-"}
                            </div>
                        </div>

                        <div className="col-md-4">
                            <span style={labelStyle}>Department</span>
                            <div style={valueStyle}>
                                {purchaseRequest?.department_name || "-"}
                            </div>
                        </div>

                        <div className="col-md-4">
                            <span style={labelStyle}>PR Amount</span>
                            <div
                                style={{
                                    ...valueStyle,
                                    color: CRIMSON,
                                    fontSize: "16px",
                                }}
                            >
                                {formatCurrency(
                                    purchaseRequest?.total_amount
                                )}
                            </div>
                        </div>

                        <div className="col-md-4">
                            <span style={labelStyle}>Procurement Method</span>
                            <div style={valueStyle}>
                                {formatMethod(
                                    activity?.procurement_method
                                )}
                            </div>
                        </div>

                        <div className="col-md-4">
                            <span style={labelStyle}>BAC Requirement</span>
                            <div style={valueStyle}>Required</div>
                        </div>

                        <div className="col-md-4">
                            <span style={labelStyle}>Activity Status</span>
                            <span
                                style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: "6px",
                                    padding: "6px 10px",
                                    borderRadius: "20px",
                                    backgroundColor: PURPLE_SOFT,
                                    color: PURPLE,
                                    fontSize: "10px",
                                    fontWeight: 800,
                                    textTransform: "uppercase",
                                    letterSpacing: "0.03em",
                                    fontFamily,
                                }}
                            >
                                <CheckCircle2 size={13} />
                                BAC Processing
                            </span>
                        </div>
                    </div>

                    <div
                        style={{
                            marginTop: "18px",
                            padding: "14px 15px",
                            borderRadius: "11px",
                            backgroundColor: SOFT,
                            border: `1px solid ${BORDER}`,
                        }}
                    >
                        <span style={labelStyle}>Purpose</span>
                        <div
                            style={{
                                color: INK,
                                fontSize: "13.5px",
                                lineHeight: 1.65,
                                fontWeight: 550,
                                fontFamily,
                            }}
                        >
                            {purchaseRequest?.purpose || "-"}
                        </div>
                    </div>
                </div>
            </div>

            {/* RFQ configuration */}
            <div
                className="row g-3"
                style={{ marginBottom: "16px" }}
            >
                <div className="col-lg-8">
                    <div style={cardStyle}>
                        <div
                            style={{
                                padding: "15px 20px",
                                borderBottom: `1px solid ${BORDER}`,
                            }}
                        >
                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "8px",
                                }}
                            >
                                <CalendarClock size={18} color={CRIMSON} />
                                <h5
                                    className="mb-0"
                                    style={{
                                        color: CRIMSON,
                                        fontWeight: 800,
                                        fontSize: "15px",
                                        fontFamily,
                                    }}
                                >
                                    {isCompetitiveBidding ? "Bidding Draft Configuration" : isLimitedSourceBidding ? "Limited Source Bidding Configuration" : isCompetitiveDialogue ? "Competitive Dialogue Configuration" : "RFQ Configuration"}
                                </h5>
                            </div>
                        </div>

                        <div style={{ padding: "20px" }}>
                            <div
                                style={{
                                    padding: "14px 15px",
                                    borderRadius: "11px",
                                    backgroundColor: "#FBFAF9",
                                    border: `1px solid ${BORDER}`,
                                    marginBottom: "18px",
                                }}
                            >
                                <span style={labelStyle}>RFQ Title</span>
                                <div
                                    style={{
                                        color: INK,
                                        fontSize: "15px",
                                        fontWeight: 750,
                                        fontFamily,
                                    }}
                                >
                                    RFQ - {purchaseRequest?.pr_number || "-"}
                                </div>
                                <div
                                    style={{
                                        marginTop: "4px",
                                        color: MUTED,
                                        fontSize: "12px",
                                        lineHeight: 1.5,
                                        fontFamily,
                                    }}
                                >
                                    The RFQ title and description are generated
                                    from the approved Purchase Request.
                                </div>
                            </div>

                            <label
                                htmlFor="closingDate"
                                style={labelStyle}
                            >
                                Closing Date & Time
                            </label>

                            <input
                                id="closingDate"
                                type="datetime-local"
                                className="form-control"
                                value={closingDate}
                                min={getMinClosingDate()}
                                onChange={(e) => {
                                    setClosingDate(e.target.value);
                                    setError("");
                                }}
                                disabled={!canCreate || creating}
                                style={{
                                    height: "46px",
                                    borderRadius: "9px",
                                    borderColor: BORDER,
                                    fontFamily,
                                }}
                            />

                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "flex-start",
                                    gap: "7px",
                                    marginTop: "9px",
                                    color: MUTED,
                                    fontSize: "12px",
                                    lineHeight: 1.5,
                                    fontFamily,
                                }}
                            >
                                <Info size={14} style={{ marginTop: "2px" }} />
                                <span>
                                    Suppliers can submit quotations until this
                                    date and time.
                                </span>
                            </div>

                            {createdRFQ?.closing_date && (
                                <div
                                    style={{
                                        marginTop: "16px",
                                        padding: "11px 13px",
                                        borderRadius: "9px",
                                        backgroundColor: GREEN_SOFT,
                                        border: "1px solid #CBE8D6",
                                        color: "#23663B",
                                        fontSize: "12px",
                                        fontFamily,
                                    }}
                                >
                                    <strong>Closing date:</strong>{" "}
                                    {formatDate(createdRFQ.closing_date)}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="col-lg-4">
                    <div
                        style={{
                            ...cardStyle,
                            height: "100%",
                        }}
                    >
                        <div
                            style={{
                                padding: "15px 18px",
                                borderBottom: `1px solid ${BORDER}`,
                            }}
                        >
                            <h5
                                className="mb-0"
                                style={{
                                    color: CRIMSON,
                                    fontWeight: 800,
                                    fontSize: "15px",
                                    fontFamily,
                                }}
                            >
                                What happens next?
                            </h5>
                        </div>

                        <div style={{ padding: "18px" }}>
                            <div
                                style={{
                                    display: "grid",
                                    gap: "12px",
                                }}
                            >
                                {[
                                    {
                                        icon: FileText,
                                        title: "RFQ Draft",
                                        text: "This step creates the RFQ record only. It is not yet published.",
                                    },
                                    {
                                        icon: Users,
                                        title: "Supplier Invitations",
                                        text: "Next, select verified suppliers who will receive the RFQ.",
                                    },
                                    {
                                        icon: ShieldCheck,
                                        title: "BAC Publication",
                                        text: "BAC will publish the completed RFQ for quotation submission.",
                                    },
                                ].map((item, index) => {
                                    const Icon = item.icon;

                                    return (
                                        <div
                                            key={item.title}
                                            style={{
                                                display: "flex",
                                                alignItems: "flex-start",
                                                gap: "10px",
                                            }}
                                        >
                                            <div
                                                style={{
                                                    width: "28px",
                                                    height: "28px",
                                                    borderRadius: "8px",
                                                    backgroundColor:
                                                        index === 0
                                                            ? "#F8EDED"
                                                            : SOFT,
                                                    color:
                                                        index === 0
                                                            ? CRIMSON
                                                            : MUTED,
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                    flexShrink: 0,
                                                }}
                                            >
                                                <Icon size={14} />
                                            </div>

                                            <div>
                                                <div
                                                    style={{
                                                        color: INK,
                                                        fontSize: "12.5px",
                                                        fontWeight: 750,
                                                        fontFamily,
                                                    }}
                                                >
                                                    {item.title}
                                                </div>
                                                <div
                                                    style={{
                                                        marginTop: "2px",
                                                        color: MUTED,
                                                        fontSize: "11.5px",
                                                        lineHeight: 1.5,
                                                        fontFamily,
                                                    }}
                                                >
                                                    {item.text}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Items */}
            <div style={{ ...cardStyle, marginBottom: "16px" }}>
                <div
                    style={{
                        padding: "15px 20px",
                        borderBottom: `1px solid ${BORDER}`,
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: "10px",
                        flexWrap: "wrap",
                    }}
                >
                    <div>
                        <h5
                            className="mb-0"
                            style={{
                                color: CRIMSON,
                                fontWeight: 800,
                                fontSize: "15px",
                                fontFamily,
                            }}
                        >
                            Procurement Items
                        </h5>
                        <div
                            style={{
                                color: MUTED,
                                fontSize: "12px",
                                marginTop: "3px",
                                fontFamily,
                            }}
                        >
                            These items are carried over from the approved PR.
                        </div>
                    </div>

                    <span
                        style={{
                            padding: "6px 10px",
                            borderRadius: "20px",
                            backgroundColor: SOFT,
                            border: `1px solid ${BORDER}`,
                            color: MUTED,
                            fontSize: "10px",
                            fontWeight: 800,
                            fontFamily,
                        }}
                    >
                        {items.length} {items.length === 1 ? "Item" : "Items"}
                    </span>
                </div>

                <div className="table-responsive">
                    <table className="table align-middle mb-0">
                        <thead>
                            <tr>
                                {[
                                    "Item",
                                    "Specification",
                                    "Qty",
                                    "Unit",
                                    "Unit Cost",
                                    "Total",
                                ].map((heading, index) => (
                                    <th
                                        key={heading}
                                        className={`small text-uppercase ${index === 2
                                            ? "text-center"
                                            : index >= 4
                                                ? "text-end"
                                                : ""
                                            }`}
                                        style={{
                                            backgroundColor: CRIMSON,
                                            color: "#FFFFFF",
                                            padding: "11px 14px",
                                            whiteSpace: "nowrap",
                                        }}
                                    >
                                        {heading}
                                    </th>
                                ))}
                            </tr>
                        </thead>

                        <tbody>
                            {items.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan="6"
                                        className="text-center"
                                        style={{
                                            padding: "40px 18px",
                                            color: MUTED,
                                            fontFamily,
                                        }}
                                    >
                                        No procurement items found.
                                    </td>
                                </tr>
                            ) : (
                                items.map((item) => (
                                    <tr key={item.id}>
                                        <td
                                            style={{
                                                padding: "12px 14px",
                                                fontWeight: 700,
                                                color: INK,
                                                minWidth: "180px",
                                                fontFamily,
                                            }}
                                        >
                                            {item.item_name || "-"}
                                        </td>
                                        <td
                                            style={{
                                                padding: "12px 14px",
                                                color: "#4A4A4A",
                                                fontSize: "12px",
                                                minWidth: "220px",
                                                lineHeight: 1.45,
                                                fontFamily,
                                            }}
                                        >
                                            {item.specification || "-"}
                                        </td>
                                        <td
                                            className="text-center"
                                            style={{
                                                padding: "12px 14px",
                                                fontFamily,
                                            }}
                                        >
                                            {item.quantity ?? "-"}
                                        </td>
                                        <td
                                            style={{
                                                padding: "12px 14px",
                                                fontFamily,
                                            }}
                                        >
                                            {item.unit || "-"}
                                        </td>
                                        <td
                                            className="text-end"
                                            style={{
                                                padding: "12px 14px",
                                                whiteSpace: "nowrap",
                                                fontFamily,
                                            }}
                                        >
                                            {formatCurrency(item.unit_cost)}
                                        </td>
                                        <td
                                            className="text-end"
                                            style={{
                                                padding: "12px 14px",
                                                whiteSpace: "nowrap",
                                                fontWeight: 750,
                                                fontFamily,
                                            }}
                                        >
                                            {formatCurrency(item.line_total)}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>

                        <tfoot>
                            <tr>
                                <td
                                    colSpan="5"
                                    className="text-end"
                                    style={{
                                        padding: "15px 18px",
                                        fontWeight: 800,
                                        fontFamily,
                                    }}
                                >
                                    Grand Total
                                </td>
                                <td
                                    className="text-end"
                                    style={{
                                        padding: "15px 18px",
                                        fontWeight: 850,
                                        color: CRIMSON,
                                        fontSize: "16px",
                                        whiteSpace: "nowrap",
                                        fontFamily,
                                    }}
                                >
                                    {formatCurrency(grandTotal)}
                                </td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>

            {/* Bottom action */}
            <div
                style={{
                    ...cardStyle,
                    position: "sticky",
                    bottom: "16px",
                    zIndex: 10,
                    boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
                }}
            >
                <div
                    style={{
                        padding: "15px 18px",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: "14px",
                        flexWrap: "wrap",
                    }}
                >
                    <div>
                        {createdRFQ ? (
                            <>
                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "7px",
                                        color: GREEN,
                                        fontWeight: 800,
                                        fontSize: "13px",
                                        fontFamily,
                                    }}
                                >
                                    <CheckCircle2 size={17} />
                                    {isCompetitiveBidding ? "Bidding draft available" : isLimitedSourceBidding ? "Limited Source Bidding draft available" : isCompetitiveDialogue ? "Competitive Dialogue draft available" : "RFQ draft available"}
                                    {createdRFQ?.rfq_number
                                        ? ` · ${createdRFQ.rfq_number}`
                                        : ""}
                                </div>
                                <div
                                    style={{
                                        color: MUTED,
                                        fontSize: "11.5px",
                                        marginTop: "3px",
                                        fontFamily,
                                    }}
                                >
                                    {isCompetitiveBidding
                                        ? "Continue to supplier invitations for this existing bidding draft."
                                        : isLimitedSourceBidding
                                            ? "Continue to invite the selected eligible suppliers for this draft."
                                            : "Continue to supplier invitations for this existing RFQ draft."}
                                </div>
                            </>
                        ) : (
                            <>
                                <div
                                    style={{
                                        color: INK,
                                        fontWeight: 750,
                                        fontSize: "13px",
                                        fontFamily,
                                    }}
                                >
                                    Ready to create the RFQ draft?
                                </div>
                                <div
                                    style={{
                                        color: MUTED,
                                        fontSize: "11.5px",
                                        marginTop: "3px",
                                        fontFamily,
                                    }}
                                >
                                    The RFQ will remain in DRAFT status until BAC
                                    publishes it.
                                </div>
                            </>
                        )}
                    </div>

                    <div
                        style={{
                            display: "flex",
                            gap: "8px",
                            flexWrap: "wrap",
                            justifyContent: "flex-end",
                        }}
                    >
                        {createdRFQ ? (
                            <button
                                type="button"
                                className="btn"
                                onClick={handleContinue}
                                style={{
                                    border: "none",
                                    borderRadius: "9px",
                                    backgroundColor: CRIMSON,
                                    color: "#FFFFFF",
                                    padding: "11px 17px",
                                    fontSize: "13px",
                                    fontWeight: 800,
                                    fontFamily,
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: "8px",
                                }}
                            >
                                <Users size={16} />
                                Continue to Supplier Invitations
                            </button>
                        ) : (
                            <button
                                type="button"
                                className="btn"
                                onClick={handleCreateRFQ}
                                disabled={!isReady || creating}
                                style={{
                                    border: "none",
                                    borderRadius: "9px",
                                    backgroundColor: CRIMSON,
                                    color: "#FFFFFF",
                                    padding: "11px 18px",
                                    fontSize: "13px",
                                    fontWeight: 800,
                                    fontFamily,
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: "8px",
                                    opacity:
                                        !isReady || creating ? 0.6 : 1,
                                    cursor:
                                        !isReady || creating
                                            ? "not-allowed"
                                            : "pointer",
                                }}
                            >
                                {creating ? (
                                    <>
                                        <Loader2
                                            size={16}
                                            style={{
                                                animation:
                                                    "spin 1s linear infinite",
                                            }}
                                        />
                                        Creating RFQ...
                                    </>
                                ) : (
                                    <>
                                        <FileText size={16} />
                                        Create RFQ Draft
                                    </>
                                )}
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {!canCreate && !createdRFQ && (
                <div
                    style={{
                        marginTop: "12px",
                        padding: "11px 13px",
                        borderRadius: "9px",
                        backgroundColor: WARNING_SOFT,
                        border: "1px solid #F0E0AC",
                        color: WARNING,
                        fontSize: "11.5px",
                        lineHeight: 1.5,
                        fontFamily,
                    }}
                >
                    <strong>RFQ creation is currently unavailable.</strong>{" "}
                    This Purchase Request must be approved, use a supported RFQ-based
                    procurement method, require BAC, and be in BAC Processing.
                </div>
            )}

            <style>{`
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }

                @media (max-width: 768px) {
                    .staff-rfq-action {
                        position: static !important;
                    }
                }
            `}</style>
        </ProcurementStaffLayout>
    );
};

export default CreateStaffRFQ;
