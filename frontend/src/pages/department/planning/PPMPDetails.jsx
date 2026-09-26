import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Pencil, Trash2 } from "lucide-react";

import DepartmentLayout from "../../../layouts/DepartmentLayout";
import PPMPItemModal from "../../../components/department/modals/PPMPItemModal";

import {
    getPPMPDetails,
    deletePPMPItem,
} from "../../../services/planningService";

import { useAlert } from "../../../contexts/useAlert";

const PPMPDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const { showAlert } = useAlert();

    const [loading, setLoading] = useState(true);
    const [ppmp, setPPMP] = useState(null);

    const [showItemModal, setShowItemModal] = useState(false);
    const [selectedItem, setSelectedItem] = useState(null);

    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 10;

    useEffect(() => {
        loadPPMP();
    }, []);

    const loadPPMP = async () => {
        try {
            const response = await getPPMPDetails(id);
            const updatedPPMP = response.data.data;

            setPPMP(updatedPPMP);

            if (selectedItem) {
                const updatedItem = updatedPPMP.items.find(
                    (item) => item.id === selectedItem.id
                );

                if (updatedItem) {
                    setSelectedItem(updatedItem);
                }
            }

            return updatedPPMP;
        } catch (err) {
            console.error(err);

            showAlert({
                type: "failed",
                title: "An error occurred",
                message:
                    "Failed to load PPMP items. Please try again.",
            });
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (item) => {
        setSelectedItem(item);
        setShowItemModal(true);
    };

    const handleAdd = () => {
        setSelectedItem(null);
        setShowItemModal(true);
    };

    const handleDelete = async (itemId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this item?"
        );

        if (!confirmed) return;

        try {
            await deletePPMPItem(itemId);

            await loadPPMP();

            showAlert({
                type: "success",
                title: "Success",
                message:
                    "PPMP item deleted successfully.",
            });
        } catch (err) {
            console.error(err);

            showAlert({
                type: "failed",
                title: "An error occurred",
                message:
                    "Failed to delete item. Please try again.",
            });
        }
    };

    /*
     * ---------------------------------------------------------
     * STATUS STYLES
     * ---------------------------------------------------------
     */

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

    /*
     * ---------------------------------------------------------
     * LOADING
     * ---------------------------------------------------------
     */

    if (loading) {
        return (
            <DepartmentLayout>
                <div className="p-5 text-center">
                    <div
                        className="spinner-border"
                        style={{ color: "#8B0000" }}
                    />
                </div>
            </DepartmentLayout>
        );
    }

    if (!ppmp) {
        return (
            <DepartmentLayout>
                <div className="p-5 text-center text-muted">
                    PPMP not found.
                </div>
            </DepartmentLayout>
        );
    }

    /*
     * ---------------------------------------------------------
     * ITEM COUNTS
     * ---------------------------------------------------------
     */

    const totalItems = ppmp.items.length;

    const readyItems = ppmp.items.filter(
        (item) => item.status === "READY"
    ).length;

    const reviewItems = ppmp.items.filter(
        (item) => item.status === "FOR_REVIEW"
    ).length;

    const rejectedItems = ppmp.items.filter(
        (item) => item.status === "REJECTED"
    ).length;

    /*
     * ---------------------------------------------------------
     * PAGINATION
     * ---------------------------------------------------------
     */

    const pageCount = Math.max(
        1,
        Math.ceil(ppmp.items.length / pageSize)
    );

    const safePage = Math.min(currentPage, pageCount);

    const visibleItems = ppmp.items.slice(
        (safePage - 1) * pageSize,
        safePage * pageSize
    );

    /*
     * ---------------------------------------------------------
     * BUTTON STYLE
     * ---------------------------------------------------------
     */

    const iconButtonStyle = {
        border: "1px solid #8B0000",
        color: "#8B0000",
        backgroundColor: "#fff",
        borderRadius: "6px",
        width: "30px",
        height: "30px",
        padding: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
    };

    return (
        <DepartmentLayout>

            {/* =================================================
                HEADER
            ================================================== */}

            <div className="d-flex align-items-center justify-content-between mb-4">

                <div className="d-flex align-items-center gap-3">

                    <button
                        type="button"
                        onClick={() => navigate(-1)}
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
                        <svg
                            width="10"
                            height="16"
                            viewBox="0 0 10 16"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            <path
                                d="M8 2L2 8L8 14"
                                stroke="#8B0000"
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
                            Project Procurement Management Plan Details
                        </h4>

                        <p
                            className="mb-0 text-muted"
                            style={{
                                fontSize: "0.88rem",
                            }}
                        >
                            Manage your department procurement plans.
                        </p>
                    </div>

                </div>

            </div>

            {/* =================================================
                GENERAL INFORMATION
            ================================================== */}

            <div className="border rounded mb-4">

                <div
                    className="d-flex align-items-center gap-2 px-3 py-3"
                    style={{
                        backgroundColor: "#ffffff",
                        color: "#8B0000",
                        borderRadius:
                            "0.375rem 0.375rem 0 0",
                    }}
                >
                    <span className="fw-bold">
                        General Information
                    </span>
                </div>

                <div className="p-4">

                    <div className="row g-4">

                        {/* PPMP Number */}
                        <div className="col-md-3">
                            <div
                                className="text-uppercase small fw-bold mb-1"
                                style={{
                                    letterSpacing: "0.5px",
                                    color: "#000000",
                                }}
                            >
                                PPMP Number
                            </div>

                            <div className="fw-bold">
                                {ppmp.ppmp_number || "—"}
                            </div>
                        </div>

                        {/* Fiscal Year */}
                        <div className="col-md-3">
                            <div
                                className="text-uppercase small fw-bold mb-1"
                                style={{
                                    letterSpacing: "0.5px",
                                    color: "#000000",
                                }}
                            >
                                Fiscal Year
                            </div>

                            <div className="fw-semibold">
                                FY {ppmp.fiscal_year}
                            </div>
                        </div>

                        {/* Department */}
                        <div className="col-md-3">
                            <div
                                className="text-uppercase small fw-bold mb-1"
                                style={{
                                    letterSpacing: "0.5px",
                                    color: "#000000",
                                }}
                            >
                                Department
                            </div>

                            <div className="fw-semibold">
                                {ppmp.department_name || "—"}
                            </div>
                        </div>

                        {/* PPMP Type */}
                        <div className="col-md-3">
                            <div
                                className="text-uppercase small fw-bold mb-1"
                                style={{
                                    letterSpacing: "0.5px",
                                    color: "#000000",
                                }}
                            >
                                PPMP Type
                            </div>

                            <span
                                className="badge"
                                style={{
                                    backgroundColor:
                                        ppmp.ppmp_type ===
                                            "SUPPLEMENTAL"
                                            ? "#FFF3CD"
                                            : "#FBE7E7",

                                    color:
                                        ppmp.ppmp_type ===
                                            "SUPPLEMENTAL"
                                            ? "#8A6D00"
                                            : "#8B0000",

                                    fontWeight: 600,
                                }}
                            >
                                {ppmp.ppmp_type ===
                                    "SUPPLEMENTAL"
                                    ? "Supplemental"
                                    : "Regular"}
                            </span>
                        </div>

                        {/* Source of Funds */}
                        <div className="col-md-3">
                            <div
                                className="text-uppercase small fw-bold mb-1"
                                style={{
                                    letterSpacing: "0.5px",
                                    color: "#000000",
                                }}
                            >
                                Source of Funds
                            </div>

                            <div className="fw-semibold">
                                {ppmp.source_of_funds || "—"}
                            </div>
                        </div>

                        {/* PPMP Budget */}
                        <div className="col-md-3">
                            <div
                                className="text-uppercase small fw-bold mb-1"
                                style={{
                                    letterSpacing: "0.5px",
                                    color: "#000000",
                                }}
                            >
                                PPMP Budget
                            </div>

                            <div
                                className="fw-bold"
                                style={{
                                    fontSize: "1.1rem",
                                    color: "#8B0000",
                                }}
                            >
                                ₱
                                {Number(
                                    ppmp.total_budget || 0
                                ).toLocaleString()}
                            </div>
                        </div>

                        {/* PPMP Planned */}
                        <div className="col-md-3">
                            <div
                                className="text-uppercase small fw-bold mb-1"
                                style={{
                                    letterSpacing: "0.5px",
                                    color: "#000000",
                                }}
                            >
                                PPMP Planned
                            </div>

                            <div
                                className="fw-bold"
                                style={{
                                    fontSize: "1.1rem",
                                    color: "#1F2329",
                                }}
                            >
                                ₱
                                {Number(
                                    ppmp.total_budget || 0
                                ).toLocaleString()}
                            </div>
                        </div>

                        {/* Remaining PPMP Budget */}
                        <div className="col-md-3">
                            <div
                                className="text-uppercase small fw-bold mb-1"
                                style={{
                                    letterSpacing: "0.5px",
                                    color: "#000000",
                                }}
                            >
                                Remaining PPMP Budget
                            </div>

                            <div
                                className="fw-bold"
                                style={{
                                    fontSize: "1.1rem",
                                    color: "#1E7E34",
                                }}
                            >
                                ₱
                                {Math.max(
                                    Number(
                                        ppmp.ppmp_budget || 0
                                    ) -
                                    Number(
                                        ppmp.total_budget || 0
                                    ),
                                    0
                                ).toLocaleString()}
                            </div>
                        </div>

                    </div>

                    {/* Project Description */}
                    <div
                        className="mt-3"
                        style={{
                            borderTop: `1px solid #E5E1DC`,
                            paddingTop: "1rem",
                        }}
                    >
                        <div
                            className="text-uppercase small mb-1"
                            style={{
                                color: "#6b7280",
                                fontSize: "0.7rem",
                                letterSpacing: "0.5px",
                                fontWeight: 600,
                            }}
                        >
                            Project Description
                        </div>

                        <div
                            style={{
                                color: "#1a1a1a",
                                fontSize: "0.9rem",
                                lineHeight: 1.6,
                            }}
                        >
                            {ppmp.project_description || "No project description provided."}
                        </div>
                    </div>

                    {/* =================================================
                        ITEM STATUS SUMMARY
                    ================================================== */}

                    <div
                        className="mt-4 pt-3"
                        style={{
                            borderTop:
                                "1px solid #E5E7EB",
                        }}
                    >
                        <div
                            className="text-uppercase small fw-bold mb-2"
                            style={{
                                letterSpacing: "0.5px",
                                color: "#000000",
                            }}
                        >
                            Item Status
                        </div>

                        <div className="d-flex flex-wrap gap-2">

                            <span
                                className="badge"
                                style={{
                                    ...getStatusStyle(
                                        "READY"
                                    ),
                                    padding:
                                        "7px 10px",
                                    fontWeight: 600,
                                }}
                            >
                                Ready: {readyItems}
                            </span>

                            <span
                                className="badge"
                                style={{
                                    ...getStatusStyle(
                                        "FOR_REVIEW"
                                    ),
                                    padding:
                                        "7px 10px",
                                    fontWeight: 600,
                                }}
                            >
                                For Review: {reviewItems}
                            </span>

                            <span
                                className="badge"
                                style={{
                                    ...getStatusStyle(
                                        "REJECTED"
                                    ),
                                    padding:
                                        "7px 10px",
                                    fontWeight: 600,
                                }}
                            >
                                Rejected: {rejectedItems}
                            </span>

                        </div>
                    </div>

                </div>

            </div>

            {/* =================================================
                PPMP ITEMS
            ================================================== */}

            <div className="border rounded">

                <div
                    className="d-flex justify-content-between align-items-center px-3 py-3"
                    style={{
                        backgroundColor: "#ffffff",
                        color: "#8B0000",
                        borderRadius:
                            "0.375rem 0.375rem 0 0",
                    }}
                >

                    <span className="fw-bold">
                        PPMP Items
                    </span>

                    <div className="d-flex align-items-center gap-2">

                        {ppmp.status === "DRAFT" && (
                            <button
                                type="button"
                                className="btn d-flex align-items-center gap-2"
                                onClick={handleAdd}
                                style={{
                                    backgroundColor: "#fff",
                                    color: "#8B0000",
                                    border:
                                        "1px solid #8B0000",
                                }}
                            >
                                Add Item
                            </button>
                        )}

                    </div>

                </div>

                <div className="table-responsive">

                    <table className="table align-middle mb-0">

                        <thead>
                            <tr
                                style={{
                                    backgroundColor:
                                        "#8B0000",
                                }}
                            >

                                <th
                                    className="text-uppercase small fw-semibold py-3 ps-3 text-white"
                                    style={{
                                        backgroundColor:
                                            "#8B0000",
                                    }}
                                >
                                    Product
                                </th>

                                <th
                                    className="text-uppercase small fw-semibold py-3 text-white"
                                    style={{
                                        backgroundColor:
                                            "#8B0000",
                                    }}
                                >
                                    Specification
                                </th>

                                <th
                                    className="text-uppercase small fw-semibold py-3 text-white"
                                    style={{
                                        backgroundColor:
                                            "#8B0000",
                                    }}
                                >
                                    Classification
                                </th>

                                <th
                                    className="text-uppercase small fw-semibold py-3 text-center text-white"
                                    style={{
                                        backgroundColor:
                                            "#8B0000",
                                    }}
                                >
                                    Qty
                                </th>

                                <th
                                    className="text-uppercase small fw-semibold py-3 text-center text-white"
                                    style={{
                                        backgroundColor:
                                            "#8B0000",
                                    }}
                                >
                                    Unit
                                </th>

                                <th
                                    className="text-uppercase small fw-semibold py-3 text-center text-white"
                                    style={{
                                        backgroundColor:
                                            "#8B0000",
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
                                            "#8B0000",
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
                                            "#8B0000",
                                    }}
                                >
                                    Quarter
                                </th>

                                <th
                                    className="text-uppercase small fw-semibold py-3 text-white text-center"
                                    style={{
                                        backgroundColor:
                                            "#8B0000",
                                        width: "160px",
                                        whiteSpace:
                                            "nowrap",
                                    }}
                                >
                                    Status
                                </th>

                                <th
                                    className="text-uppercase small fw-semibold py-3 text-white text-center"
                                    style={{
                                        backgroundColor:
                                            "#8B0000",
                                        width: "110px",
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
                                        colSpan="10"
                                        className="text-center py-4 text-muted"
                                    >
                                        No items added.
                                    </td>
                                </tr>
                            ) : (
                                visibleItems.map((item) => {

                                    const isNewProduct =
                                        !item.product &&
                                        item.requested_product_name;

                                    return (
                                        <tr key={item.id}>

                                            {/* Product */}
                                            <td className="ps-3">

                                                {isNewProduct ? (
                                                    <div>

                                                        <div
                                                            className="fw-semibold"
                                                            style={{
                                                                color:
                                                                    "#1F2329",
                                                            }}
                                                        >
                                                            {
                                                                item.requested_product_name
                                                            }
                                                        </div>

                                                        <div
                                                            style={{
                                                                fontSize:
                                                                    "11px",
                                                                color:
                                                                    "#8B0000",
                                                                marginTop:
                                                                    "3px",
                                                            }}
                                                        >
                                                            New product
                                                            request
                                                        </div>

                                                    </div>
                                                ) : (
                                                    <div className="fw-semibold">
                                                        {item.product_name ||
                                                            "—"}
                                                    </div>
                                                )}

                                            </td>

                                            {/* Specification */}
                                            <td
                                                style={{
                                                    minWidth:
                                                        "220px",
                                                }}
                                            >

                                                <div
                                                    style={{
                                                        maxWidth:
                                                            "280px",
                                                        whiteSpace:
                                                            "normal",
                                                        lineHeight:
                                                            "1.4",
                                                    }}
                                                >
                                                    {item.specification ||
                                                        "—"}
                                                </div>

                                                {item.reason && (
                                                    <div
                                                        style={{
                                                            marginTop:
                                                                "5px",
                                                            fontSize:
                                                                "11px",
                                                            color:
                                                                "#6B7280",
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

                                            {/* Classification */}
                                            <td>

                                                {isNewProduct ? (
                                                    <span
                                                        style={{
                                                            fontSize:
                                                                "12px",
                                                            color:
                                                                "#6B7280",
                                                        }}
                                                    >
                                                        Pending
                                                        classification
                                                    </span>
                                                ) : (
                                                    <div
                                                        style={{
                                                            fontSize:
                                                                "12px",
                                                            lineHeight:
                                                                "1.5",
                                                        }}
                                                    >

                                                        <div>
                                                            <strong>
                                                                Procurement:
                                                            </strong>{" "}
                                                            {item.procurement_category ||
                                                                "—"}
                                                        </div>

                                                        <div>
                                                            <strong>
                                                                Category:
                                                            </strong>{" "}
                                                            {item.item_category ||
                                                                "—"}
                                                        </div>

                                                        <div>
                                                            <strong>
                                                                Standardized:
                                                            </strong>{" "}
                                                            {item.standardized_item ||
                                                                "—"}
                                                        </div>

                                                    </div>
                                                )}

                                            </td>

                                            {/* Quantity */}
                                            <td className="text-center">
                                                {item.quantity}
                                            </td>

                                            {/* Unit */}
                                            <td className="text-center">
                                                {item.unit}
                                            </td>

                                            {/* Unit Cost */}
                                            <td className="text-center">
                                                ₱
                                                {Number(
                                                    item.estimated_unit_cost ||
                                                    0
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

                                                {item.quarter_allocations
                                                    ?.length > 0 ? (
                                                    <div
                                                        style={{
                                                            display:
                                                                "flex",
                                                            flexDirection:
                                                                "column",
                                                            gap: "2px",
                                                            fontSize:
                                                                "12px",
                                                        }}
                                                    >

                                                        {item.quarter_allocations.map(
                                                            (
                                                                allocation
                                                            ) => (
                                                                <span
                                                                    key={
                                                                        allocation.quarter
                                                                    }
                                                                >
                                                                    <strong>
                                                                        {
                                                                            allocation.quarter
                                                                        }
                                                                        :
                                                                    </strong>{" "}
                                                                    {
                                                                        allocation.quantity
                                                                    }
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
                                                        ...getStatusStyle(
                                                            item.status
                                                        ),
                                                        fontSize:
                                                            "11px",
                                                        padding:
                                                            "7px 9px",
                                                        fontWeight:
                                                            600,
                                                        whiteSpace:
                                                            "nowrap",
                                                    }}
                                                >
                                                    {getStatusLabel(
                                                        item.status
                                                    )}
                                                </span>

                                            </td>

                                            {/* Actions */}
                                            <td>

                                                <div className="d-flex justify-content-center align-items-center gap-1">

                                                    {/* Edit */}
                                                    <button
                                                        className="btn btn-sm"
                                                        onClick={() =>
                                                            handleEdit(
                                                                item
                                                            )
                                                        }
                                                        title="Edit"
                                                        style={
                                                            iconButtonStyle
                                                        }
                                                    >
                                                        <Pencil
                                                            size={14}
                                                        />
                                                    </button>

                                                    {/* Delete */}
                                                    <button
                                                        className="btn btn-sm"
                                                        onClick={() =>
                                                            handleDelete(
                                                                item.id
                                                            )
                                                        }
                                                        title="Delete"
                                                        style={
                                                            iconButtonStyle
                                                        }
                                                    >
                                                        <Trash2
                                                            size={14}
                                                        />
                                                    </button>

                                                </div>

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

                    {ppmp.items.length === 0
                        ? 0
                        : (safePage - 1) * pageSize + 1}

                    -

                    {Math.min(
                        safePage * pageSize,
                        ppmp.items.length
                    )}{" "}

                    of {ppmp.items.length} items

                </span>

                <nav>

                    <ul className="pagination pagination-sm mb-0">

                        <li
                            className={`page-item ${safePage === 1
                                ? "disabled"
                                : ""
                                }`}
                        >
                            <button
                                className="page-link"
                                onClick={() =>
                                    setCurrentPage(
                                        (prev) =>
                                            Math.max(
                                                prev - 1,
                                                1
                                            )
                                    )
                                }
                            >
                                ‹
                            </button>
                        </li>

                        {Array.from(
                            { length: pageCount },
                            (_, index) => (
                                <li
                                    className={`page-item ${safePage ===
                                        index + 1
                                        ? "active"
                                        : ""
                                        }`}
                                    key={index + 1}
                                >
                                    <button
                                        className="page-link"
                                        style={
                                            safePage ===
                                                index + 1
                                                ? {
                                                    backgroundColor:
                                                        "#8B0000",
                                                    borderColor:
                                                        "#8B0000",
                                                }
                                                : {}
                                        }
                                        onClick={() =>
                                            setCurrentPage(
                                                index + 1
                                            )
                                        }
                                    >
                                        {index + 1}
                                    </button>
                                </li>
                            )
                        )}

                        <li
                            className={`page-item ${safePage === pageCount
                                ? "disabled"
                                : ""
                                }`}
                        >
                            <button
                                className="page-link"
                                onClick={() =>
                                    setCurrentPage(
                                        (prev) =>
                                            Math.min(
                                                prev + 1,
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

            <PPMPItemModal
                show={showItemModal}
                ppmpId={ppmp.id}
                item={selectedItem}
                onClose={() =>
                    setShowItemModal(false)
                }
                onSuccess={loadPPMP}
            />

        </DepartmentLayout>
    );
};

export default PPMPDetails;