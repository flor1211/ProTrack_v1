import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Modal, Form } from "react-bootstrap";

import ProcurementHeadLayout from "../../../layouts/ProcurementHeadLayout";
import EditProductModal from "../../../components/planning/ppmp/EditProductModal";

import {
    getPPMPDetailsHead,
    approveProduct,
    rejectProduct,
} from "../../../services/planningService";

const CRIMSON = "#8B0000";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";

const fontFamily = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

const itemStatusStyles = {
    READY: {
        bg: "#E6F4EA",
        color: "#1E7E34",
        label: "Ready",
    },

    FOR_REVIEW: {
        bg: "#FFF3CD",
        color: "#8A6D00",
        label: "For Review",
    },

    REJECTED: {
        bg: "#FBE7E7",
        color: "#8B0000",
        label: "Rejected",
    },
};

const productStatusStyles = {
    APPROVED: {
        bg: "#E6F4EA",
        color: "#1E7E34",
        label: "Approved",
    },

    PENDING: {
        bg: "#FFF3CD",
        color: "#8A6D00",
        label: "Pending",
    },

    REJECTED: {
        bg: "#FBE7E7",
        color: "#8B0000",
        label: "Rejected",
    },
};

const ppmpTypeStyles = {
    REGULAR: {
        bg: "#E7F1FF",
        color: "#0D6EFD",
        label: "Regular",
    },

    SUPPLEMENTAL: {
        bg: "#F3E8FF",
        color: "#7E22CE",
        label: "Supplemental",
    },
};

const PPMPDetails = () => {

    const { id } = useParams();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [ppmp, setPPMP] = useState(null);
    const [error, setError] = useState("");

    const [currentPage, setCurrentPage] = useState(1);

    const [actionLoading, setActionLoading] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [rejectionReason, setRejectionReason] = useState("");

    const [showEditModal, setShowEditModal] = useState(false);

    const pageSize = 10;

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
                    response?.data?.message ||
                    "Failed to load PPMP details."
                );

                return;
            }

            setPPMP(response?.data?.data || null);

        } catch (err) {
            console.error(
                "Failed to load PPMP details:",
                err
            );

            setError(
                err?.response?.data?.message ||
                err?.response?.data?.detail ||
                "Failed to load PPMP details."
            );

        } finally {
            setLoading(false);
        }
    };

    const getItemStatusStyle = (status) => {
        return (
            itemStatusStyles[status] || {
                bg: "#EAEAEA",
                color: "#555555",
                label: status || "Unknown",
            }
        );
    };

    const getProductStatusStyle = (status) => {
        return (
            productStatusStyles[status] || {
                bg: "#EAEAEA",
                color: "#555555",
                label: status || "Unknown",
            }
        );
    };

    const getPPMPTypeStyle = (type) => {
        return (
            ppmpTypeStyles[type] || {
                bg: "#EAEAEA",
                color: "#555555",
                label: type || "-",
            }
        );
    };

    const formatStatus = (status) => {
        if (!status) {
            return "-";
        }

        return status
            .replaceAll("_", " ")
            .replace(/\b\w/g, (letter) =>
                letter.toUpperCase()
            );
    };

    const formatCurrency = (value) => {
        return Number(value || 0).toLocaleString(
            "en-PH",
            {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
            }
        );
    };

    const formatDate = (value) => {
        if (!value) {
            return "-";
        }

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return "-";
        }

        return date.toLocaleString();
    };

    const getItemName = (item) => {
        return (
            item?.requested_product_name ||
            item?.product_name ||
            item?.product?.name ||
            "-"
        );
    };

    const getItemDescription = (item) => {
        return (
            item?.specification ||
            "-"
        );
    };

    const getItemEstimatedCost = (item) => {
        return (
            item?.estimated_unit_cost ??
            0
        );
    };

    const getItemTotalCost = (item) => {
        return (
            item?.estimated_total_cost ??
            item?.line_total ??
            0
        );
    };

    const getQuarterAllocationText = (item) => {
        if (
            !Array.isArray(
                item?.quarter_allocations
            ) ||
            item.quarter_allocations.length === 0
        ) {
            return "-";
        }

        return item.quarter_allocations
            .map(
                (allocation) =>
                    `${allocation.quarter}: ${allocation.quantity}`
            )
            .join(", ");
    };

    const getRelatedName = (value) => {
        if (!value) {
            return null;
        }

        if (typeof value === "string") {
            return value;
        }

        if (typeof value === "object") {
            return (
                value?.name ||
                value?.code ||
                null
            );
        }

        return null;
    };

    // PRODUCT APPROVAL
    const handleApproveProduct = async (
        product
    ) => {
        if (!product?.id) {
            window.alert(
                "Product ID is missing."
            );
            return;
        }

        const confirmed = window.confirm(
            `Are you sure you want to approve "${product.name}"?`
        );

        if (!confirmed) {
            return;
        }

        try {
            setActionLoading(true);

            await approveProduct(
                product.id
            );

            window.alert(
                "Product approved successfully."
            );

            await loadPPMP();

        } catch (err) {
            console.error(
                "Failed to approve product:",
                err
            );

            const message =
                err?.response?.data?.message ||
                err?.response?.data?.detail ||
                "Failed to approve product.";

            window.alert(message);

        } finally {
            setActionLoading(false);
        }
    };

    const handleOpenRejectModal = (
        product
    ) => {
        setSelectedProduct(product);
        setRejectionReason("");
        setShowRejectModal(true);
    };

    const handleOpenEditModal = (product) => {
        if (!product?.id) {
            window.alert("Product ID is missing.");
            return;
        }

        setSelectedProduct(product);
        setShowEditModal(true);
    };

    const handleCloseEditModal = () => {
        if (actionLoading) {
            return;
        }

        setShowEditModal(false);
        setSelectedProduct(null);
    };

    const items = Array.isArray(ppmp?.items)
        ? ppmp.items
        : [];

    const pageCount = Math.max(
        1,
        Math.ceil(
            items.length / pageSize
        )
    );

    const safePage = Math.min(
        currentPage,
        pageCount
    );

    const visibleItems = items.slice(
        (safePage - 1) * pageSize,
        safePage * pageSize
    );

    const readyCount = items.filter(
        (item) =>
            item.status === "READY"
    ).length;

    const forReviewCount = items.filter(
        (item) =>
            item.status === "FOR_REVIEW"
    ).length;

    const rejectedCount = items.filter(
        (item) =>
            item.status === "REJECTED"
    ).length;

    const pendingProductCount =
        items.filter(
            (item) =>
                item.pending_product?.status ===
                "PENDING"
        ).length;

    const approvedProductCount =
        items.filter(
            (item) =>
                item.status === "READY" &&
                Boolean(item.product)
        ).length;

    const typeBadge =
        getPPMPTypeStyle(
            ppmp?.ppmp_type
        );

    if (loading) {
        return (
            <ProcurementHeadLayout>
                <div
                    className="d-flex justify-content-center align-items-center"
                    style={{
                        minHeight: "400px",
                    }}
                >
                    <div
                        className="spinner-border"
                        style={{
                            color: CRIMSON,
                        }}
                    />
                </div>
            </ProcurementHeadLayout>
        );
    }

    if (error || !ppmp) {
        return (
            <ProcurementHeadLayout>
                <div
                    className="p-4"
                    style={{
                        fontFamily,
                    }}
                >
                    <button
                        type="button"
                        onClick={() =>
                            navigate(-1)
                        }
                        className="btn btn-sm mb-4"
                        style={{
                            border:
                                `1px solid ${BORDER}`,
                            color: CRIMSON,
                            backgroundColor:
                                "#fff",
                            fontFamily,
                        }}
                    >
                        ← Back
                    </button>

                    <div
                        className="border rounded p-4 text-center"
                        style={{
                            fontFamily,
                            backgroundColor:
                                "#fff",
                        }}
                    >
                        <div
                            className="fw-bold mb-2"
                            style={{
                                color: CRIMSON,
                                fontSize:
                                    "1.1rem",
                            }}
                        >
                            Unable to Load PPMP
                        </div>

                        <div className="text-muted mb-3">
                            {error ||
                                "PPMP details could not be found."}
                        </div>

                        <button
                            type="button"
                            className="btn"
                            onClick={
                                loadPPMP
                            }
                            style={{
                                backgroundColor:
                                    CRIMSON,
                                borderColor:
                                    CRIMSON,
                                color: "#fff",
                                fontFamily,
                            }}
                        >
                            Try Again
                        </button>
                    </div>
                </div>
            </ProcurementHeadLayout>
        );
    }

    return (
        <ProcurementHeadLayout>

            <div
                style={{
                    fontFamily,
                }}
            >
                <div
                    className="d-flex align-items-center gap-3 mb-4"
                >

                    <button
                        type="button"
                        onClick={() =>
                            navigate(-1)
                        }
                        style={{
                            background: "none",
                            border:
                                "1px solid #D1D5DB",
                            borderRadius: 6,
                            width: 34,
                            height: 34,
                            display: "flex",
                            alignItems:
                                "center",
                            justifyContent:
                                "center",
                            cursor: "pointer",
                            flexShrink: 0,
                        }}
                        title="Back"
                    >

                        <svg
                            width="10"
                            height="16"
                            viewBox="0 0 10 16"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            <path
                                d="M8 2L2 8L8 14"
                                stroke={CRIMSON}
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>

                    </button>

                    <div>

                        <h4
                            className="mb-0 fw-bold"
                            style={{
                                fontSize:
                                    "1.4rem",
                                color:
                                    "#1F2329",
                            }}
                        >
                            PPMP Management Details
                        </h4>

                        <p
                            className="mb-0 text-muted"
                            style={{
                                fontSize:
                                    "0.88rem",
                            }}
                        >
                            View the details and items included
                            in this PPMP.
                        </p>

                    </div>

                </div>

                <div
                    className="border rounded mb-4"
                >

                    <div
                        className="d-flex align-items-center gap-2 px-3 py-3"
                        style={{
                            backgroundColor:
                                "#ffffff",
                            color: CRIMSON,
                            borderRadius:
                                "0.375rem 0.375rem 0 0",
                            borderBottom:
                                "1px solid #eee",
                        }}
                    >
                        <span className="fw-bold">
                            General Information
                        </span>
                    </div>

                    <div className="p-4">

                        {/* ROW 1 */}

                        <div className="row">

                            {/* PPMP Number */}

                            <div className="col-md-3 mb-4">

                                <div
                                    className="text-uppercase small fw-bold mb-1"
                                    style={{
                                        letterSpacing:
                                            "0.5px",
                                        color:
                                            MUTED,
                                    }}
                                >
                                    PPMP Number
                                </div>

                                <div
                                    className="fw-bold"
                                    style={{
                                        color:
                                            INK,
                                    }}
                                >
                                    {
                                        ppmp.ppmp_number ||
                                        "-"
                                    }
                                </div>

                            </div>

                            {/* Fiscal Year */}

                            <div className="col-md-3 mb-4">

                                <div
                                    className="text-uppercase small fw-bold mb-1"
                                    style={{
                                        letterSpacing:
                                            "0.5px",
                                        color:
                                            MUTED,
                                    }}
                                >
                                    Fiscal Year
                                </div>

                                <div
                                    className="fw-bold"
                                    style={{
                                        color:
                                            "#000000",
                                    }}
                                >
                                    FY{" "}
                                    {
                                        ppmp.fiscal_year ||
                                        "-"
                                    }
                                </div>

                            </div>

                            {/* Department */}

                            <div className="col-md-3 mb-4">

                                <div
                                    className="text-uppercase small fw-bold mb-1"
                                    style={{
                                        letterSpacing:
                                            "0.5px",
                                        color:
                                            MUTED,
                                    }}
                                >
                                    Department
                                </div>

                                <div
                                    className="fw-bold"
                                    style={{
                                        color:
                                            "#000000",
                                    }}
                                >
                                    {
                                        ppmp.department_name ||
                                        "-"
                                    }
                                </div>

                            </div>

                            {/* PPMP Type */}

                            <div className="col-md-3 mb-4">

                                <div
                                    className="text-uppercase small fw-bold mb-1"
                                    style={{
                                        letterSpacing:
                                            "0.5px",
                                        color:
                                            MUTED,
                                    }}
                                >
                                    PPMP Type
                                </div>

                                <span
                                    className="badge rounded-pill px-3 py-2"
                                    style={{
                                        backgroundColor:
                                            typeBadge.bg,
                                        color:
                                            typeBadge.color,
                                        fontWeight:
                                            600,
                                        fontSize:
                                            "0.75rem",
                                    }}
                                >
                                    {
                                        typeBadge.label
                                    }
                                </span>

                            </div>

                        </div>

                        <hr />

                        {/* ROW 2 */}

                        <div className="row">

                            {/* Source of Funds */}

                            <div className="col-md-4 mb-4">

                                <div
                                    className="text-uppercase small fw-bold mb-1"
                                    style={{
                                        letterSpacing:
                                            "0.5px",
                                        color:
                                            MUTED,
                                    }}
                                >
                                    Source of Funds
                                </div>

                                <div
                                    className="fw-bold"
                                    style={{
                                        color:
                                            "#000000",
                                    }}
                                >
                                    {
                                        ppmp.source_of_funds ||
                                        "-"
                                    }
                                </div>

                            </div>

                            {/* Status */}

                            <div className="col-md-4 mb-4">

                                <div
                                    className="text-uppercase small fw-bold mb-1"
                                    style={{
                                        letterSpacing:
                                            "0.5px",
                                        color:
                                            MUTED,
                                    }}
                                >
                                    Status
                                </div>

                                <span
                                    className="badge rounded-pill px-3 py-2"
                                    style={{
                                        backgroundColor:
                                            "#EAEAEA",
                                        color:
                                            "#555555",
                                        fontWeight:
                                            600,
                                        fontSize:
                                            "0.75rem",
                                    }}
                                >
                                    {
                                        formatStatus(
                                            ppmp.status
                                        )
                                    }
                                </span>

                            </div>

                            {/* Total Budget */}

                            <div className="col-md-4 mb-4">

                                <div
                                    className="text-uppercase small fw-bold mb-1"
                                    style={{
                                        letterSpacing:
                                            "0.5px",
                                        color:
                                            MUTED,
                                    }}
                                >
                                    Total Budget
                                </div>

                                <div
                                    className="fw-bold"
                                    style={{
                                        fontSize:
                                            "1.1rem",
                                        color:
                                            INK,
                                    }}
                                >
                                    ₱
                                    {
                                        formatCurrency(
                                            ppmp.total_budget
                                        )
                                    }
                                </div>

                            </div>

                        </div>

                        <hr />

                        {/* ROW 3 */}

                        <div className="row">

                            {/* Created By */}

                            <div className="col-md-6 mb-3">

                                <div
                                    className="text-uppercase small fw-bold mb-1"
                                    style={{
                                        letterSpacing:
                                            "0.5px",
                                        color:
                                            MUTED,
                                    }}
                                >
                                    Created By
                                </div>

                                <div
                                    className="fw-bold"
                                    style={{
                                        color:
                                            "#000000",
                                    }}
                                >
                                    {
                                        ppmp.created_by_name ||
                                        "-"
                                    }
                                </div>

                            </div>

                            {/* Date Created */}

                            <div className="col-md-6 mb-3">

                                <div
                                    className="text-uppercase small fw-bold mb-1"
                                    style={{
                                        letterSpacing:
                                            "0.5px",
                                        color:
                                            MUTED,
                                    }}
                                >
                                    Date Created
                                </div>

                                <div
                                    className="fw-bold"
                                    style={{
                                        color:
                                            "#000000",
                                    }}
                                >
                                    {
                                        formatDate(
                                            ppmp.created_at
                                        )
                                    }
                                </div>

                            </div>

                        </div>

                    </div>

                </div>

                {/* ====================================================
                    ITEM SUMMARY
                ===================================================== */}

                <div className="row mb-4">

                    {/* Total */}

                    <div className="col-md-3">

                        <div
                            className="border rounded p-3 h-100"
                        >

                            <div
                                className="small text-muted mb-1"
                                style={{
                                    fontWeight:
                                        600,
                                }}
                            >
                                TOTAL ITEMS
                            </div>

                            <div
                                className="fw-bold"
                                style={{
                                    fontSize:
                                        "1.5rem",
                                    color:
                                        INK,
                                }}
                            >
                                {items.length}
                            </div>

                        </div>

                    </div>

                    {/* For Review */}

                    <div className="col-md-3">

                        <div
                            className="border rounded p-3 h-100"
                        >

                            <div
                                className="small text-muted mb-1"
                                style={{
                                    fontWeight:
                                        600,
                                }}
                            >
                                FOR REVIEW
                            </div>

                            <div
                                className="fw-bold"
                                style={{
                                    fontSize:
                                        "1.5rem",
                                    color:
                                        "#8A6D00",
                                }}
                            >
                                {forReviewCount}
                            </div>

                        </div>

                    </div>

                    {/* Ready */}

                    <div className="col-md-3">

                        <div
                            className="border rounded p-3 h-100"
                        >

                            <div
                                className="small text-muted mb-1"
                                style={{
                                    fontWeight:
                                        600,
                                }}
                            >
                                READY
                            </div>

                            <div
                                className="fw-bold"
                                style={{
                                    fontSize:
                                        "1.5rem",
                                    color:
                                        "#1E7E34",
                                }}
                            >
                                {readyCount}
                            </div>

                        </div>

                    </div>

                    {/* Rejected */}

                    <div className="col-md-3">

                        <div
                            className="border rounded p-3 h-100"
                        >

                            <div
                                className="small text-muted mb-1"
                                style={{
                                    fontWeight:
                                        600,
                                }}
                            >
                                REJECTED
                            </div>

                            <div
                                className="fw-bold"
                                style={{
                                    fontSize:
                                        "1.5rem",
                                    color:
                                        "#8B0000",
                                }}
                            >
                                {rejectedCount}
                            </div>

                        </div>

                    </div>

                </div>

                {/* ====================================================
                    PRODUCT APPROVAL SUMMARY
                ===================================================== */}

                {(pendingProductCount > 0 ||
                    approvedProductCount > 0) && (

                        <div
                            className="border rounded mb-4 p-3"
                            style={{
                                backgroundColor:
                                    "#FFFDF7",
                            }}
                        >

                            <div
                                className="d-flex align-items-center justify-content-between"
                            >

                                <div>

                                    <div
                                        className="fw-bold"
                                        style={{
                                            color:
                                                CRIMSON,
                                        }}
                                    >
                                        Product Approval
                                    </div>

                                    <div
                                        className="small text-muted mt-1"
                                    >
                                        Products created from
                                        PPMP items require
                                        Procurement Head approval.
                                    </div>

                                </div>

                                <div
                                    className="d-flex gap-3"
                                >

                                    <div className="text-center">

                                        <div
                                            className="small text-muted"
                                        >
                                            Pending
                                        </div>

                                        <div
                                            className="fw-bold"
                                            style={{
                                                color:
                                                    "#8A6D00",
                                            }}
                                        >
                                            {
                                                pendingProductCount
                                            }
                                        </div>

                                    </div>

                                    <div className="text-center">

                                        <div
                                            className="small text-muted"
                                        >
                                            Approved
                                        </div>

                                        <div
                                            className="fw-bold"
                                            style={{
                                                color:
                                                    "#1E7E34",
                                            }}
                                        >
                                            {
                                                approvedProductCount
                                            }
                                        </div>

                                    </div>

                                </div>

                            </div>

                        </div>

                    )}

                {/* ====================================================
                    PPMP ITEMS
                ===================================================== */}

                <div className="border rounded">

                    {/* Header */}

                    <div
                        className="d-flex align-items-center justify-content-between px-3 py-3"
                        style={{
                            backgroundColor:
                                "#ffffff",
                            color:
                                CRIMSON,
                            borderRadius:
                                "0.375rem 0.375rem 0 0",
                            borderBottom:
                                "1px solid #eee",
                        }}
                    >

                        <div>

                            <span className="fw-bold">
                                PPMP Items
                            </span>

                            <div
                                className="text-muted small mt-1"
                                style={{
                                    fontWeight:
                                        400,
                                }}
                            >
                                Review items that require
                                procurement validation.
                            </div>

                        </div>

                        <div className="small text-muted">
                            {items.length} item
                            {items.length !== 1
                                ? "s"
                                : ""}
                        </div>

                    </div>

                    {/* TABLE */}

                    <div className="table-responsive">

                        <table
                            className="table align-middle mb-0"
                            style={{
                                fontFamily,
                            }}
                        >

                            <thead>

                                <tr
                                    style={{
                                        backgroundColor:
                                            CRIMSON,
                                    }}
                                >

                                    {/* ITEM */}

                                    <th
                                        className="text-uppercase small fw-semibold py-3 ps-3 text-white"
                                        style={{
                                            backgroundColor:
                                                CRIMSON,
                                            minWidth:
                                                "180px",
                                        }}
                                    >
                                        Item
                                    </th>

                                    {/* SPECIFICATION */}

                                    <th
                                        className="text-uppercase small fw-semibold py-3 text-white"
                                        style={{
                                            backgroundColor:
                                                CRIMSON,
                                            minWidth:
                                                "240px",
                                        }}
                                    >
                                        Specification
                                    </th>

                                    {/* QTY */}

                                    <th
                                        className="text-uppercase small fw-semibold py-3 text-center text-white"
                                        style={{
                                            backgroundColor:
                                                CRIMSON,
                                            whiteSpace:
                                                "nowrap",
                                        }}
                                    >
                                        Qty
                                    </th>

                                    {/* UNIT */}

                                    <th
                                        className="text-uppercase small fw-semibold py-3 text-center text-white"
                                        style={{
                                            backgroundColor:
                                                CRIMSON,
                                            whiteSpace:
                                                "nowrap",
                                        }}
                                    >
                                        Unit
                                    </th>

                                    {/* UNIT COST */}

                                    <th
                                        className="text-uppercase small fw-semibold py-3 text-center text-white"
                                        style={{
                                            backgroundColor:
                                                CRIMSON,
                                            whiteSpace:
                                                "nowrap",
                                        }}
                                    >
                                        Unit Cost
                                    </th>

                                    {/* TOTAL */}

                                    <th
                                        className="text-uppercase small fw-semibold py-3 text-center text-white"
                                        style={{
                                            backgroundColor:
                                                CRIMSON,
                                            whiteSpace:
                                                "nowrap",
                                        }}
                                    >
                                        Total
                                    </th>

                                    {/* QUARTER */}

                                    <th
                                        className="text-uppercase small fw-semibold py-3 text-center text-white"
                                        style={{
                                            backgroundColor:
                                                CRIMSON,
                                            whiteSpace:
                                                "nowrap",
                                        }}
                                    >
                                        Quarter
                                    </th>

                                    {/* STATUS */}

                                    <th
                                        className="text-uppercase small fw-semibold py-3 text-center text-white"
                                        style={{
                                            backgroundColor:
                                                CRIMSON,
                                            whiteSpace:
                                                "nowrap",
                                        }}
                                    >
                                        Status
                                    </th>

                                    {/* ACTION */}

                                    <th
                                        className="text-uppercase small fw-semibold py-3 text-center pe-3 text-white"
                                        style={{
                                            backgroundColor:
                                                CRIMSON,
                                            whiteSpace:
                                                "nowrap",
                                        }}
                                    >
                                        Action
                                    </th>

                                </tr>

                            </thead>

                            <tbody>

                                {visibleItems.length === 0 ? (

                                    <tr>

                                        <td
                                            colSpan="9"
                                            className="text-center py-5 text-muted"
                                        >
                                            No items found.
                                        </td>

                                    </tr>

                                ) : (

                                    visibleItems.map(
                                        (item) => {

                                            const itemStatus =
                                                getItemStatusStyle(
                                                    item.status
                                                );

                                            const rawProduct =
                                                item.product ||
                                                item.pending_product ||
                                                item.product_rejection ||
                                                null;

                                            const product = rawProduct
                                                ? {
                                                    ...rawProduct,
                                                    id:
                                                        rawProduct.id ||
                                                        rawProduct.product_id ||
                                                        null,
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
                                                        rawProduct.procurement_category_name ||
                                                        null,
                                                    item_category:
                                                        rawProduct.item_category ||
                                                        rawProduct.item_category_id ||
                                                        rawProduct.item_category_name ||
                                                        null,
                                                    item_category_name:
                                                        rawProduct.item_category_name ||
                                                        null,
                                                    standardized_item:
                                                        rawProduct.standardized_item ||
                                                        rawProduct.standardized_item_id ||
                                                        rawProduct.standardized_item_name ||
                                                        null,
                                                    standardized_item_name:
                                                        rawProduct.standardized_item_name ||
                                                        null,
                                                    unit:
                                                        rawProduct.unit ||
                                                        item.unit ||
                                                        "",
                                                    status:
                                                        rawProduct.status ||
                                                        null,
                                                    rejection_reason:
                                                        rawProduct.rejection_reason ||
                                                        null,
                                                }
                                                : null;

                                            const productStatus =
                                                product?.status ||
                                                null;

                                            return (

                                                <tr
                                                    key={
                                                        item.id
                                                    }
                                                >

                                                    {/* ITEM */}

                                                    <td
                                                        className="ps-3"
                                                    >

                                                        <div
                                                            className="fw-bold"
                                                            style={{
                                                                color:
                                                                    INK,
                                                            }}
                                                        >
                                                            {
                                                                getItemName(
                                                                    item
                                                                )
                                                            }
                                                        </div>

                                                        {product && (

                                                            <div
                                                                className="small text-muted mt-1"
                                                            >
                                                                Product
                                                                linked
                                                            </div>

                                                        )}

                                                        {item.requested_product_name &&
                                                            !product && (

                                                                <div
                                                                    className="small mt-1"
                                                                    style={{
                                                                        color:
                                                                            "#8A6D00",
                                                                        fontWeight:
                                                                            600,
                                                                    }}
                                                                >
                                                                    New
                                                                    Product
                                                                    Request
                                                                </div>

                                                            )}

                                                    </td>

                                                    {/* SPECIFICATION */}

                                                    <td
                                                        className="text-muted"
                                                        style={{
                                                            maxWidth:
                                                                280,
                                                        }}
                                                    >

                                                        <div
                                                            style={{
                                                                whiteSpace:
                                                                    "normal",
                                                                wordBreak:
                                                                    "break-word",
                                                            }}
                                                        >
                                                            {
                                                                getItemDescription(
                                                                    item
                                                                )
                                                            }
                                                        </div>

                                                        {item.reason && (

                                                            <div
                                                                className="small mt-1"
                                                                style={{
                                                                    color:
                                                                        MUTED,
                                                                }}
                                                            >
                                                                <strong>
                                                                    Purpose:
                                                                </strong>{" "}
                                                                {
                                                                    item.reason
                                                                }
                                                            </div>

                                                        )}

                                                    </td>

                                                    {/* QUANTITY */}

                                                    <td className="text-center">

                                                        {
                                                            item.quantity ??
                                                            "-"
                                                        }

                                                    </td>

                                                    {/* UNIT */}

                                                    <td className="text-center">

                                                        {
                                                            item.unit ||
                                                            "-"
                                                        }

                                                    </td>

                                                    {/* UNIT COST */}

                                                    <td className="text-center">

                                                        ₱
                                                        {
                                                            formatCurrency(
                                                                getItemEstimatedCost(
                                                                    item
                                                                )
                                                            )
                                                        }

                                                    </td>

                                                    {/* TOTAL */}

                                                    <td
                                                        className="text-center fw-semibold"
                                                    >

                                                        ₱
                                                        {
                                                            formatCurrency(
                                                                getItemTotalCost(
                                                                    item
                                                                )
                                                            )
                                                        }

                                                    </td>

                                                    {/* QUARTER */}

                                                    <td
                                                        className="text-center"
                                                        style={{ minWidth: "120px" }}
                                                    >

                                                        <span
                                                            className="small"
                                                            style={{ whiteSpace: "nowrap" }}
                                                        >
                                                            {getQuarterAllocationText(item)}
                                                        </span>

                                                    </td>

                                                    {/* STATUS */}
                                                    <td className="text-center">
                                                        <span
                                                            className="badge rounded-pill px-3 py-2"
                                                            style={{
                                                                backgroundColor: itemStatus.bg,
                                                                color: itemStatus.color,
                                                                fontWeight: 600,
                                                                fontSize: "0.72rem",
                                                            }}
                                                        >
                                                            {itemStatus.label}
                                                        </span>
                                                    </td>

                                                    {/* ACTION */}
                                                    <td className="text-center pe-3">

                                                        {productStatus ===
                                                            "PENDING" ? (

                                                            <div className="d-flex justify-content-center gap-2">
                                                                {/* EDIT */}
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
                                                                        padding: "0.35rem 0.7rem",
                                                                        fontSize: "0.8rem",
                                                                        fontWeight: 600,
                                                                        whiteSpace: "nowrap",
                                                                    }}
                                                                >
                                                                    Edit
                                                                </button>

                                                                {/* APPROVE */}
                                                                <button
                                                                    type="button"
                                                                    className="btn btn-sm"
                                                                    disabled={actionLoading}
                                                                    onClick={() => handleApproveProduct(product)}
                                                                    style={{
                                                                        backgroundColor: "#1E7E34",
                                                                        color: "#FFFFFF",
                                                                        border: "none",
                                                                        borderRadius: "6px",
                                                                        padding: "0.35rem 0.7rem",
                                                                        fontSize: "0.8rem",
                                                                        fontWeight: 600,
                                                                        whiteSpace: "nowrap",
                                                                    }}
                                                                >
                                                                    {actionLoading
                                                                        ? "..."
                                                                        : "Approve"}
                                                                </button>

                                                                {/* REJECT */}
                                                                {/* <button
                                                                    type="button"
                                                                    className="btn btn-sm"
                                                                    disabled={actionLoading}
                                                                    onClick={() => handleOpenRejectModal(product)}
                                                                    style={{
                                                                        backgroundColor: "#FFFFFF",
                                                                        color: CRIMSON,
                                                                        border: `1px solid ${CRIMSON}`,
                                                                        borderRadius: "6px",
                                                                        padding: "0.35rem 0.7rem",
                                                                        fontSize: "0.8rem",
                                                                        fontWeight: 600,
                                                                        whiteSpace: "nowrap",
                                                                    }}
                                                                >
                                                                    Reject
                                                                </button> */}

                                                            </div>

                                                        ) : productStatus ===
                                                            "APPROVED" ? (

                                                            <span
                                                                className="small"
                                                                style={{
                                                                    color: "#1E7E34",
                                                                    fontWeight: 600,
                                                                    whiteSpace: "nowrap",
                                                                }}
                                                            >
                                                                ✓ Product
                                                                Approved
                                                            </span>

                                                        ) : productStatus ===
                                                            "REJECTED" ? (

                                                            <div>
                                                                <span
                                                                    className="small"
                                                                    style={{
                                                                        color: CRIMSON,
                                                                        fontWeight: 600,
                                                                        whiteSpace: "nowrap",
                                                                    }}
                                                                >
                                                                    Product
                                                                    Rejected
                                                                </span>

                                                                {product?.rejection_reason && (
                                                                    <div
                                                                        className="small text-muted mt-1"
                                                                        style={{ maxWidth: "180px" }}
                                                                    >
                                                                        {product.rejection_reason}
                                                                    </div>
                                                                )}
                                                            </div>

                                                        ) : item.status ===
                                                            "READY" ? (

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

                                                        ) : (

                                                            <span
                                                                className="small text-muted"
                                                                style={{ whiteSpace: "nowrap" }}
                                                            >
                                                                No Action
                                                            </span>

                                                        )}

                                                    </td>

                                                </tr>

                                            );

                                        }
                                    )

                                )}

                            </tbody>

                        </table>

                    </div>

                </div>

                <div
                    className="d-flex justify-content-between align-items-center mt-3 mb-4"
                >

                    <span className="small text-muted">

                        Showing{" "}

                        {items.length === 0
                            ? 0
                            : (safePage - 1) *
                            pageSize +
                            1}

                        -

                        {Math.min(
                            safePage *
                            pageSize,
                            items.length
                        )}{" "}

                        of {items.length} items

                    </span>

                    <nav>

                        <ul className="pagination pagination-sm mb-0">

                            {/* PREVIOUS */}

                            <li
                                className={`page-item ${safePage === 1
                                    ? "disabled"
                                    : ""
                                    }`}
                            >

                                <button
                                    type="button"
                                    className="page-link"
                                    onClick={() =>
                                        setCurrentPage(
                                            (prev) =>
                                                Math.max(
                                                    prev -
                                                    1,
                                                    1
                                                )
                                        )
                                    }
                                >
                                    ‹
                                </button>

                            </li>

                            {/* PAGE NUMBERS */}

                            {Array.from(
                                {
                                    length:
                                        pageCount,
                                },
                                (_, index) => (

                                    <li
                                        className={`page-item ${safePage ===
                                            index + 1
                                            ? "active"
                                            : ""
                                            }`}
                                        key={
                                            index + 1
                                        }
                                    >

                                        <button
                                            type="button"
                                            className="page-link"
                                            style={
                                                safePage ===
                                                    index +
                                                    1
                                                    ? {
                                                        backgroundColor:
                                                            CRIMSON,
                                                        borderColor:
                                                            CRIMSON,
                                                    }
                                                    : {}
                                            }
                                            onClick={() =>
                                                setCurrentPage(
                                                    index +
                                                    1
                                                )
                                            }
                                        >
                                            {
                                                index + 1
                                            }
                                        </button>

                                    </li>

                                )
                            )}

                            {/* NEXT */}

                            <li
                                className={`page-item ${safePage ===
                                    pageCount
                                    ? "disabled"
                                    : ""
                                    }`}
                            >

                                <button
                                    type="button"
                                    className="page-link"
                                    onClick={() =>
                                        setCurrentPage(
                                            (prev) =>
                                                Math.min(
                                                    prev +
                                                    1,
                                                    pageCount
                                                )
                                        )
                                    }
                                >
                                    ›
                                </button>

                            </li>

                        </ul>

                    </nav>

                </div>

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