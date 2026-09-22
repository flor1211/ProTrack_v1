import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import ProcurementHeadLayout from "../../../layouts/ProcurementHeadLayout";
import PageHeader from "../../../components/procurement/ProcurementPageHeader";

import RejectPPMPModal from '../../../components/procurement/modals/RejectPPMPModal';

import {
    getreviewedPPMPDetails,
    approvePPMP,
} from "../../../services/planningService";

/* ---------- Design tokens ---------- */
const CRIMSON = "#8B0000";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";
/* Explicit font stack — matches Bootstrap's default so table, inputs,
   selects, and buttons all render the SAME typeface as PPMPManagementList. */
const fontFamily = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

const statusStyles = {
    DRAFT: { bg: "#EAEAEA", color: "#555555" },
    SUBMITTED: { bg: "#E7F1FF", color: "#0D6EFD" },
    UNDER_REVIEW: { bg: "#FFF3CD", color: "#8A6D00" },
    APPROVED: { bg: "#E6F4EA", color: "#1E7E34" },
    REJECTED: { bg: "#FBE7E7", color: "#8B0000" },
};

const PPMPApprovalDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [ppmp, setPPMP] = useState(null);

    const [showRejectModal, setShowRejectModal] = useState(false);

    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 10;

    useEffect(() => {
        loadPPMP();
    }, []);

    const loadPPMP = async () => {
        try {
            setLoading(true);

            const response = await getreviewedPPMPDetails(id);

            setPPMP(response.data.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async () => {
        const confirmed = window.confirm(
            "Approve this PPMP?"
        );

        if (!confirmed) return;

        try {
            await approvePPMP(ppmp.id);

            alert("PPMP approved successfully.");

            navigate("/head/ppmps");
        } catch (err) {
            console.error(err);

            alert(
                err.response?.data?.message ??
                "Unable to approve PPMP."
            );
        }
    };

    if (loading) {
        return (
            <ProcurementHeadLayout>
                <div className="p-5 text-center">
                    <div className="spinner-border" style={{ color: "#8B0000" }} />
                </div>
            </ProcurementHeadLayout>
        );
    }

    const getStatusBadge = (status) => {
        switch (status) {
            case "DRAFT":
                return "secondary";

            case "SUBMITTED":
                return "info";

            case "UNDER_REVIEW":
                return "warning";

            case "APPROVED":
                return "success";

            case "REJECTED":
                return "danger";

            default:
                return "secondary";
        }
    };

    const badge = statusStyles[ppmp.status] || statusStyles.DRAFT;

    const pageCount = Math.max(1, Math.ceil(ppmp.items.length / pageSize));
    const safePage = Math.min(currentPage, pageCount);
    const visibleItems = ppmp.items.slice((safePage - 1) * pageSize, safePage * pageSize);

    return (
        <ProcurementHeadLayout>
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
                                ₱{Number(ppmp.total_budget).toLocaleString()}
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

                        <div className="col-md-6">
                            <div
                                className="text-uppercase small fw-bold mb-1"
                                style={{ letterSpacing: "0.5px", color: MUTED }}
                            >
                                Reviewed By
                            </div>
                            <div className="fw-bold" style={{ color: "#000000" }}>{ppmp.reviewed_by_name ?? "-"}</div>
                        </div>

                        <div className="col-md-6">
                            <div
                                className="text-uppercase small fw-bold mb-1"
                                style={{ letterSpacing: "0.5px", color: MUTED }}
                            >
                                Reviewed Date
                            </div>
                            <div className="fw-bold" style={{ color: "#000000" }}>
                                {ppmp.reviewed_at
                                    ? new Date(ppmp.reviewed_at).toLocaleString()
                                    : "-"}
                            </div>
                        </div>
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
                                        <td className="ps-3 fw-bold">{item.item_name}</td>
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

            {/* Footer / pagination - matches FiscalYearList & DepartmentBudgetList */}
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
                {ppmp.status === "UNDER_REVIEW" && (
                    <div className="d-flex gap-2">
                        <button
                            className="btn btn-outline-secondary px-4"
                            onClick={() => setShowRejectModal(true)}
                            style={{ fontFamily }}
                        >
                            Reject
                        </button>

                        <button
                            className="btn px-4"
                            style={{ backgroundColor: "#8B0000", color: "#fff", fontFamily }}
                            onClick={handleApprove}
                        >
                            Approve
                        </button>
                    </div>
                )}
            </div>

            <RejectPPMPModal
                show={showRejectModal}
                ppmpId={ppmp.id}
                onClose={() => setShowRejectModal(false)}
                onSuccess={() => {
                    setShowRejectModal(false);
                    navigate("/head/ppmps")
                }}
            />
        </ProcurementHeadLayout>
    );
};

export default PPMPApprovalDetails;