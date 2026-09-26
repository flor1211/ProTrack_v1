import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import ProcurementLayout from "../../../layouts/ProcurementStaffLayout";

import PPMPItemReviewModal from "../../../components/planning/ppmp/PPMPItemReviewModal";
import AssignStandardizedItemModal from "../../../components/planning/ppmp/AssignStandardizedItemModal";

import {
    getPPMPDetailsProcurement,
    assignStandardizedItem,
    getStandardizedItems,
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

    const [showItemReviewModal, setShowItemReviewModal] = useState(false);
    const [selectedReviewItem, setSelectedReviewItem] = useState(null);

    const [showAssignModal, setShowAssignModal] = useState(false);
    const [assignLoading, setAssignLoading] = useState(false);

    const [standardizedItems, setStandardizedItems] = useState([]);

    const [currentPage, setCurrentPage] = useState(1);

    const pageSize = 10;


    useEffect(() => {
        loadPPMP();
        loadStandardizedItems();
    }, [id]);


    const loadPPMP = async () => {

        try {
            setLoading(true);
            setError("");

            const response = await getPPMPDetailsProcurement(id);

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
                "Failed to load PPMP details."
            );
        } finally {
            setLoading(false);
        }

    };

    const loadStandardizedItems = async () => {
        try {
            const response = await getStandardizedItems();
            setStandardizedItems(
                response?.data?.data || []
            );

        } catch (error) {

            console.error(
                "Failed to load standardized items:",
                error
            );

        }
    };


    // ========================================================
    // HELPERS
    // ========================================================

    const getItemStatusStyle = (status) => {

        return (
            itemStatusStyles[status] || {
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

    const handleReviewItem = (item) => {
        setSelectedReviewItem(item);
        setShowItemReviewModal(true);
    };

    const handleCloseReviewModal = () => {
        setShowItemReviewModal(false);
        setSelectedReviewItem(null);
    };

    const handleOpenAssignModal = (item) => {
        setSelectedReviewItem(item);
        setShowAssignModal(true);
    };

    const handleCloseAssignModal = () => {
        if (assignLoading) return;

        setShowAssignModal(false);
        setSelectedReviewItem(null);
    };

    const handleAssignStandardizedItem = async (data) => {

        if (!selectedReviewItem) {
            return;
        }

        try {
            setAssignLoading(true);

            await assignStandardizedItem(selectedReviewItem.id, data);

            setShowAssignModal(false);
            setSelectedReviewItem(null);

            await loadPPMP();

        } catch (error) {
            console.error(
                "Failed to assign standardized item:",
                error
            );
        } finally {
            setAssignLoading(false);
        }
    };

    // PAGINATION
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
    )

    const visibleItems = items.slice(
        (safePage - 1) * pageSize,
        safePage * pageSize
    );


    // SUMMARY COUNTS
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

    const typeBadge = getPPMPTypeStyle(
        ppmp?.ppmp_type
    );

    if (loading) {

        return (

            <ProcurementLayout>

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

            </ProcurementLayout>

        );

    }

    if (error || !ppmp) {

        return (

            <ProcurementLayout>

                <div
                    className="p-4"
                    style={{
                        fontFamily,
                    }}
                >

                    <button
                        type="button"
                        onClick={() => navigate(-1)}
                        className="btn btn-sm mb-4"
                        style={{
                            border:
                                `1px solid ${BORDER}`,
                            color: CRIMSON,
                            backgroundColor: "#fff",
                            fontFamily,
                        }}
                    >
                        ← Back
                    </button>


                    <div
                        className="border rounded p-4 text-center"
                        style={{
                            fontFamily,
                            backgroundColor: "#fff",
                        }}
                    >

                        <div
                            className="fw-bold mb-2"
                            style={{
                                color: CRIMSON,
                                fontSize: "1.1rem",
                            }}
                        >
                            Unable to Load PPMP
                        </div>


                        <div className="text-muted mb-3">
                            {
                                error ||
                                "PPMP details could not be found."
                            }
                        </div>


                        <button
                            type="button"
                            className="btn"
                            onClick={loadPPMP}
                            style={{
                                backgroundColor: CRIMSON,
                                borderColor: CRIMSON,
                                color: "#fff",
                                fontFamily,
                            }}
                        >
                            Try Again
                        </button>

                    </div>

                </div>

            </ProcurementLayout>

        );

    }

    return (

        <ProcurementLayout>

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
                        onClick={() => navigate(-1)}
                        style={{
                            background: "none",
                            border:
                                "1px solid #D1D5DB",
                            borderRadius: 6,
                            width: 34,
                            height: 34,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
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
                                fontSize: "1.4rem",
                                color: "#1F2329",
                            }}
                        >
                            PPMP Management Details
                        </h4>


                        <p
                            className="mb-0 text-muted"
                            style={{
                                fontSize: "0.88rem",
                            }}
                        >
                            View the details and items included
                            in this PPMP.
                        </p>

                    </div>

                </div>



                {/* ====================================================
                    GENERAL INFORMATION
                ===================================================== */}

                <div
                    className="border rounded mb-4"
                >

                    <div
                        className="d-flex align-items-center gap-2 px-3 py-3"
                        style={{
                            backgroundColor: "#ffffff",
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


                        {/* =================================================
                            ROW 1
                        ================================================= */}

                        <div className="row">


                            {/* PPMP Number */}

                            <div className="col-md-3 mb-4">

                                <div
                                    className="text-uppercase small fw-bold mb-1"
                                    style={{
                                        letterSpacing:
                                            "0.5px",
                                        color: MUTED,
                                    }}
                                >
                                    PPMP Number
                                </div>


                                <div
                                    className="fw-bold"
                                    style={{
                                        color: INK,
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
                                        color: MUTED,
                                    }}
                                >
                                    Fiscal Year
                                </div>


                                <div
                                    className="fw-bold"
                                    style={{
                                        color: "#000000",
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
                                        color: MUTED,
                                    }}
                                >
                                    Department
                                </div>


                                <div
                                    className="fw-bold"
                                    style={{
                                        color: "#000000",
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
                                        color: MUTED,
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
                                        fontWeight: 600,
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


                        {/* =================================================
                            ROW 2
                        ================================================= */}

                        <div className="row">


                            {/* Source of Funds */}

                            <div className="col-md-4 mb-4">

                                <div
                                    className="text-uppercase small fw-bold mb-1"
                                    style={{
                                        letterSpacing:
                                            "0.5px",
                                        color: MUTED,
                                    }}
                                >
                                    Source of Funds
                                </div>


                                <div
                                    className="fw-bold"
                                    style={{
                                        color: "#000000",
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
                                        color: MUTED,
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
                                        fontWeight: 600,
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
                                        color: MUTED,
                                    }}
                                >
                                    Total Budget
                                </div>


                                <div
                                    className="fw-bold"
                                    style={{
                                        fontSize:
                                            "1.1rem",
                                        color: INK,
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


                        {/* =================================================
                            ROW 3
                        ================================================= */}

                        <div className="row">


                            {/* Created By */}

                            <div className="col-md-6 mb-3">

                                <div
                                    className="text-uppercase small fw-bold mb-1"
                                    style={{
                                        letterSpacing:
                                            "0.5px",
                                        color: MUTED,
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
                                        color: MUTED,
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
                                    fontWeight: 600,
                                }}
                            >
                                TOTAL ITEMS
                            </div>


                            <div
                                className="fw-bold"
                                style={{
                                    fontSize:
                                        "1.5rem",
                                    color: INK,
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
                                    fontWeight: 600,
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
                                    fontWeight: 600,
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
                                    fontWeight: 600,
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
                    PPMP ITEMS
                ===================================================== */}

                <div className="border rounded">


                    {/* Header */}

                    <div
                        className="d-flex align-items-center justify-content-between px-3 py-3"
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

                        <div>

                            <span className="fw-bold">
                                PPMP Items
                            </span>


                            <div
                                className="text-muted small mt-1"
                                style={{
                                    fontWeight: 400,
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


                    {/* =================================================
                        TABLE
                    ================================================= */}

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


                                                        {item.product && (

                                                            <div
                                                                className="small text-muted mt-1"
                                                            >
                                                                Product
                                                                linked
                                                            </div>

                                                        )}


                                                        {item.requested_product_name &&
                                                            !item.product && (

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
                                                                        "#8A8A8A",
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
                                                        style={{
                                                            minWidth:
                                                                "120px",
                                                        }}
                                                    >

                                                        <span
                                                            className="small"
                                                            style={{
                                                                whiteSpace:
                                                                    "nowrap",
                                                            }}
                                                        >
                                                            {
                                                                getQuarterAllocationText(
                                                                    item
                                                                )
                                                            }
                                                        </span>

                                                    </td>



                                                    {/* STATUS */}

                                                    <td className="text-center">

                                                        <span
                                                            className="badge rounded-pill px-3 py-2"
                                                            style={{
                                                                backgroundColor:
                                                                    itemStatus.bg,
                                                                color:
                                                                    itemStatus.color,
                                                                fontWeight:
                                                                    600,
                                                                fontSize:
                                                                    "0.72rem",
                                                            }}
                                                        >
                                                            {
                                                                itemStatus.label
                                                            }
                                                        </span>

                                                    </td>



                                                    {/* ACTION */}

                                                    <td
                                                        className="text-center pe-3"
                                                    >
                                                        {item.status === "FOR_REVIEW" ? (

                                                            <button
                                                                type="button"
                                                                className="btn btn-sm"
                                                                onClick={() => handleReviewItem(item)}
                                                                style={{
                                                                    backgroundColor: CRIMSON,
                                                                    color: "#FFFFFF",
                                                                    border: "none",
                                                                    borderRadius: "6px",
                                                                    padding: "0.35rem 0.7rem",
                                                                    fontSize: "0.8rem",
                                                                    fontWeight: 600,
                                                                    whiteSpace: "nowrap",
                                                                }}
                                                            >
                                                                Review Item
                                                            </button>

                                                        ) : item.pending_product?.status === "PENDING" ? (

                                                            <span
                                                                className="small"
                                                                style={{
                                                                    color: "#8A6D00",
                                                                    fontWeight: 600,
                                                                    whiteSpace: "nowrap",
                                                                }}
                                                            >
                                                                Product Pending Approval
                                                            </span>

                                                        ) : item.status === "REJECTED" ? (

                                                            <button
                                                                type="button"
                                                                className="btn btn-sm"
                                                                onClick={() => handleOpenAssignModal(item)}
                                                                style={{
                                                                    backgroundColor: "#8B0000",
                                                                    borderColor: "#8B0000",
                                                                    color: "#fff",
                                                                    fontWeight: 600,
                                                                    whiteSpace: "nowrap",
                                                                }}
                                                            >
                                                                Assign Standardized Item
                                                            </button>

                                                        ) : (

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

                <PPMPItemReviewModal
                    show={showItemReviewModal}
                    item={selectedReviewItem}
                    onClose={handleCloseReviewModal}
                    onSuccess={loadPPMP}
                />

                <AssignStandardizedItemModal
                    show={showAssignModal}
                    item={selectedReviewItem}
                    standardizedItems={standardizedItems}
                    loading={assignLoading}
                    onClose={handleCloseAssignModal}
                    onAssign={handleAssignStandardizedItem}
                />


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
                                            index +
                                            1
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
                                                index +
                                                1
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

        </ProcurementLayout>

    );

};


export default PPMPDetails;