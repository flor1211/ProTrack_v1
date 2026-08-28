import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import ProcurementLayout from "../../../layouts/ProcurementStaffLayout";
import PageHeader from "../../../components/procurement/ProcurementPageHeader";

import ReviewPPMPModal from '../../../components/procurement/modals/ReviewPPMPModal';
import AssignStandardizedItemModal from "../../../components/procurement/modals/AssignStandardizedItemModal";

import {
    getsubmittedPPMPDetails,
    approveStandardizedItem,
    rejectStandardizedItem,
    assignStandardizedItem,
    getStandardizedItems,
} from "../../../services/planningService";

/* ---------- Design tokens ---------- */
const CRIMSON = "#8B0000";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";
/* Explicit font stack — matches Bootstrap's default so table, inputs,
   selects, and buttons all render the SAME typeface as the Head side. */
const fontFamily = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

const statusStyles = {
    DRAFT: { bg: "#EAEAEA", color: "#555555" },
    SUBMITTED: { bg: "#E7F1FF", color: "#0D6EFD" },
    UNDER_REVIEW: { bg: "#FFF3CD", color: "#8A6D00" },
    APPROVED: { bg: "#E6F4EA", color: "#1E7E34" },
    REJECTED: { bg: "#FBE7E7", color: "#8B0000" },
};

const standardizationStatusStyles = {
    PENDING: {
        bg: "#FFF3CD",
        color: "#8A6D00",
        label: "Pending",
    },
    APPROVED: {
        bg: "#E6F4EA",
        color: "#1E7E34",
        label: "Approved",
    },
    REJECTED: {
        bg: "#FBE7E7",
        color: "#8B0000",
        label: "Rejected",
    },
};

const PPMPReview = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [ppmp, setPPMP] = useState(null);

    const [showReviewModal, setShowReviewModal] = useState(false);
    const [standardizedActionLoading, setStandardizedActionLoading] = useState(null);

    const [showAssignModal, setShowAssignModal] = useState(false);
    const [selectedItem, setSelectedItem] = useState(null);

    const [standardizedItems, setStandardizedItems] = useState([]);
    const [assignLoading, setAssignLoading] = useState(false);

    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 10;

    useEffect(() => {
        loadPPMP();
        loadStandardizedItems();
    }, []);

    const loadPPMP = async () => {
        try {
            setLoading(true);
            const response = await getsubmittedPPMPDetails(id);
            setPPMP(response.data.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const loadStandardizedItems = async () => {
        try {
            const response = await getStandardizedItems();

            setStandardizedItems(response.data || []);
        } catch (err) {
            console.error(
                "Failed to load standardized items:",
                err
            );
        }
    };

    const handleApproveStandardizedItem = async (itemId) => {
        try {
            setStandardizedActionLoading(itemId);
            await approveStandardizedItem(itemId);
            await loadPPMP();
        } catch (err) {
            console.error("Failed to approve standardized item: ", err);
        } finally {
            setStandardizedActionLoading(null);
        }
    }

    const handleRejectStandardizedItem = async (itemId) => {
        try {
            setStandardizedActionLoading(itemId);
            await rejectStandardizedItem(itemId);
            await loadPPMP();
        } catch (err) {
            console.error("Failed to rejecty standardized item: ", err);
        } finally {
            setStandardizedActionLoading(null);
        }
    }

    const handleOpenAssignModal = (item) => {
        setSelectedItem(item);
        setShowAssignModal(true);
    };

    const handleCloseAssignModal = () => {
        setShowAssignModal(false);
        setSelectedItem(null);
    };

    const handleAssignStandardizedItem = async (standardizedItemId) => {
        if (!selectedItem) return;

        try {
            setAssignLoading(true);
            await assignStandardizedItem(selectedItem.id, standardizedItemId);
            handleCloseAssignModal();
            await loadPPMP();
        } catch (err) {
            console.error(
                "Failed to assign standardized item:",
                err
            );
        } finally {
            setAssignLoading(false);
        }
    };


    const getStatusLabel = (status) => {
        switch (status) {
            case "UNDER_REVIEW":
                return "Reviewed";

            case "APPROVED":
                return "Approved";

            case "REJECTED":
                return "Rejected";

            default:
                return null;
        }
    };

    const getStatusName = (status) => {
        switch (status) {
            case "UNDER_REVIEW":
                return "reviewed";

            case "APPROVED":
                return "approved";

            case "REJECTED":
                return "rejected";

            default:
                return null;
        }
    };

    if (loading) {
        return (
            <ProcurementLayout>
                <div className="p-5 text-center">
                    <div className="spinner-border" style={{ color: "#8B0000" }} />
                </div>
            </ProcurementLayout>
        );
    }

    const badge = statusStyles[ppmp.status] || statusStyles.DRAFT;

    const pageCount = Math.max(1, Math.ceil(ppmp.items.length / pageSize));
    const safePage = Math.min(currentPage, pageCount);
    const visibleItems = ppmp.items.slice((safePage - 1) * pageSize, safePage * pageSize);

    return (
        <ProcurementLayout>
            <div className="d-flex align-items-center gap-3 mb-4">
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
                    <svg width="10" height="16" viewBox="0 0 10 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M8 2L2 8L8 14" stroke="#8B0000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </button>
                <div>
                    <h4 className="mb-0 fw-bold" style={{ fontSize: "1.4rem", color: "#1F2329", fontFamily }}>
                        PPMP Management Details
                    </h4>
                    <p className="mb-0 text-muted" style={{ fontSize: "0.88rem", fontFamily }}>
                        View the details of the PPMP.
                    </p>
                </div>
            </div>

            <div className="border rounded mb-4">
                <div
                    className="d-flex align-items-center gap-2 px-3 py-3"
                    style={{
                        backgroundColor: "#ffffff",
                        color: "#8B0000",
                        borderRadius: "0.375rem 0.375rem 0 0",
                        borderBottom: "1px solid #eee",
                    }}
                >
                    <span className="fw-bold" style={{ fontFamily }}>General Information</span>
                </div>

                <div className="p-4" style={{ fontFamily }}>
                    <div className="row">
                        <div className="col-md-3">
                            <div
                                className="text-uppercase small fw-bold mb-1"
                                style={{ letterSpacing: "0.5px", color: MUTED }}
                            >
                                Fiscal Year
                            </div>
                            <div className="fw-bold" style={{ color: "#000000" }}>FY {ppmp.fiscal_year}</div>
                        </div>

                        <div className="col-md-3">
                            <div
                                className="text-uppercase small fw-bold mb-1"
                                style={{ letterSpacing: "0.5px", color: MUTED }}
                            >
                                Department
                            </div>
                            <div className="fw-bold" style={{ color: "#000000" }}>{ppmp.department_name}</div>
                        </div>

                        <div className="col-md-3">
                            <div
                                className="text-uppercase small fw-bold mb-1"
                                style={{ letterSpacing: "0.5px", color: MUTED }}
                            >
                                Status
                            </div>
                            <span
                                className="badge rounded-pill px-3 py-2"
                                style={{
                                    backgroundColor: badge.bg,
                                    color: badge.color,
                                    fontWeight: 600,
                                    fontSize: "0.75rem",
                                }}
                            >
                                {ppmp.status.replaceAll("_", " ")}
                            </span>
                        </div>

                        <div className="col-md-3">
                            <div
                                className="text-uppercase small fw-bold mb-1"
                                style={{ letterSpacing: "0.5px", color: MUTED }}
                            >
                                Total Budget
                            </div>
                            <div className="fw-bold" style={{ fontSize: "1.1rem", color: INK }}>
                                ₱{Number(ppmp.total_budget).toLocaleString("en-PH", { minimumFractionDigits: 2 })}
                            </div>
                        </div>
                    </div>

                    <hr />

                    <div className="row">
                        <div className="col-md-6 mb-4">
                            <div
                                className="text-uppercase small fw-bold mb-1"
                                style={{ letterSpacing: "0.5px", color: MUTED }}
                            >
                                Created By
                            </div>
                            <div className="fw-bold" style={{ color: "#000000" }}>{ppmp.created_by_name ?? "-"}</div>
                        </div>

                        <div className="col-md-6 mb-4">
                            <div
                                className="text-uppercase small fw-bold mb-1"
                                style={{ letterSpacing: "0.5px", color: MUTED }}
                            >
                                Date Created
                            </div>
                            <div className="fw-bold" style={{ color: "#000000" }}>
                                {ppmp.created_at
                                    ? new Date(ppmp.created_at).toLocaleString()
                                    : "-"}
                            </div>
                        </div>

                        {getStatusLabel(ppmp.status) && (
                            <>
                                <div className="col-md-6">
                                    <div
                                        className="text-uppercase small fw-bold mb-1"
                                        style={{ letterSpacing: "0.5px", color: MUTED }}
                                    >
                                        {getStatusLabel(ppmp.status)} By
                                    </div>
                                    <div className="fw-bold" style={{ color: "#000000" }}>
                                        {ppmp[`${getStatusName(ppmp.status)}_by_name`] ?? "-"}
                                    </div>
                                </div>

                                <div className="col-md-6">
                                    <div
                                        className="text-uppercase small fw-bold mb-1"
                                        style={{ letterSpacing: "0.5px", color: MUTED }}
                                    >
                                        {getStatusLabel(ppmp.status)} Date
                                    </div>
                                    <div className="fw-bold" style={{ color: "#000000" }}>
                                        {ppmp[`${getStatusName(ppmp.status)}_at`]
                                            ? new Date(ppmp[`${getStatusName(ppmp.status)}_at`]).toLocaleString()
                                            : "-"}
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>

            {/* PPMP Items */}
            <div className="border rounded">

                <div
                    className="d-flex align-items-center gap-2 px-3 py-3"
                    style={{
                        backgroundColor: "#ffffff",
                        color: "#8B0000",
                        borderRadius: "0.375rem 0.375rem 0 0",
                        borderBottom: "1px solid #eee",
                    }}
                >
                    <span className="fw-bold" style={{ fontFamily }}>PPMP Items</span>
                </div>

                <div className="table-responsive">
                    <table className="table align-middle mb-0" style={{ fontFamily }}>
                        <thead>
                            <tr style={{ backgroundColor: "#8B0000" }}>
                                <th className="text-uppercase small fw-semibold py-3 ps-3 text-white" style={{ backgroundColor: "#8B0000" }}>
                                    Item
                                </th>
                                <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000" }}>
                                    Description
                                </th>
                                <th
                                    className="text-uppercase small fw-semibold py-3 text-center text-white"
                                    style={{ backgroundColor: "#8B0000", whiteSpace: "nowrap" }}
                                >
                                    Qty
                                </th>
                                <th
                                    className="text-uppercase small fw-semibold py-3 text-center text-white"
                                    style={{ backgroundColor: "#8B0000", whiteSpace: "nowrap" }}
                                >
                                    Unit
                                </th>
                                <th
                                    className="text-uppercase small fw-semibold py-3 text-center text-white"
                                    style={{ backgroundColor: "#8B0000", whiteSpace: "nowrap" }}
                                >
                                    Estimated Cost
                                </th>
                                <th
                                    className="text-uppercase small fw-semibold py-3 text-center pe-3 text-white"
                                    style={{ backgroundColor: "#8B0000", whiteSpace: "nowrap" }}
                                >
                                    Total
                                </th>
                            </tr>
                        </thead>

                        <tbody>
                            {visibleItems.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="text-center py-4 text-muted">
                                        No items found.
                                    </td>
                                </tr>
                            ) : (
                                visibleItems.map((item) => (
                                    <tr key={item.id}>
                                        <td className="ps-3">
                                            <div className="fw-bold">
                                                {item.item_name}
                                            </div>

                                            {item.standardized_item && (
                                                <div
                                                    className="mt-1"
                                                    style={{
                                                        fontSize: "0.75rem",
                                                        color: "#1E7E34",
                                                        fontWeight: 600,
                                                    }}
                                                >
                                                    ✓ Standardized: {item.standardized_item}
                                                </div>
                                            )}
                                            {item.standardization_status && (
                                                <div className="mt-1">
                                                    <span
                                                        className="badge rounded-pill"
                                                        style={{
                                                            backgroundColor:
                                                                standardizationStatusStyles[
                                                                    item.standardization_status
                                                                ]?.bg || "#EAEAEA",

                                                            color:
                                                                standardizationStatusStyles[
                                                                    item.standardization_status
                                                                ]?.color || "#555555",

                                                            fontSize: "0.68rem",
                                                            fontWeight: 600,
                                                            padding: "0.35rem 0.6rem",
                                                        }}
                                                    >
                                                        {standardizationStatusStyles[
                                                            item.standardization_status
                                                        ]?.label || item.standardization_status}
                                                    </span>
                                                </div>
                                            )}

                                            {item.standardization_status === "PENDING" &&
                                                !item.standardized_item &&
                                                item.suggested_standardized_item && (
                                                    <>
                                                        <div
                                                            className="mt-1"
                                                            style={{
                                                                fontSize: "0.75rem",
                                                                color: "#8A6D00",
                                                                fontWeight: 600,
                                                            }}
                                                        >
                                                            ⚠ AI Suggestion: {item.suggested_standardized_item}
                                                        </div>

                                                        <div className="d-flex gap-2 mt-2">
                                                            <button
                                                                type="button"
                                                                className="btn btn-sm"
                                                                disabled={standardizedActionLoading === item.id}
                                                                onClick={() => handleRejectStandardizedItem(item.id)}
                                                                style={{
                                                                    border: "1px solid #DC3545",
                                                                    color: "#DC3545",
                                                                    backgroundColor: "#fff",
                                                                    fontSize: "0.7rem",
                                                                    fontWeight: 600,
                                                                }}
                                                            >
                                                                Reject
                                                            </button>

                                                            <button
                                                                type="button"
                                                                className="btn btn-sm"
                                                                disabled={standardizedActionLoading === item.id}
                                                                onClick={() => handleApproveStandardizedItem(item.id)}
                                                                style={{
                                                                    backgroundColor: "#8B0000",
                                                                    borderColor: "#8B0000",
                                                                    color: "#fff",
                                                                    fontSize: "0.7rem",
                                                                    fontWeight: 600,
                                                                }}
                                                            >
                                                                {standardizedActionLoading === item.id
                                                                    ? "Saving..."
                                                                    : "Accept Suggestion"}
                                                            </button>
                                                        </div>

                                                    </>

                                                )}
                                            {item.standardization_status === "REJECTED" && (
                                                <div
                                                    className="mt-1"
                                                    style={{
                                                        fontSize: "0.75rem",
                                                        color: "#8B0000",
                                                        fontWeight: 600,
                                                    }}
                                                >
                                                    ✕ Standardization suggestion rejected
                                                </div>
                                            )}

                                            {item.standardization_status === "PENDING" &&
                                                !item.standardized_item &&
                                                !item.suggested_standardized_item && (
                                                    <div
                                                        className="mt-1"
                                                        style={{
                                                            fontSize: "0.75rem",
                                                            color: "#8A6D00",
                                                            fontWeight: 600,
                                                        }}
                                                    >
                                                        ⚠ No standardized item identified
                                                    </div>
                                                )}

                                            {(item.standardization_status === "PENDING" ||
                                                item.standardization_status === "REJECTED") &&
                                                !item.standardized_item &&
                                                !item.suggested_standardized_item && (
                                                    <button
                                                        type="button"
                                                        className="btn btn-sm mt-2"
                                                        onClick={() => handleOpenAssignModal(item)}
                                                        style={{
                                                            backgroundColor: "#8B0000",
                                                            borderColor: "#8B0000",
                                                            color: "#fff",
                                                            fontSize: "0.7rem",
                                                            fontWeight: 600,
                                                        }}
                                                    >
                                                        Assign Standardized Item
                                                    </button>
                                                )}
                                        </td>
                                        <td className="text-muted">{item.description}</td>
                                        <td className="text-center">{item.quantity}</td>
                                        <td className="text-center">{item.unit}</td>
                                        <td className="text-center">₱{Number(item.estimated_cost).toLocaleString()}</td>
                                        <td className="text-center pe-3 fw-semibold">
                                            ₱{Number(item.line_total).toLocaleString()}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

            </div>

            {/* Footer / pagination */}
            <div className="d-flex justify-content-between align-items-center mt-3 mb-4">
                <span className="small text-muted" style={{ fontFamily }}>
                    Showing {ppmp.items.length === 0 ? 0 : (safePage - 1) * pageSize + 1}-{Math.min(safePage * pageSize, ppmp.items.length)} of {ppmp.items.length} items
                </span>
                <nav>
                    <ul className="pagination pagination-sm mb-0">
                        <li className={`page-item ${safePage === 1 ? "disabled" : ""}`}>
                            <button className="page-link" onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}>
                                ‹
                            </button>
                        </li>
                        {Array.from({ length: pageCount }, (_, index) => (
                            <li className={`page-item ${safePage === index + 1 ? "active" : ""}`} key={index + 1}>
                                <button
                                    className="page-link"
                                    style={safePage === index + 1 ? { backgroundColor: "#8B0000", borderColor: "#8B0000" } : {}}
                                    onClick={() => setCurrentPage(index + 1)}
                                >
                                    {index + 1}
                                </button>
                            </li>
                        ))}
                        <li className={`page-item ${safePage === pageCount ? "disabled" : ""}`}>
                            <button className="page-link" onClick={() => setCurrentPage((prev) => Math.min(prev + 1, pageCount))}>
                                ›
                            </button>
                        </li>
                    </ul>
                </nav>
            </div>

            {/* Bottom Buttons */}
            <div className="d-flex justify-content-end" style={{ fontFamily }}>
                {ppmp.status === "SUBMITTED" && (
                    <button
                        className="btn px-4"
                        style={{ backgroundColor: "#8B0000", color: "#fff", fontFamily }}
                        onClick={() => setShowReviewModal(true)}
                    >
                        Mark as Reviewed
                    </button>
                )}
            </div>

            <ReviewPPMPModal
                show={showReviewModal}
                ppmpId={ppmp.id}
                onClose={() => setShowReviewModal(false)}
                onSuccess={() => {
                    setShowReviewModal(false);
                    navigate("/staff/ppmps/");
                }}
            />

            {/* <AssignStandardizedItemModal
                show={showAssignModal}
                item={selectedItem}
                standardizedItems={[]}
                loading={false}
                onClose={handleCloseAssignModal}
                onAssign={(standardizedItemId) => {
                    console.log(
                        "Selected standardized item:",
                        standardizedItemId
                    );
                }}
            /> */}

            <AssignStandardizedItemModal
                show={showAssignModal}
                item={selectedItem}
                standardizedItems={standardizedItems}
                loading={assignLoading}
                onClose={handleCloseAssignModal}
                onAssign={handleAssignStandardizedItem}
            />
        </ProcurementLayout>
    );
};

export default PPMPReview;