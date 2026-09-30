import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    FaEye,
    FaSearch,
    FaSyncAlt,
    FaClipboardCheck,
    FaMoneyBillWave,
    FaBuilding,
} from "react-icons/fa";

import ProcurementHeadLayout from "../../../layouts/ProcurementHeadLayout";
import { getAwardRecommendations } from "../../../services/procurementService";

const CRIMSON = "#8B0000";
const INK = "#1A1A1A";
const MUTED = "#737373";
const BORDER = "#E7E2DD";
const SOFT = "#FAF8F6";

const fontFamily =
    'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-PH", {
        style: "currency",
        currency: "PHP",
        minimumFractionDigits: 2,
    }).format(Number(amount || 0));

const formatDate = (date) => {
    if (!date) return "-";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return "-";

    return parsed.toLocaleDateString("en-PH", {
        year: "numeric",
        month: "short",
        day: "numeric",
    });
};

const statusBadge = (status) => {
    switch (status) {
        case "RECOMMENDED":
            return {
                label: "Awaiting Approval",
                bg: "#E6F4EA",
                color: "#1E7E34",
            };

        case "AWARDED":
            return {
                label: "Awarded",
                bg: "#E3F0FF",
                color: "#1560BD",
            };

        default:
            return {
                label: status
                    ? String(status).replaceAll("_", " ")
                    : "Unknown",
                bg: "#EAEAEA",
                color: "#555555",
            };
    }
};

const StatCard = ({ icon, label, value, valueColor = INK }) => (
    <div className="col-md-4">
        <div
            className="h-100 p-3"
            style={{
                backgroundColor: "#fff",
                border: `1px solid ${BORDER}`,
                borderRadius: "12px",
                boxShadow: "0 2px 10px rgba(0, 0, 0, 0.02)",
            }}
        >
            <div className="d-flex align-items-center gap-2 mb-2">
                <span
                    className="d-inline-flex align-items-center justify-content-center"
                    style={{
                        width: "30px",
                        height: "30px",
                        borderRadius: "8px",
                        backgroundColor: "#F8ECEC",
                        color: CRIMSON,
                    }}
                >
                    {icon}
                </span>

                <span
                    className="small text-muted"
                    style={{ fontWeight: 600 }}
                >
                    {label}
                </span>
            </div>

            <div
                style={{
                    fontSize: "1.65rem",
                    lineHeight: 1.2,
                    fontWeight: 800,
                    color: valueColor,
                    wordBreak: "break-word",
                }}
            >
                {value}
            </div>
        </div>
    </div>
);

const AwardRecommendationList = () => {
    const navigate = useNavigate();

    const [recommendations, setRecommendations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [currentPage, setCurrentPage] = useState(1);

    const pageSize = 10;

    useEffect(() => {
        loadRecommendations();
    }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [search]);

    const loadRecommendations = async (isRefresh = false) => {
        try {
            if (isRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            setError("");

            const response = await getAwardRecommendations();

            // procurementService.js already returns response.data,
            // while the backend response contains { success, data, count }.
            const data = Array.isArray(response?.data) ? response.data : [];

            setRecommendations(data);
        } catch (err) {
            console.error(err);

            setRecommendations([]);

            setError(
                err?.response?.data?.message ||
                "Unable to load award recommendations."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const filteredRecommendations = useMemo(() => {
        const query = search.trim().toLowerCase();

        if (!query) {
            return recommendations;
        }

        return recommendations.filter((item) => {
            const searchableValues = [
                item?.rfq_number,
                item?.pr_number,
                item?.department,
                item?.recommended_supplier,
                item?.status,
                String(item?.recommended_amount ?? ""),
            ];

            return searchableValues
                .filter(Boolean)
                .some((value) =>
                    String(value).toLowerCase().includes(query)
                );
        });
    }, [recommendations, search]);

    const pageCount = Math.max(
        1,
        Math.ceil(filteredRecommendations.length / pageSize)
    );

    const safePage = Math.min(currentPage, pageCount);

    const visibleRecommendations = filteredRecommendations.slice(
        (safePage - 1) * pageSize,
        safePage * pageSize
    );

    const awaitingCount = recommendations.filter(
        (item) => item?.status === "RECOMMENDED"
    ).length;

    const totalRecommendedValue = recommendations.reduce(
        (total, item) => total + Number(item?.recommended_amount || 0),
        0
    );

    const uniqueSuppliersCount = new Set(
        recommendations
            .map((item) => String(item?.recommended_supplier || "").trim())
            .filter(Boolean)
    ).size;

    const firstVisibleRow =
        filteredRecommendations.length === 0
            ? 0
            : (safePage - 1) * pageSize + 1;

    const lastVisibleRow = Math.min(
        safePage * pageSize,
        filteredRecommendations.length
    );

    const handleReview = (rfqId) => {
        if (!rfqId) return;

        navigate(`/head/recommendations/${rfqId}`);
    };

    if (loading) {
        return (
            <ProcurementHeadLayout>
                <div
                    className="d-flex flex-column justify-content-center align-items-center"
                    style={{ minHeight: "420px" }}
                >
                    <div
                        className="spinner-border mb-3"
                        style={{ color: CRIMSON }}
                        role="status"
                    />

                    <div
                        className="small text-muted"
                        style={{ fontWeight: 500 }}
                    >
                        Loading award recommendations...
                    </div>
                </div>
            </ProcurementHeadLayout>
        );
    }

    return (
        <ProcurementHeadLayout>
            <div style={{ fontFamily }}>
                {/* Header */}
                <div
                    className="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-4"
                >
                    <div>
                        <div className="d-flex align-items-center gap-2 mb-1">
                            <div
                                className="d-flex align-items-center justify-content-center"
                                style={{
                                    width: "34px",
                                    height: "34px",
                                    borderRadius: "9px",
                                    backgroundColor: "#F8ECEC",
                                    color: CRIMSON,
                                }}
                            >
                                <FaClipboardCheck size={16} />
                            </div>

                            <h4
                                className="mb-0 fw-bold"
                                style={{
                                    color: INK,
                                    fontSize: "1.45rem",
                                }}
                            >
                                Award Recommendations
                            </h4>
                        </div>

                        <p
                            className="mb-0 text-muted"
                            style={{
                                fontSize: "0.88rem",
                                marginLeft: "46px",
                            }}
                        >
                            Review BAC supplier recommendations before final
                            approval and award.
                        </p>
                    </div>

                    <button
                        type="button"
                        className="btn btn-sm d-inline-flex align-items-center"
                        onClick={() => loadRecommendations(true)}
                        disabled={refreshing}
                        style={{
                            border: `1px solid ${BORDER}`,
                            backgroundColor: "#fff",
                            color: CRIMSON,
                            borderRadius: "8px",
                            fontWeight: 600,
                            padding: "8px 12px",
                        }}
                    >
                        <FaSyncAlt
                            className={`me-2 ${refreshing ? "fa-spin" : ""
                                }`}
                            size={12}
                        />

                        {refreshing ? "Refreshing..." : "Refresh"}
                    </button>
                </div>

                {/* Error */}
                {error && (
                    <div
                        className="alert alert-danger d-flex justify-content-between align-items-center gap-3 mb-4"
                        role="alert"
                    >
                        <span>{error}</span>

                        <button
                            type="button"
                            className="btn btn-sm btn-danger flex-shrink-0"
                            onClick={() => loadRecommendations()}
                        >
                            Try Again
                        </button>
                    </div>
                )}

                {/* Summary Cards */}
                <div className="row g-3 mb-4">
                    <StatCard
                        icon={<FaClipboardCheck size={13} />}
                        label="Awaiting Procurement Head Approval"
                        value={awaitingCount}
                        valueColor={CRIMSON}
                    />

                    <StatCard
                        icon={<FaMoneyBillWave size={13} />}
                        label="Total Recommended Value"
                        value={formatCurrency(totalRecommendedValue)}
                    />

                    <StatCard
                        icon={<FaBuilding size={13} />}
                        label="Recommended Suppliers"
                        value={uniqueSuppliersCount}
                    />
                </div>

                {/* Search / Queue Info */}
                <div
                    className="mb-3"
                    style={{
                        backgroundColor: "#fff",
                        border: `1px solid ${BORDER}`,
                        borderRadius: "12px",
                        padding: "12px 14px",
                    }}
                >
                    <div className="row g-2 align-items-center">
                        <div className="col-lg-8">
                            <div className="input-group">
                                <span className="input-group-text bg-white">
                                    <FaSearch
                                        size={13}
                                        color={MUTED}
                                    />
                                </span>

                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Search RFQ, PR, department, supplier, amount, or status..."
                                    value={search}
                                    onChange={(event) =>
                                        setSearch(event.target.value)
                                    }
                                    aria-label="Search award recommendations"
                                    style={{
                                        borderLeft: 0,
                                        boxShadow: "none",
                                    }}
                                />

                                {search && (
                                    <button
                                        type="button"
                                        className="btn btn-outline-secondary"
                                        onClick={() => setSearch("")}
                                        style={{
                                            borderLeft: 0,
                                        }}
                                    >
                                        Clear
                                    </button>
                                )}
                            </div>
                        </div>

                        <div className="col-lg-4">
                            <div
                                className="d-flex justify-content-lg-end align-items-center"
                                style={{
                                    minHeight: "38px",
                                }}
                            >
                                <span
                                    className="small text-muted"
                                    style={{ fontWeight: 500 }}
                                >
                                    {search.trim()
                                        ? `Filtered from ${recommendations.length} recommendation${recommendations.length === 1
                                            ? ""
                                            : "s"
                                        }`
                                        : `${recommendations.length} recommendation${recommendations.length === 1
                                            ? ""
                                            : "s"
                                        } in queue`}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Table */}
                <div
                    className="table-responsive"
                    style={{
                        backgroundColor: "#fff",
                        border: `1px solid ${BORDER}`,
                        borderRadius: "12px",
                        overflow: "hidden",
                        boxShadow: "0 2px 10px rgba(0, 0, 0, 0.02)",
                    }}
                >
                    <table className="table align-middle mb-0">
                        <thead>
                            <tr style={{ backgroundColor: CRIMSON }}>
                                <th
                                    className="text-white ps-3 py-3"
                                    style={{
                                        fontSize: "0.78rem",
                                        whiteSpace: "nowrap",
                                    }}
                                >
                                    RFQ
                                </th>

                                <th
                                    className="text-white py-3"
                                    style={{ fontSize: "0.78rem" }}
                                >
                                    PR
                                </th>

                                <th
                                    className="text-white py-3"
                                    style={{ fontSize: "0.78rem" }}
                                >
                                    Department
                                </th>

                                <th
                                    className="text-white py-3"
                                    style={{ fontSize: "0.78rem", minWidth: "180px" }}
                                >
                                    Recommended Supplier
                                </th>

                                <th
                                    className="text-white py-3 text-end"
                                    style={{
                                        fontSize: "0.78rem",
                                        whiteSpace: "nowrap",
                                    }}
                                >
                                    Recommended Amount
                                </th>

                                <th
                                    className="text-white py-3 text-center"
                                    style={{
                                        fontSize: "0.78rem",
                                        whiteSpace: "nowrap",
                                    }}
                                >
                                    BAC Recommendation
                                </th>

                                <th
                                    className="text-white py-3 text-center"
                                    style={{
                                        fontSize: "0.78rem",
                                        whiteSpace: "nowrap",
                                    }}
                                >
                                    Status
                                </th>

                                <th
                                    className="text-white py-3 pe-3 text-center"
                                    style={{ fontSize: "0.78rem" }}
                                >
                                    Action
                                </th>
                            </tr>
                        </thead>

                        <tbody>
                            {visibleRecommendations.map((item) => {
                                const badge = statusBadge(item?.status);

                                return (
                                    <tr
                                        key={item.id}
                                        style={{
                                            borderTop: `1px solid ${BORDER}`,
                                        }}
                                    >
                                        <td className="ps-3">
                                            <div
                                                className="fw-bold"
                                                style={{ color: INK }}
                                            >
                                                {item?.rfq_number || "-"}
                                            </div>

                                            <div
                                                className="small text-muted mt-1"
                                                style={{
                                                    fontSize: "0.72rem",
                                                }}
                                            >
                                                Award recommendation
                                            </div>
                                        </td>

                                        <td>
                                            <span
                                                className="fw-semibold"
                                                style={{ color: INK }}
                                            >
                                                {item?.pr_number || "-"}
                                            </span>
                                        </td>

                                        <td>
                                            <span
                                                style={{
                                                    color: "#444",
                                                    fontSize: "0.88rem",
                                                }}
                                            >
                                                {item?.department || "-"}
                                            </span>
                                        </td>

                                        <td>
                                            <div
                                                className="fw-semibold"
                                                style={{
                                                    color: INK,
                                                    lineHeight: 1.35,
                                                }}
                                            >
                                                {item?.recommended_supplier ||
                                                    "-"}
                                            </div>

                                            <div
                                                className="small text-muted mt-1"
                                                style={{
                                                    fontSize: "0.72rem",
                                                }}
                                            >
                                                BAC recommended supplier
                                            </div>
                                        </td>

                                        <td className="text-end">
                                            <div
                                                className="fw-bold"
                                                style={{
                                                    color: CRIMSON,
                                                    whiteSpace: "nowrap",
                                                }}
                                            >
                                                {formatCurrency(
                                                    item?.recommended_amount
                                                )}
                                            </div>
                                        </td>

                                        <td className="text-center">
                                            <span
                                                className="small"
                                                style={{
                                                    color: MUTED,
                                                    whiteSpace: "nowrap",
                                                }}
                                            >
                                                {formatDate(
                                                    item?.recommended_at
                                                )}
                                            </span>
                                        </td>

                                        <td className="text-center">
                                            <span
                                                className="badge rounded-pill px-3 py-2"
                                                style={{
                                                    backgroundColor: badge.bg,
                                                    color: badge.color,
                                                    fontWeight: 700,
                                                    fontSize: "0.72rem",
                                                }}
                                            >
                                                {badge.label}
                                            </span>
                                        </td>

                                        <td className="text-center pe-3">
                                            <button
                                                type="button"
                                                className="btn btn-sm d-inline-flex align-items-center"
                                                onClick={() =>
                                                    handleReview(item?.id)
                                                }
                                                title={`Review ${item?.rfq_number || "award recommendation"}`}
                                                style={{
                                                    backgroundColor: CRIMSON,
                                                    color: "#fff",
                                                    border: "none",
                                                    borderRadius: "7px",
                                                    padding: "7px 12px",
                                                    fontWeight: 600,
                                                }}
                                            >
                                                <FaEye
                                                    size={12}
                                                    className="me-1"
                                                />
                                                Review
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}

                            {visibleRecommendations.length === 0 && (
                                <tr>
                                    <td
                                        colSpan="8"
                                        className="text-center"
                                        style={{ padding: "56px 20px" }}
                                    >
                                        <div
                                            className="mx-auto mb-3 d-flex align-items-center justify-content-center"
                                            style={{
                                                width: "50px",
                                                height: "50px",
                                                borderRadius: "12px",
                                                backgroundColor: SOFT,
                                                color: MUTED,
                                            }}
                                        >
                                            <FaClipboardCheck size={20} />
                                        </div>

                                        <div
                                            className="fw-semibold mb-1"
                                            style={{ color: INK }}
                                        >
                                            {search.trim()
                                                ? "No matching recommendations"
                                                : "No award recommendations yet"}
                                        </div>

                                        <div
                                            className="small text-muted"
                                            style={{
                                                maxWidth: "480px",
                                                margin: "0 auto",
                                                lineHeight: 1.6,
                                            }}
                                        >
                                            {search.trim()
                                                ? "Try a different search term or clear the search to view the complete queue."
                                                : "BAC recommendations will appear here once a supplier has been recommended for Procurement Head approval."}
                                        </div>

                                        {search.trim() && (
                                            <button
                                                type="button"
                                                className="btn btn-sm mt-3"
                                                onClick={() => setSearch("")}
                                                style={{
                                                    border: `1px solid ${BORDER}`,
                                                    backgroundColor: "#fff",
                                                    color: CRIMSON,
                                                    borderRadius: "7px",
                                                    fontWeight: 600,
                                                }}
                                            >
                                                Clear Search
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mt-3">
                    <div
                        className="text-muted small"
                        style={{ fontWeight: 500 }}
                    >
                        {filteredRecommendations.length > 0
                            ? `Showing ${firstVisibleRow}-${lastVisibleRow} of ${filteredRecommendations.length}`
                            : "Showing 0 recommendations"}
                    </div>

                    <div className="d-flex gap-2 align-items-center">
                        <button
                            type="button"
                            className="btn btn-sm"
                            disabled={safePage <= 1}
                            onClick={() =>
                                setCurrentPage((page) =>
                                    Math.max(1, page - 1)
                                )
                            }
                            style={{
                                border: `1px solid ${BORDER}`,
                                backgroundColor: "#fff",
                                color: safePage <= 1 ? "#AAA" : INK,
                                borderRadius: "7px",
                                fontWeight: 600,
                            }}
                        >
                            Previous
                        </button>

                        <span
                            className="small fw-semibold px-1"
                            style={{ color: INK }}
                        >
                            Page {safePage} of {pageCount}
                        </span>

                        <button
                            type="button"
                            className="btn btn-sm"
                            disabled={safePage >= pageCount}
                            onClick={() =>
                                setCurrentPage((page) =>
                                    Math.min(pageCount, page + 1)
                                )
                            }
                            style={{
                                border: `1px solid ${BORDER}`,
                                backgroundColor: "#fff",
                                color:
                                    safePage >= pageCount ? "#AAA" : INK,
                                borderRadius: "7px",
                                fontWeight: 600,
                            }}
                        >
                            Next
                        </button>
                    </div>
                </div>
            </div>
        </ProcurementHeadLayout>
    );
};

export default AwardRecommendationList;
