import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import ProcurementHeadLayout from "../../../layouts/ProcurementHeadLayout";

import { getAwardedRFQDetails } from "../../../services/procurementService";
import { generatePurchaseOrder } from "../../../services/purchaseOrderService";

const CRIMSON = "#8B0000";
const CRIMSON_DARK = "#6E0000";
const INK = "#1A1A1A";
const MUTED = "#737373";
const BORDER = "#E5E1DC";
const GREEN = "#1E7E34";
const RED = "#B00020";
const BLUE = "#1560BD";
const fontFamily = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-PH", {
        style: "currency",
        currency: "PHP",
    }).format(Number(amount || 0));

const formatDateTime = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleString("en-PH", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
};

const badgeConfig = (status) => {
    switch (status) {
        case "AWARDED":
            return {
                label: "Awarded",
                backgroundColor: "#E6F4EA",
                color: GREEN,
            };
        case "DRAFT":
            return {
                label: "Draft",
                backgroundColor: "#EAEAEA",
                color: "#555555",
            };
        case "ISSUED":
            return {
                label: "Issued",
                backgroundColor: "#E3F0FF",
                color: BLUE,
            };
        case "ACCEPTED":
            return {
                label: "Accepted",
                backgroundColor: "#E6F4EA",
                color: GREEN,
            };
        case "REJECTED":
            return {
                label: "Rejected",
                backgroundColor: "#FDEAEA",
                color: RED,
            };
        default:
            return {
                label: status
                    ? String(status).replaceAll("_", " ")
                    : "-",
                backgroundColor: "#EAEAEA",
                color: "#555555",
            };
    }
};

const Card = ({ title, children, right }) => (
    <div
        style={{
            backgroundColor: "#FFFFFF",
            border: `1px solid ${BORDER}`,
            borderRadius: "14px",
            overflow: "hidden",
            marginBottom: "16px",
        }}
    >
        <div
            className="d-flex justify-content-between align-items-center gap-3 flex-wrap"
            style={{
                padding: "14px 20px",
                borderBottom: `1px solid ${BORDER}`,
            }}
        >
            <div
                className="fw-bold"
                style={{
                    color: CRIMSON,
                    fontSize: "15px",
                }}
            >
                {title}
            </div>

            {right}
        </div>

        <div style={{ padding: "20px" }}>{children}</div>
    </div>
);

const InfoItem = ({ label, value, valueClassName = "" }) => (
    <div>
        <div
            className="small text-muted text-uppercase fw-semibold mb-1"
            style={{ letterSpacing: "0.035em" }}
        >
            {label}
        </div>

        <div
            className={`fw-semibold ${valueClassName}`}
            style={{
                color: INK,
                fontSize: "14px",
                whiteSpace: "pre-wrap",
                overflowWrap: "anywhere",
            }}
        >
            {value || "-"}
        </div>
    </div>
);

const AwardedRFQDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [rfq, setRFQ] = useState(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        loadRFQ();
    }, [id]);

    const loadRFQ = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getAwardedRFQDetails(id);
            setRFQ(response?.data || null);
        } catch (err) {
            console.error(err);
            setError(
                err?.response?.data?.message ||
                "Unable to load awarded RFQ details."
            );
        } finally {
            setLoading(false);
        }
    };

    const awardedQuotation = useMemo(() => {
        if (!rfq) return null;

        const quotationId = rfq?.award?.quotation_id;

        return (
            rfq?.quotations?.find(
                (quotation) =>
                    String(quotation?.quotation_id ?? quotation?.id) ===
                    String(quotationId)
            ) ||
            rfq?.quotations?.find(
                (quotation) => quotation?.status === "AWARDED"
            ) ||
            null
        );
    }, [rfq]);

    const quotedItems = awardedQuotation?.items || [];

    const quotedSubtotal = useMemo(
        () =>
            quotedItems.reduce(
                (sum, item) => sum + Number(item?.line_total || 0),
                0
            ),
        [quotedItems]
    );

    const handleGeneratePO = async () => {
        if (!rfq?.id || rfq.status !== "AWARDED") return;
        if (rfq?.purchase_order?.exists) return;

        const confirmed = window.confirm(
            `Generate a Purchase Order for ${rfq.rfq_number}?\n\nSupplier: ${rfq?.award?.supplier || awardedQuotation?.company_name || "-"
            }\nAwarded Amount: ${formatCurrency(
                rfq?.award?.amount || 0
            )}\n\nThe PO will be created as a DRAFT for review.`
        );

        if (!confirmed) return;

        try {
            setActionLoading(true);
            setError("");
            setSuccess("");

            const response = await generatePurchaseOrder(rfq.id);
            const generatedPO = response?.data;

            if (generatedPO?.id) {
                navigate(`/head/po/${generatedPO.id}`);
                return;
            }

            await loadRFQ();

            setSuccess(
                response?.message ||
                "Purchase Order generated successfully."
            );
        } catch (err) {
            console.error(err);
            setError(
                err?.response?.data?.message ||
                "Unable to generate Purchase Order."
            );
        } finally {
            setActionLoading(false);
        }
    };

    if (loading) {
        return (
            <ProcurementHeadLayout>
                <div
                    className="text-center py-5"
                    style={{ fontFamily }}
                >
                    <div
                        className="spinner-border"
                        style={{ color: CRIMSON }}
                    />
                </div>
            </ProcurementHeadLayout>
        );
    }

    if (!rfq) {
        return (
            <ProcurementHeadLayout>
                <div style={{ fontFamily }}>
                    <button
                        type="button"
                        className="btn btn-sm mb-4"
                        onClick={() => navigate("/head/awarded")}
                        style={{
                            border: `1px solid ${BORDER}`,
                            backgroundColor: "#FFFFFF",
                            color: CRIMSON,
                            fontWeight: 600,
                        }}
                    >
                        ← Back to Awarded RFQs
                    </button>

                    <div className="alert alert-danger mb-0">
                        {error || "Awarded RFQ not found."}
                    </div>
                </div>
            </ProcurementHeadLayout>
        );
    }

    const status = badgeConfig(rfq.status);
    const award = rfq?.award || {};
    const purchaseOrder = rfq?.purchase_order || {};
    const purchaseRequest = rfq?.purchase_request || {};

    return (
        <ProcurementHeadLayout>
            <div style={{ fontFamily }}>
                <div className="d-flex align-items-center gap-3 mb-4">
                    <button
                        type="button"
                        onClick={() => navigate("/head/awarded")}
                        aria-label="Back to awarded RFQs"
                        style={{
                            backgroundColor: "#FFFFFF",
                            border: "1px solid #D1D5DB",
                            borderRadius: "7px",
                            width: "36px",
                            height: "36px",
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: CRIMSON,
                            cursor: "pointer",
                            flexShrink: 0,
                        }}
                    >
                        ←
                    </button>

                    <div>
                        <h4
                            className="mb-1 fw-bold"
                            style={{
                                color: INK,
                                fontSize: "1.4rem",
                            }}
                        >
                            Awarded RFQ Details
                        </h4>

                        <p className="mb-0 text-muted small">
                            Review the approved supplier award and continue to
                            Purchase Order generation.
                        </p>
                    </div>
                </div>

                {error && (
                    <div className="alert alert-danger">{error}</div>
                )}

                {success && (
                    <div className="alert alert-success">{success}</div>
                )}

                {/* Header */}
                <div
                    style={{
                        backgroundColor: "#FFFFFF",
                        border: `1px solid ${BORDER}`,
                        borderRadius: "14px",
                        padding: "20px 22px",
                        marginBottom: "16px",
                    }}
                >
                    <div className="d-flex justify-content-between align-items-start gap-3 flex-wrap">
                        <div>
                            <div className="d-flex align-items-center gap-2 mb-2 flex-wrap">
                                <h4
                                    className="mb-0 fw-bold"
                                    style={{ color: INK }}
                                >
                                    {rfq.rfq_number}
                                </h4>

                                <span
                                    className="badge rounded-pill px-3 py-2"
                                    style={{
                                        backgroundColor:
                                            status.backgroundColor,
                                        color: status.color,
                                        fontWeight: 600,
                                        fontSize: "0.73rem",
                                    }}
                                >
                                    {status.label}
                                </span>
                            </div>

                            <div
                                className="fw-semibold"
                                style={{
                                    color: INK,
                                    fontSize: "1.02rem",
                                }}
                            >
                                {rfq.title || "Untitled RFQ"}
                            </div>

                            {rfq.description && (
                                <div
                                    className="text-muted small mt-2"
                                    style={{
                                        maxWidth: "900px",
                                        whiteSpace: "pre-wrap",
                                    }}
                                >
                                    {rfq.description}
                                </div>
                            )}
                        </div>

                        <div className="text-start text-lg-end">
                            <div className="small text-muted text-uppercase fw-semibold">
                                Awarded Amount
                            </div>

                            <div
                                className="fw-bold"
                                style={{
                                    color: CRIMSON,
                                    fontSize: "1.5rem",
                                }}
                            >
                                {formatCurrency(award?.amount || 0)}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Procurement + Award */}
                <div className="row g-3">
                    <div className="col-lg-6">
                        <Card title="Procurement Information">
                            <div className="row g-4">
                                <div className="col-sm-6">
                                    <InfoItem
                                        label="Purchase Request"
                                        value={
                                            purchaseRequest?.pr_number
                                        }
                                    />
                                </div>

                                <div className="col-sm-6">
                                    <InfoItem
                                        label="Department"
                                        value={
                                            purchaseRequest?.department_name
                                        }
                                    />
                                </div>

                                <div className="col-12">
                                    <InfoItem
                                        label="Purpose"
                                        value={
                                            purchaseRequest?.purpose
                                        }
                                    />
                                </div>

                                <div className="col-sm-6">
                                    <InfoItem
                                        label="RFQ Published"
                                        value={formatDateTime(
                                            rfq?.published_at
                                        )}
                                    />
                                </div>

                                <div className="col-sm-6">
                                    <InfoItem
                                        label="RFQ Closing"
                                        value={formatDateTime(
                                            rfq?.closing_date
                                        )}
                                    />
                                </div>

                                <div className="col-sm-6">
                                    <InfoItem
                                        label="Supplier Count"
                                        value={rfq?.summary?.supplier_count}
                                    />
                                </div>

                                <div className="col-sm-6">
                                    <InfoItem
                                        label="Quotation Count"
                                        value={rfq?.summary?.quotation_count}
                                    />
                                </div>
                            </div>
                        </Card>
                    </div>

                    <div className="col-lg-6">
                        <Card
                            title="Approved Award"
                            right={
                                <span
                                    className="badge rounded-pill px-3 py-2"
                                    style={{
                                        backgroundColor: "#E6F4EA",
                                        color: GREEN,
                                        fontWeight: 600,
                                    }}
                                >
                                    Approved
                                </span>
                            }
                        >
                            <div className="row g-4">
                                <div className="col-12">
                                    <InfoItem
                                        label="Awarded Supplier"
                                        value={award?.supplier}
                                        valueClassName="fs-5"
                                    />
                                </div>

                                <div className="col-sm-6">
                                    <InfoItem
                                        label="Approved By"
                                        value={award?.approved_by}
                                    />
                                </div>

                                <div className="col-sm-6">
                                    <InfoItem
                                        label="Approved Date"
                                        value={formatDateTime(
                                            award?.awarded_at
                                        )}
                                    />
                                </div>

                                <div className="col-12">
                                    <InfoItem
                                        label="Approval Remarks"
                                        value={
                                            award?.approval_remarks ||
                                            "No approval remarks provided."
                                        }
                                    />
                                </div>
                            </div>
                        </Card>
                    </div>
                </div>

                {/* Recommendation */}
                <Card
                    title="BAC Recommendation"
                    right={
                        rfq?.recommendation?.status && (
                            <span
                                className="badge rounded-pill px-3 py-2"
                                style={{
                                    backgroundColor: "#E3F0FF",
                                    color: BLUE,
                                    fontWeight: 600,
                                }}
                            >
                                {String(
                                    rfq.recommendation.status
                                ).replaceAll("_", " ")}
                            </span>
                        )
                    }
                >
                    {rfq?.recommendation ? (
                        <div className="row g-4">
                            <div className="col-lg-4">
                                <InfoItem
                                    label="Recommended Supplier"
                                    value={rfq.recommendation.supplier}
                                />
                            </div>

                            <div className="col-lg-4">
                                <InfoItem
                                    label="Recommended Amount"
                                    value={formatCurrency(
                                        rfq.recommendation.amount
                                    )}
                                />
                            </div>

                            <div className="col-lg-4">
                                <InfoItem
                                    label="Recommended By"
                                    value={rfq.recommendation.recommended_by}
                                />
                            </div>

                            <div className="col-lg-4">
                                <InfoItem
                                    label="Recommended Date"
                                    value={formatDateTime(
                                        rfq.recommendation.recommended_at
                                    )}
                                />
                            </div>

                            <div className="col-12">
                                <InfoItem
                                    label="Evaluation Summary"
                                    value={
                                        rfq.recommendation
                                            .evaluation_summary ||
                                        "No evaluation summary provided."
                                    }
                                />
                            </div>

                            <div className="col-12">
                                <InfoItem
                                    label="Recommendation Remarks"
                                    value={
                                        rfq.recommendation
                                            .recommendation_remarks ||
                                        "No recommendation remarks provided."
                                    }
                                />
                            </div>
                        </div>
                    ) : (
                        <div className="text-muted">
                            No BAC recommendation details are available.
                        </div>
                    )}
                </Card>

                {/* Awarded quotation */}
                <Card
                    title="Awarded Supplier Quotation"
                    right={
                        awardedQuotation?.file_url && (
                            <a
                                href={awardedQuotation.file_url}
                                target="_blank"
                                rel="noreferrer"
                                className="btn btn-sm"
                                style={{
                                    backgroundColor: "#FFFFFF",
                                    color: CRIMSON,
                                    border: `1px solid ${CRIMSON}`,
                                    borderRadius: "7px",
                                    fontWeight: 600,
                                }}
                            >
                                View Quotation
                            </a>
                        )
                    }
                >
                    {!awardedQuotation ? (
                        <div className="text-muted">
                            The awarded quotation details are not available
                            in this response.
                        </div>
                    ) : (
                        <>
                            <div className="row g-4 mb-4">
                                <div className="col-lg-4">
                                    <InfoItem
                                        label="Supplier"
                                        value={awardedQuotation.company_name}
                                        valueClassName="fs-5"
                                    />
                                </div>

                                <div className="col-lg-4">
                                    <InfoItem
                                        label="Contact Person"
                                        value={
                                            awardedQuotation.contact_person
                                        }
                                    />
                                </div>

                                <div className="col-lg-4">
                                    <InfoItem
                                        label="Supplier Email"
                                        value={awardedQuotation.email}
                                    />
                                </div>

                                <div className="col-lg-4">
                                    <InfoItem
                                        label="Quotation Total"
                                        value={formatCurrency(
                                            awardedQuotation.total_amount
                                        )}
                                    />
                                </div>

                                <div className="col-lg-4">
                                    <InfoItem
                                        label="Submitted"
                                        value={formatDateTime(
                                            awardedQuotation.submitted_at
                                        )}
                                    />
                                </div>

                                <div className="col-lg-4">
                                    <InfoItem
                                        label="Quotation Status"
                                        value={
                                            String(
                                                awardedQuotation.status || "-"
                                            ).replaceAll("_", " ")
                                        }
                                    />
                                </div>

                                <div className="col-12">
                                    <InfoItem
                                        label="Supplier Remarks"
                                        value={
                                            awardedQuotation.remarks ||
                                            "No supplier remarks provided."
                                        }
                                    />
                                </div>
                            </div>

                            <div
                                className="table-responsive"
                                style={{
                                    border: `1px solid ${BORDER}`,
                                    borderRadius: "10px",
                                }}
                            >
                                <table
                                    className="table align-middle mb-0"
                                    style={{ minWidth: "950px" }}
                                >
                                    <thead>
                                        <tr
                                            style={{
                                                backgroundColor: CRIMSON,
                                            }}
                                        >
                                            <th className="text-white small py-3 ps-3">
                                                #
                                            </th>
                                            <th className="text-white small py-3">
                                                Requested Item
                                            </th>
                                            <th className="text-white small py-3">
                                                Quoted Product
                                            </th>
                                            <th className="text-white small py-3">
                                                Quoted Specifications
                                            </th>
                                            <th className="text-white small py-3 text-center">
                                                Qty
                                            </th>
                                            <th className="text-white small py-3 text-center">
                                                Unit
                                            </th>
                                            <th className="text-white small py-3 text-end">
                                                Unit Price
                                            </th>
                                            <th className="text-white small py-3 text-end pe-3">
                                                Line Total
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {quotedItems.length > 0 ? (
                                            quotedItems.map((item, index) => (
                                                <tr
                                                    key={
                                                        item?.id ||
                                                        item?.pr_item_id ||
                                                        index
                                                    }
                                                >
                                                    <td className="ps-3">
                                                        {index + 1}
                                                    </td>

                                                    <td>
                                                        <div className="fw-semibold">
                                                            {item?.requested_item ||
                                                                "-"}
                                                        </div>

                                                        <div className="small text-muted mt-1">
                                                            {item?.requested_specification ||
                                                                "-"}
                                                        </div>
                                                    </td>

                                                    <td className="fw-semibold">
                                                        {item?.item_name || "-"}
                                                    </td>

                                                    <td>
                                                        {item?.specifications ||
                                                            "-"}
                                                    </td>

                                                    <td className="text-center">
                                                        {item?.quantity || "-"}
                                                    </td>

                                                    <td className="text-center">
                                                        {item?.unit || "-"}
                                                    </td>

                                                    <td className="text-end">
                                                        {formatCurrency(
                                                            item?.unit_price
                                                        )}
                                                    </td>

                                                    <td className="text-end fw-semibold pe-3">
                                                        {formatCurrency(
                                                            item?.line_total
                                                        )}
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td
                                                    colSpan="8"
                                                    className="text-center py-4 text-muted"
                                                >
                                                    No quotation items found.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>

                                    <tfoot>
                                        <tr>
                                            <td
                                                colSpan="7"
                                                className="text-end fw-bold py-3"
                                            >
                                                Quotation Total
                                            </td>
                                            <td className="text-end fw-bold pe-3 py-3">
                                                {formatCurrency(
                                                    awardedQuotation.total_amount ||
                                                    quotedSubtotal
                                                )}
                                            </td>
                                        </tr>
                                    </tfoot>
                                </table>
                            </div>
                        </>
                    )}
                </Card>

                {/* Purchase Order */}
                <Card
                    title="Purchase Order"
                    right={
                        purchaseOrder?.exists ? (
                            <span
                                className="badge rounded-pill px-3 py-2"
                                style={{
                                    backgroundColor: badgeConfig(
                                        purchaseOrder.status
                                    ).backgroundColor,
                                    color: badgeConfig(
                                        purchaseOrder.status
                                    ).color,
                                    fontWeight: 600,
                                }}
                            >
                                {badgeConfig(
                                    purchaseOrder.status
                                ).label}
                            </span>
                        ) : null
                    }
                >
                    {purchaseOrder?.exists ? (
                        <div className="row g-4 align-items-end">
                            <div className="col-lg-8">
                                <div className="row g-4">
                                    <div className="col-sm-4">
                                        <InfoItem
                                            label="PO Number"
                                            value={purchaseOrder.po_number}
                                        />
                                    </div>

                                    <div className="col-sm-4">
                                        <InfoItem
                                            label="PO Status"
                                            value={String(
                                                purchaseOrder.status || "-"
                                            ).replaceAll("_", " ")}
                                        />
                                    </div>

                                    <div className="col-sm-4">
                                        <InfoItem
                                            label="Awarded Amount"
                                            value={formatCurrency(
                                                award?.amount
                                            )}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="col-lg-4 text-lg-end">
                                <Link
                                    to={`/head/po/${purchaseOrder.id}`}
                                    className="btn"
                                    style={{
                                        backgroundColor: CRIMSON,
                                        color: "#FFFFFF",
                                        border: "none",
                                        borderRadius: "8px",
                                        fontWeight: 700,
                                        minWidth: "170px",
                                    }}
                                >
                                    Open Purchase Order
                                </Link>
                            </div>
                        </div>
                    ) : (
                        <div className="d-flex flex-column flex-lg-row justify-content-between align-items-start gap-4">
                            <div>
                                <div
                                    className="fw-semibold mb-1"
                                    style={{ color: INK }}
                                >
                                    No Purchase Order has been generated yet.
                                </div>

                                <div className="small text-muted">
                                    The approved award is ready for PO
                                    generation. The generated PO will start
                                    in DRAFT status for review.
                                </div>
                            </div>

                            <button
                                type="button"
                                className="btn"
                                onClick={handleGeneratePO}
                                disabled={actionLoading}
                                style={{
                                    backgroundColor: actionLoading
                                        ? "#C9A0A4"
                                        : CRIMSON,
                                    color: "#FFFFFF",
                                    border: "none",
                                    borderRadius: "8px",
                                    fontWeight: 700,
                                    minWidth: "190px",
                                }}
                            >
                                {actionLoading
                                    ? "Generating..."
                                    : "Generate Purchase Order"}
                            </button>
                        </div>
                    )}
                </Card>

                <div className="d-flex justify-content-between flex-wrap gap-2">
                    <Link
                        to="/head/awarded"
                        className="btn btn-outline-secondary"
                    >
                        Back to Awarded RFQs
                    </Link>

                    {purchaseOrder?.exists && (
                        <Link
                            to={`/head/po/${purchaseOrder.id}`}
                            className="btn"
                            style={{
                                backgroundColor: CRIMSON_DARK,
                                color: "#FFFFFF",
                                border: "none",
                                borderRadius: "8px",
                                fontWeight: 700,
                            }}
                        >
                            Continue to Purchase Order
                        </Link>
                    )}
                </div>
            </div>
        </ProcurementHeadLayout>
    );
};

export default AwardedRFQDetails;
