import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FileDown, Pencil, Trash2 } from "lucide-react";

import DepartmentLayout from "../../../layouts/DepartmentLayout";
import PPMPItemModal from "../../../components/department/modals/PPMPItemModal";
import PPMPUACSCategorization from "../../../components/department/planning/PPMPUACSCategorization";

import {
    getPPMPDetails,
    deletePPMPItem,
    downloadPPMPDocx,
} from "../../../services/planningService";

import { useAlert } from "../../../contexts/useAlert";
import { useAuth } from "../../../contexts/AuthContext";

/* ---------- Design tokens (same as BACPRDetails) ---------- */
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";
const fontFamily =
    'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

const styles = {
    /* Summary card */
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

const BackButton = ({ onClick }) => (
    <button
        type="button"
        onClick={onClick}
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

const PPMPDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const { showAlert } = useAlert();
    const { user } = useAuth();

    const [loading, setLoading] = useState(true);
    const [ppmp, setPPMP] = useState(null);
    const [downloadingDocx, setDownloadingDocx] = useState(false);

    const [showItemModal, setShowItemModal] = useState(false);
    const [selectedItem, setSelectedItem] = useState(null);

    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 10;

    const handleDownloadWord = async () => {
        if (!ppmp) return;
        setDownloadingDocx(true);
        try {
            await downloadPPMPDocx(ppmp.id, ppmp.fiscal_year, ppmp.department_name);
        } catch (error) {
            showAlert({
                type: "error",
                message: error.response?.data?.message || "Failed to export the PPMP Word document.",
            });
        } finally {
            setDownloadingDocx(false);
        }
    };

    const loadPPMP = useCallback(async () => {
        try {
            const response = await getPPMPDetails(id);
            const updatedPPMP = response.data.data;

            setPPMP(updatedPPMP);
            setSelectedItem((currentItem) => currentItem
                ? updatedPPMP.items.find((item) => item.id === currentItem.id) || currentItem
                : currentItem);

            return updatedPPMP;
        } catch (err) {
            console.error(err);

            showAlert({
                type: "error",
                title: "An error occurred",
                message:
                    "Failed to load PPMP items. Please try again.",
            });
        } finally {
            setLoading(false);
        }
    }, [id, showAlert]);

    useEffect(() => {
        void Promise.resolve().then(loadPPMP);
    }, [loadPPMP]);

    const handleEdit = (item) => {
        setSelectedItem(item);
        setShowItemModal(true);
    };

    const handleAdd = () => {
        setSelectedItem(null);
        setShowItemModal(true);
    };

    const refreshAfterItemChange = async () => {
        await loadPPMP();
    };

    const handleDelete = async (itemId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this item?"
        );

        if (!confirmed) return;

        try {
            await deletePPMPItem(itemId);

            await refreshAfterItemChange();

            showAlert({
                type: "success",
                title: "Success",
                message:
                    "PPMP item deleted successfully.",
            });
        } catch (err) {
            console.error(err);

            showAlert({
                type: "error",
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
                return status || "-";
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
                        style={{ color: "var(--brand-primary)" }}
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

    const readyItems = ppmp.items.filter(
        (item) => item.status === "READY"
    ).length;

    const reviewItems = ppmp.items.filter(
        (item) => item.status === "FOR_REVIEW"
    ).length;

    const rejectedItems = ppmp.items.filter(
        (item) => item.status === "REJECTED"
    ).length;

    const isSupplemental = ppmp.ppmp_type === "SUPPLEMENTAL";

    const remainingBudget = Math.max(
        Number(ppmp.ppmp_budget || 0) -
        Number(ppmp.total_budget || 0),
        0
    );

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
        border: "1px solid var(--brand-primary-border)",
        color: "var(--brand-primary-foreground)",
        backgroundColor: "var(--brand-primary)",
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

            <PageTitle
                title="Project Procurement Management Plan Details"
                subtitle="Manage your department procurement plans."
                onBack={() => navigate(-1)}
            />

            {/* =================================================
                SUMMARY CARD (PPMP number, type, department, FY)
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
                            {ppmp.ppmp_number || "-"}
                        </h3>

                    </div>

                    <p className="mb-0 mt-1" style={{ fontSize: "0.88rem", color: MUTED, fontFamily }}>
                        {ppmp.department_name || "Department"} • FY {ppmp.fiscal_year} • {formatCurrency(ppmp.total_budget)}
                    </p>
                </div>

                <div className="d-flex align-items-center gap-2">
                    <span
                        className="badge rounded-pill px-3 py-2"
                        style={{
                            backgroundColor: isSupplemental ? "#FFF3CD" : "#FBE7E7",
                            color: isSupplemental ? "#8A6D00" : "#8B0000",
                            fontWeight: 600,
                            fontSize: "0.75rem",
                        }}
                    >
                        {isSupplemental ? "Supplemental" : "Regular"}
                    </span>
                    <button type="button" className="btn btn-outline-primary btn-sm d-flex align-items-center gap-2"
                        onClick={handleDownloadWord} disabled={downloadingDocx}>
                        <FileDown size={15} />
                        {downloadingDocx ? "Preparing Word…" : "Export Word"}
                    </button>
                </div>
            </div>

            {/* =================================================
                PPMP INFORMATION
            ================================================== */}

            <div className="border rounded mb-4">

                <div
                    className="d-flex align-items-center gap-2 px-3 py-3"
                    style={{ backgroundColor: "#ffffff", color: "var(--brand-primary)", borderRadius: "0.375rem 0.375rem 0 0" }}
                >
                    <span className="fw-bold">PPMP Information</span>
                </div>

                <div className="px-4 pb-3 pt-2">

                    <div className="row g-4">

                        <InfoField label="PPMP Number" cols="col-md-3">
                            {ppmp.ppmp_number || "-"}
                        </InfoField>

                        <InfoField label="Fiscal Year" cols="col-md-3">
                            FY {ppmp.fiscal_year}
                        </InfoField>

                        <InfoField label="Department" cols="col-md-3">
                            {ppmp.department_name || "-"}
                        </InfoField>

                        <InfoField label="PPMP Type" cols="col-md-3">
                            <span
                                className="badge"
                                style={{
                                    backgroundColor: isSupplemental ? "#FFF3CD" : "#FBE7E7",
                                    color: isSupplemental ? "#8A6D00" : "#8B0000",
                                    fontWeight: 600,
                                }}
                            >
                                {isSupplemental ? "Supplemental" : "Regular"}
                            </span>
                        </InfoField>

                        <InfoField label="Source of Funds" cols="col-md-3">
                            {ppmp.source_of_funds || "-"}
                        </InfoField>

                        <InfoField label="PPMP Budget" cols="col-md-3">
                            <span style={{ color: "var(--brand-primary)" }}>
                                {formatCurrency(ppmp.total_budget)}
                            </span>
                        </InfoField>

                        <InfoField label="PPMP Planned" cols="col-md-3">
                            {formatCurrency(ppmp.total_budget)}
                        </InfoField>

                        <InfoField label="Remaining PPMP Budget" cols="col-md-3">
                            <span style={{ color: "#1E7E34" }}>
                                {formatCurrency(remainingBudget)}
                            </span>
                        </InfoField>

                        <InfoField label="Project Description" cols="col-12" plain>
                            {ppmp.project_description || "No project description provided."}
                        </InfoField>

                        <PPMPUACSCategorization
                            ppmp={ppmp}
                            editable={user?.role === "DEPARTMENT_HEAD" && ppmp.status === "DRAFT"}
                            onPPMPUpdate={setPPMP}
                        />

                    </div>

                </div>

            </div>

            {/* =================================================
                ITEM STATUS
            ================================================== */}

            <div className="border rounded mb-4">

                <div
                    className="d-flex align-items-center gap-2 px-3 py-3"
                    style={{ backgroundColor: "#ffffff", color: "var(--brand-primary)", borderRadius: "0.375rem 0.375rem 0 0" }}
                >
                    <span className="fw-bold">Item Status</span>
                </div>

                <div className="px-3 pb-3 pt-1">

                    <div
                        style={{
                            display: "grid",
                            gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
                            gap: "12px",
                        }}
                    >
                        {[
                            { key: "READY", label: "Ready", count: readyItems },
                            { key: "FOR_REVIEW", label: "For Review", count: reviewItems },
                            { key: "REJECTED", label: "Rejected", count: rejectedItems },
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

                <div
                    className="d-flex justify-content-between align-items-center px-3 py-3"
                    style={{
                        backgroundColor: "#ffffff",
                        color: "var(--brand-primary)",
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
                                    backgroundColor: "var(--brand-primary)",
                                    color: "var(--brand-primary-foreground)",
                                    border:
                                        "1px solid var(--brand-primary-border)",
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
                                        "var(--brand-primary)",
                                }}
                            >

                                <th
                                    className="text-uppercase small fw-semibold py-3 ps-3"
                                    style={{
                                        color: "var(--brand-primary-foreground)",
                                        backgroundColor:
                                            "var(--brand-primary)",
                                    }}
                                >
                                    Product
                                </th>

                                <th
                                    className="text-uppercase small fw-semibold py-3"
                                    style={{
                                        color: "var(--brand-primary-foreground)",
                                        backgroundColor:
                                            "var(--brand-primary)",
                                    }}
                                >
                                    Specification
                                </th>

                                <th
                                    className="text-uppercase small fw-semibold py-3"
                                    style={{
                                        color: "var(--brand-primary-foreground)",
                                        backgroundColor:
                                            "var(--brand-primary)",
                                    }}
                                >
                                    Classification
                                </th>

                                <th
                                    className="text-uppercase small fw-semibold py-3 text-center"
                                    style={{
                                        color: "var(--brand-primary-foreground)",
                                        backgroundColor:
                                            "var(--brand-primary)",
                                    }}
                                >
                                    Qty
                                </th>

                                <th
                                    className="text-uppercase small fw-semibold py-3 text-center"
                                    style={{
                                        color: "var(--brand-primary-foreground)",
                                        backgroundColor:
                                            "var(--brand-primary)",
                                    }}
                                >
                                    Unit
                                </th>

                                <th
                                    className="text-uppercase small fw-semibold py-3 text-center"
                                    style={{
                                        color: "var(--brand-primary-foreground)",
                                        backgroundColor:
                                            "var(--brand-primary)",
                                        whiteSpace:
                                            "nowrap",
                                    }}
                                >
                                    Unit Cost
                                </th>

                                <th
                                    className="text-uppercase small fw-semibold py-3 text-center"
                                    style={{
                                        color: "var(--brand-primary-foreground)",
                                        backgroundColor:
                                            "var(--brand-primary)",
                                        whiteSpace:
                                            "nowrap",
                                    }}
                                >
                                    Total
                                </th>

                                <th
                                    className="text-uppercase small fw-semibold py-3 text-center"
                                    style={{
                                        color: "var(--brand-primary-foreground)",
                                        backgroundColor:
                                            "var(--brand-primary)",
                                    }}
                                >
                                    Quarter
                                </th>

                                <th
                                    className="text-uppercase small fw-semibold py-3 text-center"
                                    style={{
                                        color: "var(--brand-primary-foreground)",
                                        backgroundColor:
                                            "var(--brand-primary)",
                                        width: "160px",
                                        whiteSpace:
                                            "nowrap",
                                    }}
                                >
                                    Status
                                </th>

                                <th
                                    className="text-uppercase small fw-semibold py-3 text-center"
                                    style={{
                                        color: "var(--brand-primary-foreground)",
                                        backgroundColor:
                                            "var(--brand-primary)",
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
                                                                    "var(--brand-primary)",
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
                                                            "-"}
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
                                                        "-"}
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
                                                                "-"}
                                                        </div>

                                                        <div>
                                                            <strong>
                                                                Category:
                                                            </strong>{" "}
                                                            {item.item_category ||
                                                                "-"}
                                                        </div>

                                                        <div>
                                                            <strong>
                                                                Standardized:
                                                            </strong>{" "}
                                                            {item.standardized_item ||
                                                                "-"}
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
                                                    "-"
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
                                                        "var(--brand-primary)",
                                                    borderColor:
                                                        "var(--brand-primary)",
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
                onSuccess={refreshAfterItemChange}
            />

        </DepartmentLayout>
    );
};

export default PPMPDetails;
