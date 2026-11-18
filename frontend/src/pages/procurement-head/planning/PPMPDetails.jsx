import CompactPageNumbers from '../../../components/CompactPageNumbers.jsx';
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import ProcurementHeadLayout from "../../../layouts/ProcurementHeadLayout";
import EditProductModal from "../../../components/planning/ppmp/EditProductModal";
import BudgetObjectCell from "../../../components/procurement/BudgetObjectCell";

import {
    getPPMPDetailsHead,
    approveProduct,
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

const formatStatus = (status) => {
    if (!status) return "—";

    return status
        .replaceAll("_", " ")
        .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

const formatDate = (value) => {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleString();
};

const getRelatedName = (value) => {
    if (!value) return null;
    if (typeof value === "string") return value;
    if (typeof value === "object") return value?.name || value?.code || null;
    return null;
};

/* ---------- Shared UI ---------- */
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

const SectionHeader = ({ title, right }) => (
    <div
        className="d-flex justify-content-between align-items-center px-3 py-3"
        style={{
            backgroundColor: "#ffffff",
            color: CRIMSON,
            borderRadius: "0.375rem 0.375rem 0 0",
        }}
    >
        <span className="fw-bold">{title}</span>
        {right}
    </div>
);

/* ---------- Status styles ---------- */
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
                color: "#8B0000",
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
            return status || "—";
    }
};

const PPMPDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const { showAlert } = useAlert();

    const [loading, setLoading] = useState(true);
    const [ppmp, setPPMP] = useState(null);
    const [error, setError] = useState("");

    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 10;

    const [actionLoading, setActionLoading] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [showEditModal, setShowEditModal] = useState(false);

    useEffect(() => {
        loadPPMP();
    }, [id]);

    const loadPPMP = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getPPMPDetailsHead(id);

            if (response?.data?.success === false) {
                setError(
                    response?.data?.message || "Failed to load PPMP details."
                );
                return;
            }

            setPPMP(response?.data?.data || null);
        } catch (err) {
            console.error("Failed to load PPMP details:", err);

            setError(
                err?.response?.data?.message ||
                err?.response?.data?.detail ||
                "Failed to load PPMP details."
            );
        } finally {
            setLoading(false);
        }
    };

    /* ---------- Item getters ---------- */
    const getItemName = (item) =>
        item?.requested_product_name ||
        item?.product_name ||
        item?.product?.name ||
        "—";

    /* ---------- Product actions ---------- */
    const handleApproveProduct = async (product) => {
        if (!product?.id) {
            showAlert({
                type: "error",
                title: "An error occurred",
                message: "Product ID is missing.",
            });
            return;
        }

        const confirmed = window.confirm(
            `Are you sure you want to approve "${product.name}"?`
        );

        if (!confirmed) return;

        try {
            setActionLoading(true);

            await approveProduct(product.id);
            await loadPPMP();

            showAlert({
                type: "success",
                title: "Success",
                message: "Product approved successfully.",
            });
        } catch (err) {
            console.error("Failed to approve product:", err);

            showAlert({
                type: "error",
                title: "An error occurred",
                message:
                    err?.response?.data?.message ||
                    err?.response?.data?.detail ||
                    "Failed to approve product.",
            });
        } finally {
            setActionLoading(false);
        }
    };

    const handleOpenEditModal = (product) => {
        if (!product?.id) {
            showAlert({
                type: "error",
                title: "An error occurred",
                message: "Product ID is missing.",
            });
            return;
        }

        setSelectedProduct(product);
        setShowEditModal(true);
    };

    const handleCloseEditModal = () => {
        if (actionLoading) return;

        setShowEditModal(false);
        setSelectedProduct(null);
    };

    /* ---------- Loading / error ---------- */
    if (loading) {
        return (
            <ProcurementHeadLayout>
                <div className="p-5 text-center">
                    <div className="spinner-border" style={{ color: CRIMSON }} />
                </div>
            </ProcurementHeadLayout>
        );
    }

    if (error || !ppmp) {
        return (
            <ProcurementHeadLayout>
                <PageTitle
                    title="Project Procurement Management Plan Details"
                    subtitle="Review and validate department procurement plans."
                    onBack={() => navigate(-1)}
                />

                <div
                    className="border rounded p-4 text-center"
                    style={{ fontFamily, backgroundColor: "#fff" }}
                >
                    <div
                        className="fw-bold mb-2"
                        style={{ color: CRIMSON, fontSize: "1.1rem" }}
                    >
                        Unable to Load PPMP
                    </div>

                    <div className="text-muted mb-3">
                        {error || "PPMP details could not be found."}
                    </div>

                    <button
                        type="button"
                        className="btn"
                        onClick={loadPPMP}
                        style={{
                            backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)",
                            borderColor: CRIMSON,
                            color: "#fff",
                        }}
                    >
                        Try Again
                    </button>
                </div>
            </ProcurementHeadLayout>
        );
    }

    /* ---------- Derived data ---------- */
    const items = Array.isArray(ppmp?.items) ? ppmp.items : [];

    const readyCount = items.filter((i) => i.status === "READY").length;
    const forReviewCount = items.filter((i) => i.status === "FOR_REVIEW").length;
    const rejectedCount = items.filter((i) => i.status === "REJECTED").length;

    const pendingProductCount = items.filter(
        (i) => i.pending_product?.status === "PENDING"
    ).length;

    const approvedProductCount = items.filter(
        (i) => i.status === "READY" && Boolean(i.product)
    ).length;

    const isSupplemental = ppmp.ppmp_type === "SUPPLEMENTAL";

    const remainingBudget = Math.max(
        Number(ppmp.ppmp_budget || 0) - Number(ppmp.total_budget || 0),
        0
    );

    const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
    const safePage = Math.min(currentPage, pageCount);

    const visibleItems = items.slice(
        (safePage - 1) * pageSize,
        safePage * pageSize
    );

    const typeBadgeStyle = {
        backgroundColor: isSupplemental ? "#FFF3CD" : "#FBE7E7",
        color: isSupplemental ? "#8A6D00" : "#8B0000",
        fontWeight: 600,
    };

    const thStyle = { backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)" };

    return (
        <ProcurementHeadLayout>

            {/* =================================================
                HEADER
            ================================================== */}

            <PageTitle
                title="Project Procurement Management Plan Details"
                subtitle="Review and validate department procurement plans."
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
                    <div className="d-flex align-items-center gap-3 flex-wrap">
                        <h3
                            className="mb-0 fw-bold"
                            style={{ fontSize: "1.4rem", color: INK, fontFamily }}
                        >
                            {ppmp.ppmp_number || "—"}
                        </h3>
                    </div>

                    <p
                        className="mb-0 mt-1"
                        style={{ fontSize: "0.88rem", color: MUTED, fontFamily }}
                    >
                        {ppmp.department_name || "Department"} • FY {ppmp.fiscal_year} •{" "}
                        {formatCurrency(ppmp.total_budget)}
                    </p>
                </div>

                <span
                    className="badge rounded-pill px-3 py-2"
                    style={{ ...typeBadgeStyle, fontSize: "0.75rem" }}
                >
                    {isSupplemental ? "Supplemental" : "Regular"}
                </span>
            </div>

            {/* =================================================
                PPMP INFORMATION
            ================================================== */}

            <div className="border rounded mb-4">

                <SectionHeader title="PPMP Information" />

                <div className="px-4 pb-3 pt-2">
                    <div className="row g-4">

                        <InfoField label="PPMP Number">
                            {ppmp.ppmp_number || "—"}
                        </InfoField>

                        <InfoField label="Fiscal Year">
                            FY {ppmp.fiscal_year || "—"}
                        </InfoField>

                        <InfoField label="Department">
                            {ppmp.department_name || "—"}
                        </InfoField>

                        <InfoField label="PPMP Type">
                            <span className="badge" style={typeBadgeStyle}>
                                {isSupplemental ? "Supplemental" : "Regular"}
                            </span>
                        </InfoField>

                        <InfoField label="Source of Funds">
                            {ppmp.source_of_funds || "—"}
                        </InfoField>

                        <InfoField label="Status">
                            <span
                                className="badge"
                                style={{
                                    ...getStatusStyle(ppmp.status),
                                    fontWeight: 600,
                                }}
                            >
                                {formatStatus(ppmp.status)}
                            </span>
                        </InfoField>

                        <InfoField label="PPMP Budget">
                            <span style={{ color: CRIMSON }}>
                                {formatCurrency(ppmp.total_budget)}
                            </span>
                        </InfoField>

                        <InfoField label="Remaining PPMP Budget">
                            <span style={{ color: "#1E7E34" }}>
                                {formatCurrency(remainingBudget)}
                            </span>
                        </InfoField>

                        <InfoField label="Created By" cols="col-md-6">
                            {ppmp.created_by_name || "—"}
                        </InfoField>

                        <InfoField label="Date Created" cols="col-md-6">
                            {formatDate(ppmp.created_at)}
                        </InfoField>

                        {ppmp.project_description && (
                            <InfoField label="Project Description" cols="col-12" plain>
                                {ppmp.project_description}
                            </InfoField>
                        )}

                    </div>
                </div>

            </div>

            {/* =================================================
                PRODUCT APPROVAL
            ================================================== */}

            {(pendingProductCount > 0 || approvedProductCount > 0) && (
                <div className="border rounded mb-4">

                    <SectionHeader title="Product Approval" />

                    <div className="px-3 pb-3 pt-1">
                        <p
                            className="small text-muted mb-3"
                            style={{ fontFamily }}
                        >
                            Products created from PPMP items require Procurement
                            Head approval.
                        </p>

                        <div
                            style={{
                                display: "grid",
                                gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
                                gap: "12px",
                            }}
                        >
                            {[
                                { key: "FOR_REVIEW", label: "Pending", count: pendingProductCount },
                                { key: "READY", label: "Approved", count: approvedProductCount },
                            ].map(({ key, label, count }) => {
                                const tone = getStatusStyle(key);

                                return (
                                    <div
                                        key={label}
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
            )}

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
                            { key: "READY", label: "Ready", count: readyCount },
                            { key: "FOR_REVIEW", label: "For Review", count: forReviewCount },
                            { key: "REJECTED", label: "Rejected", count: rejectedCount },
                        ].map(({ key, label, count }) => {
                            const tone = getStatusStyle(key);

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

                <SectionHeader
                    title="PPMP Items"
                    right={
                        <span className="small text-muted">
                            {items.length} item{items.length !== 1 ? "s" : ""}
                        </span>
                    }
                />

                <div className="table-responsive">

                    <table className="table align-middle mb-0">

                        <thead>
                            <tr style={{ backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)" }}>

                                <th
                                    className="text-uppercase small fw-semibold py-3 ps-3 "
                                    style={thStyle}
                                >
                                    Product
                                </th>

                                <th
                                    className="text-uppercase small fw-semibold py-3 "
                                    style={thStyle}
                                >
                                    Specification
                                </th>

                                <th
                                    className="text-uppercase small fw-semibold py-3 "
                                    style={thStyle}
                                >
                                    Classification
                                </th>

                                <th
                                    className="text-uppercase small fw-semibold py-3 "
                                    style={thStyle}
                                >
                                    Budget Object
                                </th>

                                <th
                                    className="text-uppercase small fw-semibold py-3 text-center "
                                    style={thStyle}
                                >
                                    Qty
                                </th>

                                <th
                                    className="text-uppercase small fw-semibold py-3 text-center "
                                    style={thStyle}
                                >
                                    Unit
                                </th>

                                <th
                                    className="text-uppercase small fw-semibold py-3 text-center "
                                    style={{ ...thStyle, whiteSpace: "nowrap", color: "var(--brand-primary-foreground)" }}
                                >
                                    Unit Cost
                                </th>

                                <th
                                    className="text-uppercase small fw-semibold py-3 text-center "
                                    style={{ ...thStyle, whiteSpace: "nowrap", color: "var(--brand-primary-foreground)" }}
                                >
                                    Total
                                </th>

                                <th
                                    className="text-uppercase small fw-semibold py-3 text-center "
                                    style={thStyle}
                                >
                                    Quarter
                                </th>

                                <th
                                    className="text-uppercase small fw-semibold py-3  text-center"
                                    style={{
                                        ...thStyle,
                                        width: "160px",
                                        whiteSpace: "nowrap",
                                     color: "var(--brand-primary-foreground)",}}
                                >
                                    Status
                                </th>

                                <th
                                    className="text-uppercase small fw-semibold py-3  text-center"
                                    style={{ ...thStyle, width: "190px", color: "var(--brand-primary-foreground)" }}
                                >
                                    Action
                                </th>

                            </tr>
                        </thead>

                        <tbody>

                            {visibleItems.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan="11"
                                        className="text-center py-4 text-muted"
                                    >
                                        No items found.
                                    </td>
                                </tr>
                            ) : (
                                visibleItems.map((item) => {

                                    const rawProduct =
                                        item.product ||
                                        item.pending_product ||
                                        item.product_rejection ||
                                        null;

                                    const product = rawProduct
                                        ? {
                                            ...rawProduct,
                                            id: rawProduct.id || rawProduct.product_id || null,
                                            name:
                                                rawProduct.name ||
                                                rawProduct.product_name ||
                                                item.product_name ||
                                                item.requested_product_name ||
                                                "-",
                                            procurement_category:
                                                rawProduct.procurement_category ||
                                                rawProduct.procurement_category_id ||
                                                rawProduct.procurement_category_name ||
                                                null,
                                            procurement_category_name:
                                                rawProduct.procurement_category_name || null,
                                            item_category:
                                                rawProduct.item_category ||
                                                rawProduct.item_category_id ||
                                                rawProduct.item_category_name ||
                                                null,
                                            item_category_name:
                                                rawProduct.item_category_name || null,
                                            standardized_item:
                                                rawProduct.standardized_item ||
                                                rawProduct.standardized_item_id ||
                                                rawProduct.standardized_item_name ||
                                                null,
                                            standardized_item_name:
                                                rawProduct.standardized_item_name || null,
                                            budget_object_code:
                                                rawProduct.budget_object_code || item.budget_object_code || null,
                                            budget_object_name:
                                                rawProduct.budget_object_name || item.budget_object_name || null,
                                            budget_object_source:
                                                rawProduct.budget_object_source || item.budget_object_source || null,
                                            budget_object_confidence:
                                                rawProduct.budget_object_confidence ?? item.budget_object_confidence ?? null,
                                            budget_object_reasoning:
                                                rawProduct.budget_object_reasoning || item.budget_object_reasoning || "",
                                            budget_object_review_required:
                                                rawProduct.budget_object_review_required ?? item.budget_object_review_required ?? false,
                                            unit: rawProduct.unit || item.unit || "",
                                            status: rawProduct.status || null,
                                            rejection_reason: rawProduct.rejection_reason || null,
                                        }
                                        : null;

                                    const productStatus = product?.status || null;

                                    const isNewProduct =
                                        !item.product && item.requested_product_name;

                                    const procurementCategory =
                                        getRelatedName(item.procurement_category) ||
                                        product?.procurement_category_name ||
                                        "—";

                                    const itemCategory =
                                        getRelatedName(item.item_category) ||
                                        product?.item_category_name ||
                                        "—";

                                    const standardizedItem =
                                        getRelatedName(item.standardized_item) ||
                                        product?.standardized_item_name ||
                                        "—";

                                    return (
                                        <tr key={item.id}>

                                            {/* Product */}
                                            <td className="ps-3">
                                                <div
                                                    className="fw-semibold"
                                                    style={{ color: "#1F2329" }}
                                                >
                                                    {getItemName(item)}
                                                </div>

                                                {isNewProduct && (
                                                    <div
                                                        style={{
                                                            fontSize: "11px",
                                                            color: CRIMSON,
                                                            marginTop: "3px",
                                                        }}
                                                    >
                                                        New product request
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
                                                    {item.specification || "—"}
                                                </div>

                                                {item.reason && (
                                                    <div
                                                        style={{
                                                            marginTop: "5px",
                                                            fontSize: "11px",
                                                            color: "#6B7280",
                                                        }}
                                                    >
                                                        <strong>Purpose:</strong> {item.reason}
                                                    </div>
                                                )}
                                            </td>

                                            {/* Classification */}
                                            <td>
                                                {isNewProduct ? (
                                                    <span
                                                        style={{
                                                            fontSize: "12px",
                                                            color: "#6B7280",
                                                        }}
                                                    >
                                                        Pending classification
                                                    </span>
                                                ) : (
                                                    <div
                                                        style={{
                                                            fontSize: "12px",
                                                            lineHeight: "1.5",
                                                        }}
                                                    >
                                                        <div>
                                                            <strong>Procurement:</strong>{" "}
                                                            {procurementCategory}
                                                        </div>

                                                        <div>
                                                            <strong>Category:</strong>{" "}
                                                            {itemCategory}
                                                        </div>

                                                        <div>
                                                            <strong>Standardized:</strong>{" "}
                                                            {standardizedItem}
                                                        </div>
                                                    </div>
                                                )}
                                            </td>

                                            <td>
                                                <BudgetObjectCell
                                                    code={product?.budget_object_code || item.budget_object_code}
                                                    name={product?.budget_object_name || item.budget_object_name}
                                                    source={product?.budget_object_source || item.budget_object_source}
                                                    confidence={product?.budget_object_confidence ?? item.budget_object_confidence}
                                                    reasoning={product?.budget_object_reasoning || item.budget_object_reasoning}
                                                    reviewRequired={product?.budget_object_review_required ?? item.budget_object_review_required}
                                                    recommendationCode={product?.ai_budget_object_code || item.ai_budget_object_code}
                                                    recommendationName={product?.ai_budget_object_name || item.ai_budget_object_name}
                                                    pendingStatus={product?.standardization_status || item.standardization_status || (item.status === "FOR_REVIEW" ? "PENDING" : null)}
                                                    variant="detailed"
                                                />
                                            </td>

                                            {/* Quantity */}
                                            <td className="text-center">
                                                {item.quantity ?? "—"}
                                            </td>

                                            {/* Unit */}
                                            <td className="text-center">
                                                {item.unit || "—"}
                                            </td>

                                            {/* Unit Cost */}
                                            <td className="text-center">
                                                ₱
                                                {Number(
                                                    item.estimated_unit_cost || 0
                                                ).toLocaleString()}
                                            </td>

                                            {/* Total */}
                                            <td className="fw-bold text-center">
                                                ₱
                                                {Number(
                                                    item.estimated_total_cost ??
                                                    item.line_total ??
                                                    0
                                                ).toLocaleString()}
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
                                                        {item.quarter_allocations.map(
                                                            (allocation) => (
                                                                <span key={allocation.quarter}>
                                                                    <strong>
                                                                        {allocation.quarter}:
                                                                    </strong>{" "}
                                                                    {allocation.quantity}
                                                                </span>
                                                            )
                                                        )}
                                                    </div>
                                                ) : (
                                                    "—"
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
                                            <td>
                                                {productStatus === "PENDING" ? (
                                                    <div className="d-flex justify-content-center align-items-center gap-1">
                                                        <button
                                                            type="button"
                                                            className="btn btn-sm"
                                                            disabled={actionLoading}
                                                            onClick={() => handleOpenEditModal(product)}
                                                            style={{
                                                                backgroundColor: "#FFFFFF",
                                                                color: CRIMSON,
                                                                border: `1px solid ${CRIMSON}`,
                                                                borderRadius: "6px",
                                                                padding: "0.3rem 0.7rem",
                                                                fontSize: "0.8rem",
                                                                fontWeight: 600,
                                                                whiteSpace: "nowrap",
                                                            }}
                                                        >
                                                            Edit
                                                        </button>

                                                        <button
                                                            type="button"
                                                            className="btn btn-sm"
                                                            disabled={actionLoading}
                                                            onClick={() => handleApproveProduct(product)}
                                                            style={{
                                                                backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)",
                                                                color: "#FFFFFF",
                                                                border: `1px solid ${CRIMSON}`,
                                                                borderRadius: "6px",
                                                                padding: "0.3rem 0.7rem",
                                                                fontSize: "0.8rem",
                                                                fontWeight: 600,
                                                                whiteSpace: "nowrap",
                                                            }}
                                                        >
                                                            {actionLoading ? "..." : "Approve"}
                                                        </button>
                                                    </div>
                                                ) : productStatus === "APPROVED" ? (
                                                    <div className="text-center">
                                                        <span
                                                            className="small"
                                                            style={{
                                                                color: "#1E7E34",
                                                                fontWeight: 600,
                                                                whiteSpace: "nowrap",
                                                            }}
                                                        >
                                                            ✓ Product Approved
                                                        </span>
                                                    </div>
                                                ) : productStatus === "REJECTED" ? (
                                                    <div className="text-center">
                                                        <span
                                                            className="small"
                                                            style={{
                                                                color: CRIMSON,
                                                                fontWeight: 600,
                                                                whiteSpace: "nowrap",
                                                            }}
                                                        >
                                                            Product Rejected
                                                        </span>

                                                        {product?.rejection_reason && (
                                                            <div
                                                                className="small text-muted mt-1 mx-auto"
                                                                style={{
                                                                    maxWidth: "180px",
                                                                    fontSize: "11px",
                                                                }}
                                                            >
                                                                {product.rejection_reason}
                                                            </div>
                                                        )}
                                                    </div>
                                                ) : item.status === "READY" ? (
                                                    <div className="text-center">
                                                        <span
                                                            className="small"
                                                            style={{
                                                                color: "#1E7E34",
                                                                fontWeight: 600,
                                                                whiteSpace: "nowrap",
                                                            }}
                                                        >
                                                            ✓ Ready
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <div className="text-center">
                                                        <span
                                                            className="small text-muted"
                                                            style={{ whiteSpace: "nowrap" }}
                                                        >
                                                            No Action
                                                        </span>
                                                    </div>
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

            <div className="d-flex justify-content-between align-items-center mt-3">

                <span className="small text-muted">

                    Showing{" "}

                    {items.length === 0
                        ? 0
                        : (safePage - 1) * pageSize + 1}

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
                                onClick={() =>
                                    setCurrentPage((prev) => Math.max(prev - 1, 1))
                                }
                            >
                                ‹
                            </button>
                        </li>

                        <CompactPageNumbers currentPage={safePage} totalPages={pageCount} onPageChange={setCurrentPage} />

                        <li
                            className={`page-item ${safePage === pageCount ? "disabled" : ""}`}
                        >
                            <button
                                type="button"
                                className="page-link"
                                onClick={() =>
                                    setCurrentPage((prev) =>
                                        Math.min(prev + 1, pageCount)
                                    )
                                }
                            >
                                ›
                            </button>
                        </li>

                    </ul>

                </nav>

            </div>

            <EditProductModal
                show={showEditModal}
                product={selectedProduct}
                onClose={handleCloseEditModal}
                onSaved={async () => {
                    setShowEditModal(false);
                    setSelectedProduct(null);
                    await loadPPMP();
                }}
            />

        </ProcurementHeadLayout>
    );
};

export default PPMPDetails;
