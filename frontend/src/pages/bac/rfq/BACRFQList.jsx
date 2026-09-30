import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    FileText,
    PenLine,
    Radio,
    Lock,
    Search,
    Download,
    Eye,
    Send,
    ClipboardCheck,
} from "lucide-react";

import BACLayout from "../../../layouts/BACLayout";
import BACPageHeader from "../../../components/bac/BACPageHeader";

import { getRFQs } from "../../../services/rfqService";

const CRIMSON = "#7A1620";
const BORDER = "#E9E7E3";
const fontFamily =
    "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";

const statusColors = {
    DRAFT: { bg: "#F1F1F1", color: "#6B6B6B" },
    PUBLISHED: { bg: "#E0F3F8", color: "#1E86A8" },
    CLOSED: { bg: "#FFF4DA", color: "#B8860B" },
    UNDER_EVALUATION: { bg: "#E0F3F8", color: "#1E86A8" },
    RECOMMENDED: { bg: "#FDE9D7", color: "#9A4B0E" },
    AWARDED: { bg: "#E3F6E8", color: "#1E8E4C" },
    CANCELLED: { bg: "#FCE6E6", color: "#C0392B" },
};

const cardStyle = {
    backgroundColor: "#FFFFFF",
    borderRadius: "14px",
    border: `1px solid ${BORDER}`,
    boxShadow: "0 2px 10px rgba(0,0,0,0.06)",
};

const StatCard = ({ icon: Icon, label, value, subtext }) => (
    <div style={{ ...cardStyle, padding: "16px 18px" }}>
        <div className="d-flex align-items-center gap-2 mb-3">
            <Icon size={17} strokeWidth={1.9} color={CRIMSON} />
            <span
                style={{
                    fontSize: "11px",
                    fontWeight: 800,
                    letterSpacing: "0.06em",
                    color: CRIMSON,
                    fontFamily,
                }}
            >
                {label}
            </span>
        </div>
        <div className="d-flex align-items-baseline gap-2">
            <span
                style={{
                    fontSize: "28px",
                    fontWeight: 800,
                    color: "#1A1A1A",
                    lineHeight: 1.1,
                    fontFamily,
                }}
            >
                {value}
            </span>
            <span
                style={{
                    fontSize: "12px",
                    color: "#7A7A7A",
                    fontFamily,
                }}
            >
                {subtext}
            </span>
        </div>
    </div>
);

const StatusBadge = ({ status }) => {
    const colors = statusColors[status] || {
        bg: "#F1F1F1",
        color: "#6B6B6B",
    };

    return (
        <span
            className="badge rounded-pill px-3 py-2"
            style={{
                backgroundColor: colors.bg,
                color: colors.color,
                fontSize: "0.72rem",
                fontWeight: 700,
                letterSpacing: "0.25px",
                whiteSpace: "nowrap",
            }}
        >
            {String(status || "-").replaceAll("_", " ")}
        </span>
    );
};

const BACRFQList = () => {
    const navigate = useNavigate();

    const [rfqs, setRFQs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");
    const [currentPage, setCurrentPage] = useState(1);

    const pageSize = 10;

    useEffect(() => {
        fetchRFQs();
    }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [search, statusFilter, dateFrom, dateTo]);

    const fetchRFQs = async () => {
        try {
            setLoading(true);
            setErrorMessage("");

            const response = await getRFQs();
            setRFQs(response?.data?.data || []);
        } catch (error) {
            console.error("Error fetching BAC RFQs:", error);
            setErrorMessage(
                error?.response?.data?.message ||
                "Unable to load RFQs. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    const statistics = useMemo(() => ({
        total: rfqs.length,
        draft: rfqs.filter((rfq) => rfq.status === "DRAFT").length,
        published: rfqs.filter((rfq) => rfq.status === "PUBLISHED").length,
        closed: rfqs.filter((rfq) => rfq.status === "CLOSED").length,
        evaluation: rfqs.filter((rfq) =>
            ["CLOSED", "UNDER_EVALUATION", "RECOMMENDED"].includes(rfq.status)
        ).length,
    }), [rfqs]);

    const formatDate = (date) => {
        if (!date) return "-";

        return new Date(date).toLocaleDateString("en-PH", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    };

    const filteredRFQs = useMemo(() => {
        const keyword = search.trim().toLowerCase();

        return rfqs.filter((rfq) => {
            const searchableText = [
                rfq.rfq_number,
                rfq.title,
                rfq.pr_number,
                rfq.department_name,
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();

            const matchesSearch =
                keyword.length === 0 || searchableText.includes(keyword);

            const matchesStatus =
                statusFilter === "ALL" || rfq.status === statusFilter;

            const closing = rfq.closing_date
                ? new Date(rfq.closing_date)
                : null;

            const from = dateFrom ? new Date(`${dateFrom}T00:00:00`) : null;
            const to = dateTo ? new Date(`${dateTo}T23:59:59`) : null;

            const matchesFrom = !from || (closing && closing >= from);
            const matchesTo = !to || (closing && closing <= to);

            return (
                matchesSearch &&
                matchesStatus &&
                matchesFrom &&
                matchesTo
            );
        });
    }, [rfqs, search, statusFilter, dateFrom, dateTo]);

    const pageCount = Math.max(
        1,
        Math.ceil(filteredRFQs.length / pageSize)
    );

    const safePage = Math.min(currentPage, pageCount);

    const visibleRFQs = filteredRFQs.slice(
        (safePage - 1) * pageSize,
        safePage * pageSize
    );

    const handleExport = () => {
        if (!filteredRFQs.length) return;

        const headers = [
            "RFQ Number",
            "Title",
            "PR Number",
            "Department",
            "Closing Date",
            "Status",
            "Invited Suppliers",
            "Quotations",
        ];

        const rows = filteredRFQs.map((rfq) => [
            rfq.rfq_number || "",
            rfq.title || "",
            rfq.pr_number || "",
            rfq.department_name || "",
            rfq.closing_date ? formatDate(rfq.closing_date) : "-",
            rfq.status || "",
            rfq.invited_suppliers ?? 0,
            rfq.quotation_count ?? 0,
        ]);

        const csvContent = [headers, ...rows]
            .map((row) =>
                row
                    .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
                    .join(",")
            )
            .join("\n");

        const blob = new Blob([csvContent], {
            type: "text/csv;charset=utf-8;",
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `bac_rfq_queue_${Date.now()}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const getAction = (rfq) => {
        switch (rfq.status) {
            case "DRAFT":
                return {
                    label: "REVIEW & PUBLISH",
                    icon: <Send size={14} strokeWidth={2} />,
                    route: `/bac/rfq/${rfq.id}`,
                };

            case "PUBLISHED":
                return {
                    label: "VIEW & CLOSE",
                    icon: <Lock size={14} strokeWidth={2} />,
                    route: `/bac/rfq/${rfq.id}`,
                };

            case "CLOSED":
                return {
                    label: "EVALUATE",
                    icon: <ClipboardCheck size={14} strokeWidth={2} />,
                    route: `/bac/evaluation/${rfq.id}`,
                };

            case "UNDER_EVALUATION":
                return {
                    label: "CONTINUE EVALUATION",
                    icon: <ClipboardCheck size={14} strokeWidth={2} />,
                    route: `/bac/evaluation/${rfq.id}`,
                };

            case "RECOMMENDED":
                return {
                    label: "VIEW RFQ",
                    icon: <Eye size={14} strokeWidth={2} />,
                    route: `/bac/rfq/${rfq.id}`,
                };

            default:
                return {
                    label: "VIEW DETAILS",
                    icon: <Eye size={14} strokeWidth={2} />,
                    route: `/bac/rfq/${rfq.id}`,
                };
        }
    };

    return (
        <BACLayout>
            <BACPageHeader
                title="RFQ Processing"
                subtitle="Manage BAC RFQs, publication, closing, and quotation evaluation."
            />

            <div
                style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
                    gap: "16px",
                    marginTop: "16px",
                    marginBottom: "16px",
                }}
            >
                <StatCard
                    icon={FileText}
                    label="TOTAL RFQs"
                    value={statistics.total}
                    subtext="All RFQs"
                />
                <StatCard
                    icon={PenLine}
                    label="DRAFT"
                    value={statistics.draft}
                    subtext="For publication"
                />
                <StatCard
                    icon={Radio}
                    label="PUBLISHED"
                    value={statistics.published}
                    subtext="Open RFQs"
                />
                <StatCard
                    icon={ClipboardCheck}
                    label="FOR EVALUATION"
                    value={statistics.evaluation}
                    subtext="BAC queue"
                />
            </div>

            <div
                style={{
                    ...cardStyle,
                    padding: "15px 18px",
                    marginBottom: "16px",
                }}
            >
                <div
                    className="d-flex align-items-center gap-2 flex-wrap"
                    style={{ fontFamily }}
                >
                    <div
                        style={{
                            position: "relative",
                            flex: "1 1 260px",
                            maxWidth: "360px",
                        }}
                    >
                        <Search
                            size={16}
                            color="#8A8A8A"
                            style={{
                                position: "absolute",
                                left: "13px",
                                top: "50%",
                                transform: "translateY(-50%)",
                                pointerEvents: "none",
                            }}
                        />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search RFQ, PR, department..."
                            style={{
                                width: "100%",
                                height: "40px",
                                borderRadius: "10px",
                                border: "1px solid #E4E1DC",
                                padding: "0 12px 0 36px",
                                outline: "none",
                                fontSize: "13.5px",
                                fontFamily,
                            }}
                        />
                    </div>

                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        style={{
                            height: "40px",
                            minWidth: "170px",
                            borderRadius: "10px",
                            border: "1px solid #E4E1DC",
                            padding: "0 12px",
                            outline: "none",
                            fontSize: "13.5px",
                            fontFamily,
                            backgroundColor: "#FFFFFF",
                        }}
                    >
                        <option value="ALL">All Status</option>
                        <option value="DRAFT">Draft</option>
                        <option value="PUBLISHED">Published</option>
                        <option value="CLOSED">Closed</option>
                        <option value="UNDER_EVALUATION">Under Evaluation</option>
                        <option value="RECOMMENDED">Recommended</option>
                        <option value="AWARDED">Awarded</option>
                        <option value="CANCELLED">Cancelled</option>
                    </select>

                    <div className="d-flex align-items-center gap-2">
                        <span style={{ fontSize: "12px", color: "#7A7A7A" }}>
                            From
                        </span>
                        <input
                            type="date"
                            value={dateFrom}
                            onChange={(e) => setDateFrom(e.target.value)}
                            style={{
                                height: "40px",
                                borderRadius: "10px",
                                border: "1px solid #E4E1DC",
                                padding: "0 10px",
                                fontSize: "13px",
                                fontFamily,
                            }}
                        />
                    </div>

                    <div className="d-flex align-items-center gap-2">
                        <span style={{ fontSize: "12px", color: "#7A7A7A" }}>
                            To
                        </span>
                        <input
                            type="date"
                            value={dateTo}
                            onChange={(e) => setDateTo(e.target.value)}
                            style={{
                                height: "40px",
                                borderRadius: "10px",
                                border: "1px solid #E4E1DC",
                                padding: "0 10px",
                                fontSize: "13px",
                                fontFamily,
                            }}
                        />
                    </div>

                    <button
                        type="button"
                        onClick={handleExport}
                        disabled={!filteredRFQs.length}
                        className="btn ms-auto"
                        style={{
                            height: "40px",
                            borderRadius: "8px",
                            padding: "0 15px",
                            backgroundColor: filteredRFQs.length
                                ? CRIMSON
                                : "#D7D7D7",
                            color: "#FFFFFF",
                            border: "none",
                            fontWeight: 700,
                            fontSize: "12.5px",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "7px",
                        }}
                    >
                        <Download size={14} />
                        Export
                    </button>
                </div>
            </div>

            {errorMessage && (
                <div className="alert alert-danger" role="alert">
                    {errorMessage}
                    <button
                        type="button"
                        className="btn btn-sm ms-2"
                        onClick={fetchRFQs}
                        style={{ border: "1px solid currentColor" }}
                    >
                        Retry
                    </button>
                </div>
            )}

            <div
                className="table-responsive"
                style={{
                    ...cardStyle,
                    overflowX: "auto",
                }}
            >
                <div
                    style={{
                        padding: "14px 18px",
                        borderBottom: `1px solid ${BORDER}`,
                        fontFamily,
                    }}
                >
                    <div style={{ fontWeight: 800, color: CRIMSON, fontSize: "14px" }}>
                        BAC RFQ Queue
                    </div>
                    <div style={{ color: "#7A7A7A", fontSize: "12px", marginTop: "2px" }}>
                        Publication, closing, and quotation-evaluation actions are shown according to RFQ status.
                    </div>
                </div>

                <table className="table align-middle mb-0">
                    <thead>
                        <tr style={{ backgroundColor: CRIMSON }}>
                            <th className="text-uppercase small fw-semibold py-3 ps-3 text-white" style={{ backgroundColor: CRIMSON, whiteSpace: "nowrap" }}>
                                RFQ Number
                            </th>
                            <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: CRIMSON, whiteSpace: "nowrap" }}>
                                PR Number
                            </th>
                            <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: CRIMSON }}>
                                Department
                            </th>
                            <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: CRIMSON, whiteSpace: "nowrap" }}>
                                Closing Date
                            </th>
                            <th className="text-uppercase small fw-semibold py-3 text-white text-center" style={{ backgroundColor: CRIMSON, whiteSpace: "nowrap" }}>
                                Status
                            </th>
                            <th className="text-uppercase small fw-semibold py-3 text-white text-center" style={{ backgroundColor: CRIMSON, whiteSpace: "nowrap" }}>
                                Invited
                            </th>
                            <th className="text-uppercase small fw-semibold py-3 text-white text-center" style={{ backgroundColor: CRIMSON, whiteSpace: "nowrap" }}>
                                Quotations
                            </th>
                            <th className="text-uppercase small fw-semibold py-3 pe-3 text-white text-center" style={{ backgroundColor: CRIMSON, whiteSpace: "nowrap" }}>
                                Action
                            </th>
                        </tr>
                    </thead>

                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan="8" className="text-center py-5">
                                    <div className="spinner-border" style={{ color: CRIMSON }} />
                                </td>
                            </tr>
                        ) : visibleRFQs.length === 0 ? (
                            <tr>
                                <td colSpan="8" className="text-center py-5 text-muted">
                                    No RFQs found in the current filter.
                                </td>
                            </tr>
                        ) : (
                            visibleRFQs.map((rfq) => {
                                const action = getAction(rfq);

                                return (
                                    <tr key={rfq.id}>
                                        <td className="ps-3" style={{ whiteSpace: "nowrap" }}>
                                            <div style={{ fontWeight: 700, color: "#2B2B2B" }}>
                                                {rfq.rfq_number || "-"}
                                            </div>
                                            <div style={{ fontSize: "11.5px", color: "#747474", marginTop: "2px" }}>
                                                {rfq.title || "-"}
                                            </div>
                                        </td>

                                        <td style={{ whiteSpace: "nowrap" }}>
                                            {rfq.pr_number || "-"}
                                        </td>

                                        <td>{rfq.department_name || "-"}</td>

                                        <td style={{ whiteSpace: "nowrap" }}>
                                            {formatDate(rfq.closing_date)}
                                        </td>

                                        <td className="text-center">
                                            <StatusBadge status={rfq.status} />
                                        </td>

                                        <td className="text-center">
                                            {rfq.invited_suppliers ?? 0}
                                        </td>

                                        <td className="text-center">
                                            {rfq.quotation_count ?? 0}
                                        </td>

                                        <td className="text-center pe-3">
                                            <button
                                                type="button"
                                                onClick={() => navigate(action.route)}
                                                style={{
                                                    display: "inline-flex",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                    gap: "6px",
                                                    minWidth: "148px",
                                                    border: "none",
                                                    borderRadius: "7px",
                                                    padding: "8px 11px",
                                                    backgroundColor: CRIMSON,
                                                    color: "#FFFFFF",
                                                    fontSize: "11.5px",
                                                    fontWeight: 700,
                                                    cursor: "pointer",
                                                    fontFamily,
                                                    whiteSpace: "nowrap",
                                                }}
                                            >
                                                {action.icon}
                                                {action.label}
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>

            <div className="d-flex justify-content-between align-items-center mt-3">
                <span className="small text-muted">
                    Showing {filteredRFQs.length === 0 ? 0 : (safePage - 1) * pageSize + 1}-
                    {Math.min(safePage * pageSize, filteredRFQs.length)} of {filteredRFQs.length} RFQs
                </span>

                <nav>
                    <ul className="pagination pagination-sm mb-0">
                        <li className={`page-item ${safePage === 1 ? "disabled" : ""}`}>
                            <button
                                className="page-link"
                                onClick={() =>
                                    setCurrentPage((prev) => Math.max(prev - 1, 1))
                                }
                            >
                                ‹
                            </button>
                        </li>

                        {Array.from({ length: pageCount }, (_, index) => (
                            <li
                                className={`page-item ${safePage === index + 1 ? "active" : ""}`}
                                key={index + 1}
                            >
                                <button
                                    className="page-link"
                                    style={
                                        safePage === index + 1
                                            ? {
                                                backgroundColor: CRIMSON,
                                                borderColor: CRIMSON,
                                            }
                                            : {}
                                    }
                                    onClick={() => setCurrentPage(index + 1)}
                                >
                                    {index + 1}
                                </button>
                            </li>
                        ))}

                        <li
                            className={`page-item ${safePage === pageCount ? "disabled" : ""}`}
                        >
                            <button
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
        </BACLayout>
    );
};

export default BACRFQList;
