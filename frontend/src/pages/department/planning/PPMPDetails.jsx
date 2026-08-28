import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Pencil, Trash2 } from "lucide-react";

import DepartmentLayout from "../../../layouts/DepartmentLayout";

import PPMPItemModal from "../../../components/department/modals/PPMPItemModal";
import SubmitPPMPModal from "../../../components/department/modals/SubmitPPMPModal";

import AIItemCategorizationModal from "../../../components/planning/modals/AIItemCategorizationModal";
import AnalyzeAllItemsModal from "../../../components/planning/modals/AnalyzeAllItemsModal";

import {
    getPPMPDetails,
    deletePPMPItem,
    analyzeAllPPMPItem
} from "../../../services/planningService";

const statusStyles = {
    APPROVED: { bg: "#E6F4EA", color: "#1E7E34" },
    SUBMITTED: { bg: "#E7F1FF", color: "#0D6EFD" },
    UNDER_REVIEW: { bg: "#FFF3CD", color: "#8A6D00" },
    REJECTED: { bg: "#FBE7E7", color: "#8B0000" },
    DRAFT: { bg: "#EAEAEA", color: "#555555" },
};

const PPMPDetails = () => {

    const { id } = useParams();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [ppmp, setPPMP] = useState(null);

    const [showItemModal, setShowItemModal] = useState(false);
    const [showSubmitModal, setShowSubmitModal] = useState(false);

    const [showAIModal, setShowAIModal] = useState(false);

    const [showAnalyzeAllModal, setShowAnalyzeAllModal] = useState(false);
    const [analyzingAll, setAnalyzingAll] = useState(false);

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
                    i => i.id === selectedItem.id
                );

                if (updatedItem) {
                    setSelectedItem(updatedItem);
                }
            }
            return updatedPPMP;
        } catch (err) {
            console.error(err);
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

    const handleAIReview = (item) => {
        setSelectedItem(item);
        setShowAIModal(true);
    };

    const handleAnalyzeAll = async () => {
        try {
            setAnalyzingAll(true);
            const response = await analyzeAllPPMPItem(ppmp.id);
            setShowAnalyzeAllModal(false);
            await loadPPMP();

            alert(
                `AI Analysis Complete!
                    Total Item: ${response.data.total_items}
                    Analyzed: ${response.data.analyzed}
                    Skipped: ${response.data.skipped}
                    Failed: ${response.data.failed}`
            );

            // debugging for failed
            if (response.data.failed_items.length > 0) {
                console.table(response.data.failed_items);
            }
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.message ?? "Unable to analyze all items.");
        } finally {
            setAnalyzingAll(false);
        }
    }

    const handleDelete = async (itemId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this item?"
        );

        if (!confirmed) return;

        try {
            await deletePPMPItem(itemId);
            // Reload PPMP details
            loadPPMP();

        } catch (err) {
            console.error(err);
            alert(
                err.response?.data?.message ??
                "Unable to delete item."
            );
        }

    };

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

    const badge = statusStyles[ppmp.status] || statusStyles.DRAFT;

    const analyzedItems = ppmp.items.filter(
        item => item.ai_analysis.analyzed
    ).length;

    const totalItems = ppmp.items.length;

    const analysisProgress = totalItems
        ? Math.round((analyzedItems / totalItems) * 100)
        : 0;

    const pageCount = Math.max(1, Math.ceil(ppmp.items.length / pageSize));
    const safePage = Math.min(currentPage, pageCount);
    const visibleItems = ppmp.items.slice((safePage - 1) * pageSize, safePage * pageSize);

    const pendingItems =
        ppmp?.items?.filter(
            item => !item.ai_analysis?.analyzed
        ) ?? [];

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

            {/* Header with back button beside title/subtitle, Submit PPMP on the opposite side */}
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
                        <svg width="10" height="16" viewBox="0 0 10 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M8 2L2 8L8 14" stroke="#8B0000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    </button>

                    <div>
                        <h4 className="mb-0 fw-bold" style={{ fontSize: "1.4rem", color: "#1F2329" }}>
                            Project Procurement Management Plan Details
                        </h4>
                        <p className="mb-0 text-muted" style={{ fontSize: "0.88rem" }}>
                            Manage your department procurement plans.
                        </p>
                    </div>

                </div>

                {
                    ppmp.status === "DRAFT" && (

                        <button
                            type="button"
                            className="btn px-4"
                            onClick={() => setShowSubmitModal(true)}
                            style={{ backgroundColor: "#8B0000", color: "#fff", flexShrink: 0 }}
                        >

                            Submit PPMP

                        </button>

                    )
                }

            </div>

            {/* Information */}

            <div className="border rounded mb-4">

                <div
                    className="d-flex align-items-center gap-2 px-3 py-3"
                    style={{ backgroundColor: "#ffffff", color: "#8B0000", borderRadius: "0.375rem 0.375rem 0 0" }}
                >
                    <span className="fw-bold">General Information</span>
                </div>

                <div className="p-4">

                    <div className="row">

                        <div className="col-md-3">

                            <div className="text-uppercase small fw-bold mb-1" style={{ letterSpacing: "0.5px", color: "#000000" }}>
                                Fiscal Year
                            </div>

                            <div className="fw-semibold">

                                FY {ppmp.fiscal_year}

                            </div>

                        </div>

                        <div className="col-md-3">

                            <div className="text-uppercase small fw-bold mb-1" style={{ letterSpacing: "0.5px", color: "#000000" }}>
                                Department
                            </div>

                            <div className="fw-semibold">

                                {ppmp.department_name}

                            </div>

                        </div>

                        <div className="col-md-3">

                            <div className="text-uppercase small fw-bold mb-1" style={{ letterSpacing: "0.5px", color: "#000000" }}>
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

                                {ppmp.status}

                            </span>

                        </div>

                        <div className="col-md-3">

                            <div className="text-uppercase small fw-bold mb-1" style={{ letterSpacing: "0.5px", color: "#000000" }}>
                                Department Budget
                            </div>

                            <div className="fw-bold" style={{ fontSize: "1.1rem", color: "#1F2329" }}>

                                ₱{Number(ppmp.department_budget).toLocaleString()}

                            </div>

                        </div>

                        <div className="col-md-3 mt-3">

                            <div className="text-uppercase small fw-bold mb-1" style={{ letterSpacing: "0.5px", color: "#000000" }}>
                                Total Amount
                            </div>

                            <div className="fw-bold" style={{ fontSize: "1.1rem", color: "#8B0000" }}>

                                ₱{Number(ppmp.total_budget).toLocaleString()}

                            </div>

                        </div>

                        <div className="col-md-3 mt-3">

                            <div className="text-uppercase small fw-bold mb-1" style={{ letterSpacing: "0.5px", color: "#000000" }}>
                                Remaining Budget
                            </div>

                            <div className="fw-bold" style={{ fontSize: "1.1rem", color: "#1E7E34" }}>

                                ₱{Number(ppmp.department_budget - ppmp.total_budget).toLocaleString()}

                            </div>

                        </div>

                        <div className="col-md-3 mt-3">

                            <div
                                className="text-uppercase small fw-bold mb-1"
                            >

                                AI Progress

                            </div>

                            <div className="progress mb-2">

                                <div
                                    className="progress-bar"
                                    style={{
                                        width: `${analysisProgress}%`,
                                        backgroundColor: "#8B0000"
                                    }}
                                />

                            </div>

                            <small className="text-muted">

                                {analyzedItems} / {totalItems} analyzed

                            </small>

                        </div>

                    </div>

                </div>

            </div>

            {/* Items */}

            <div className="border rounded">

                <div
                    className="d-flex justify-content-between align-items-center px-3 py-3"
                    style={{ backgroundColor: "#ffffff", color: "#8B0000", borderRadius: "0.375rem 0.375rem 0 0" }}
                >

                    <span className="fw-bold">PPMP Items</span>

                    <div className="d-flex align-items-center gap-2">

                        {

                            ppmp.status === "DRAFT" && (

                                <button
                                    type="button"
                                    className="btn d-flex align-items-center gap-2"
                                    onClick={handleAdd}
                                    style={{
                                        backgroundColor: "#fff",
                                        color: "#8B0000",
                                        border: "1px solid #8B0000",
                                    }}
                                >

                                    Add Item

                                </button>

                            )

                        }

                        <button
                            type="button"
                            className="btn"
                            onClick={() => setShowAnalyzeAllModal(true)}
                            disabled={
                                analyzingAll || pendingItems.length === 0
                            }
                            style={{
                                backgroundColor: "#8B0000",
                                color: "#fff",
                                border: "none",
                                opacity: analyzingAll || pendingItems.length === 0 ? 0.65 : 1,
                                cursor: analyzingAll || pendingItems.length === 0 ? "not-allowed" : "pointer",
                            }}
                        >
                            {
                                analyzingAll
                                    ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm me-2" />
                                            Analyzing...
                                        </>
                                    )
                                    : pendingItems.length === 0
                                        ? (
                                            <>
                                                All Items Analyzed
                                            </>
                                        )
                                        : (
                                            <>
                                                Analyze {pendingItems.length} Pending Item{pendingItems.length > 1 ? "s" : ""}
                                            </>
                                        )
                            }
                        </button>

                    </div>

                </div>

                <div className="table-responsive">

                    <table className="table align-middle mb-0">

                        <thead>

                            <tr style={{ backgroundColor: "#8B0000" }}>
                                <th className="text-uppercase small fw-semibold py-3 ps-3 text-white" style={{ backgroundColor: "#8B0000", width: "15%" }}>Item</th>
                                <th className="text-uppercase small fw-semibold py-3 text-center text-white" style={{ backgroundColor: "#8B0000", width: "12%" }}> AI Status</th>
                                <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000", width: "40%" }}>Description</th>
                                <th className="text-uppercase small fw-semibold py-3 text-center text-white" style={{ backgroundColor: "#8B0000", width: "6.25%" }}>Qty</th>
                                <th className="text-uppercase small fw-semibold py-3 text-center text-white" style={{ backgroundColor: "#8B0000", width: "6.25%" }}>Unit</th>
                                <th className="text-uppercase small fw-semibold py-3 text-center text-white" style={{ backgroundColor: "#8B0000", width: "6.25%", whiteSpace: "nowrap" }}>Unit Cost</th>
                                <th className="text-uppercase small fw-semibold py-3 text-center pe-3 text-white" style={{ backgroundColor: "#8B0000", width: "6.25%" }}>Total</th>

                                {
                                    ppmp.status === "DRAFT" && (
                                        <th
                                            className="text-uppercase small fw-semibold py-3 text-white text-center"
                                            style={{ backgroundColor: "#8B0000", width: "140px", whiteSpace: "nowrap" }}
                                        >
                                            Action
                                        </th>


                                    )
                                }
                            </tr>

                        </thead>

                        <tbody>

                            {
                                visibleItems.length === 0 ?
                                    (
                                        <tr>
                                            <td
                                                colSpan="8"
                                                className="text-center py-4 text-muted"
                                            >
                                                No items added.
                                            </td>
                                        </tr>
                                    )
                                    :
                                    visibleItems.map(item => (

                                        <tr key={item.id}>

                                            <td className="ps-3 fw-semibold">
                                                {item.item_name}
                                            </td>

                                            <td className="text-center">
                                                {
                                                    !item.ai_analysis.analyzed ? (

                                                        <span
                                                            className="badge"
                                                            style={{
                                                                background: "#FFF3CD",
                                                                color: "#8A6D00",
                                                            }}
                                                        >
                                                            Pending
                                                        </span>

                                                    ) : item.ai_analysis.status === "COMPLIANT" ? (

                                                        <span
                                                            className="badge"
                                                            style={{
                                                                background: "#E6F4EA",
                                                                color: "#1E7E34",
                                                            }}
                                                        >
                                                            Compliant
                                                        </span>

                                                    ) : (

                                                        <span
                                                            className="badge"
                                                            style={{
                                                                background: "#FBE7E7",
                                                                color: "#8B0000",
                                                            }}
                                                        >
                                                            Needs Review
                                                        </span>

                                                    )

                                                }

                                            </td>

                                            <td> {item.description} </td>

                                            <td className="text-center">
                                                {item.quantity}
                                            </td>

                                            <td className="text-center">
                                                {item.unit}
                                            </td>

                                            <td className="text-center">
                                                ₱{Number(item.estimated_cost).toLocaleString()}
                                            </td>

                                            <td className="fw-bold text-center pe-3">
                                                ₱{Number(item.line_total).toLocaleString()}
                                            </td>
                                            {
                                                ppmp.status === "DRAFT" && (
                                                    <td style={{ paddingTop: "0.4rem", paddingBottom: "0.4rem" }}>
                                                        <div className="d-flex justify-content-center align-items-center gap-1">

                                                            <button
                                                                className="btn btn-sm"
                                                                onClick={() => handleAIReview(item)}
                                                                title="AI Report"
                                                                style={{
                                                                    backgroundColor: "#EEF2FF",
                                                                    color: "#4338CA",
                                                                    border: "1px solid #C7D2FE",
                                                                    borderRadius: "6px",
                                                                    padding: "0.35rem 0.55rem",
                                                                    fontSize: "0.75rem",
                                                                    fontWeight: 700,
                                                                    flexShrink: 0,
                                                                }}
                                                            >
                                                                AI
                                                            </button>

                                                            {
                                                                ppmp.status === "DRAFT" && (
                                                                    <>
                                                                        <button
                                                                            className="btn btn-sm"
                                                                            onClick={() => handleEdit(item)}
                                                                            title="Edit"
                                                                            style={iconButtonStyle}
                                                                        >
                                                                            <Pencil size={14} />
                                                                        </button>

                                                                        <button
                                                                            className="btn btn-sm"
                                                                            onClick={() => handleDelete(item.id)}
                                                                            title="Delete"
                                                                            style={iconButtonStyle}
                                                                        >
                                                                            <Trash2 size={14} />
                                                                        </button>
                                                                    </>
                                                                )
                                                            }

                                                        </div>
                                                    </td>

                                                )
                                            }
                                        </tr>

                                    ))

                            }

                        </tbody>

                    </table>

                </div>

            </div>

            {/* Footer / pagination */}
            <div className="d-flex justify-content-between align-items-center mt-3">
                <span className="small text-muted">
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

            <PPMPItemModal
                show={showItemModal}
                ppmpId={ppmp.id}
                item={selectedItem}
                onClose={() => setShowItemModal(false)}
                onSuccess={loadPPMP}
            />

            <AIItemCategorizationModal
                show={showAIModal}
                item={selectedItem}
                onClose={() => setShowAIModal(false)}
                onSuccess={loadPPMP}
            />

            <AnalyzeAllItemsModal
                show={showAnalyzeAllModal}
                onClose={() => setShowAnalyzeAllModal(false)}
                loading={analyzingAll}
                pendingCount={pendingItems.length}
                onConfirm={handleAnalyzeAll}
            />

            <SubmitPPMPModal
                show={showSubmitModal}
                ppmpId={ppmp.id}
                onClose={() => setShowSubmitModal(false)}
                onSuccess={loadPPMP}
            />

        </DepartmentLayout>

    );

}

export default PPMPDetails;