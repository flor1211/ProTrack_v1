import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Archive,
    ArrowRight,
    CalendarDays,
    CheckCircle2,
    ClipboardList,
    Download,
    FileClock,
    FileText,
    Filter,
    RefreshCw,
    Search,
    Send,
    Users,
} from "lucide-react";

import ProcurementStaffLayout from "../../../layouts/ProcurementStaffLayout";
import ProcurementPageHeader from "../../../components/procurement/ProcurementPageHeader";

import { getRFQs } from "../../../services/rfqService";

const CRIMSON = "#8B0000";
const INK = "#1A1A1A";
const MUTED = "#747474";
const BORDER = "#E6E1DC";
const SOFT = "#F8F6F3";
const BLUE = "#2867A8";
const GREEN = "#1E8E4C";
const WARNING = "#9A7200";
const PURPLE = "#6B4BA1";
const ORANGE = "#A95A12";
const RED = "#C0392B";

const fontFamily =
    'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

const pageSize = 10;

const cardStyle = {
    backgroundColor: "#FFFFFF",
    border: `1px solid ${BORDER}`,
    borderRadius: "14px",
};

const iconCircle = (background, color) => ({
    width: "34px",
    height: "34px",
    borderRadius: "10px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: background,
    color,
    flexShrink: 0,
});

const statusMeta = {
    DRAFT: {
        label: "Draft",
        background: "#F1F1F1",
        color: "#646464",
        description: "Staff preparation",
    },
    PUBLISHED: {
        label: "Published",
        background: "#E8F2FF",
        color: BLUE,
        description: "Open for supplier responses",
    },
    CLOSED: {
        label: "Closed",
        background: "#FFF4DA",
        color: WARNING,
        description: "Ready for evaluation",
    },
    UNDER_EVALUATION: {
        label: "Under Evaluation",
        background: "#E9F1FA",
        color: BLUE,
        description: "Quotation evaluation",
    },
    RECOMMENDED: {
        label: "Recommended",
        background: "#F4EAFB",
        color: PURPLE,
        description: "Award recommendation",
    },
    AWARDED: {
        label: "Awarded",
        background: "#E3F6E8",
        color: GREEN,
        description: "Supplier awarded",
    },
    CANCELLED: {
        label: "Cancelled",
        background: "#FCE6E6",
        color: RED,
        description: "RFQ cancelled",
    },
};

const getStatusMeta = (status) =>
    statusMeta[status] || {
        label: String(status || "Unknown")
            .replaceAll("_", " ")
            .replace(/\b\w/g, (letter) => letter.toUpperCase()),
        background: "#F1F1F1",
        color: "#646464",
        description: "RFQ status",
    };

const formatDate = (value, includeTime = false) => {
    if (!value) return "-";

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "-";

    return date.toLocaleString("en-PH", {
        year: "numeric",
        month: "short",
        day: "numeric",
        ...(includeTime
            ? {
                hour: "2-digit",
                minute: "2-digit",
            }
            : {}),
    });
};

const formatCurrency = (value) => {
    const amount = Number(value);
    if (Number.isNaN(amount)) return "-";

    return amount.toLocaleString("en-PH", {
        style: "currency",
        currency: "PHP",
    });
};

const getDeadlineInfo = (closingDate, status) => {
    if (!closingDate) {
        return { label: "No closing date", color: MUTED };
    }

    if (["CLOSED", "UNDER_EVALUATION", "RECOMMENDED", "AWARDED", "CANCELLED"].includes(status)) {
        return { label: "Closed", color: MUTED };
    }

    const closing = new Date(closingDate);
    if (Number.isNaN(closing.getTime())) {
        return { label: "Invalid date", color: MUTED };
    }

    const today = new Date();
    const startToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const startClosing = new Date(
        closing.getFullYear(),
        closing.getMonth(),
        closing.getDate()
    );
    const daysLeft = Math.ceil((startClosing - startToday) / 86400000);

    if (daysLeft < 0) return { label: "Past due", color: RED };
    if (daysLeft === 0) return { label: "Closes today", color: RED };
    if (daysLeft === 1) return { label: "Closes tomorrow", color: ORANGE };
    if (daysLeft <= 3) return { label: `${daysLeft} days left`, color: ORANGE };

    return { label: `${daysLeft} days left`, color: GREEN };
};

const getNextAction = (rfq) => {
    switch (rfq.status) {
        case "DRAFT":
            return {
                label: "Continue preparation",
                tone: "staff",
                description: "Review the RFQ and supplier invitations.",
            };
        case "PUBLISHED":
            return {
                label: "Monitor responses",
                tone: "bac",
                description: "The RFQ is published and supplier responses are being collected.",
            };
        case "CLOSED":
        case "UNDER_EVALUATION":
            return {
                label: "View evaluation stage",
                tone: "bac",
                description: "BAC handles quotation evaluation and supplier recommendation.",
            };
        case "RECOMMENDED":
            return {
                label: "View recommendation",
                tone: "head",
                description: "The supplier recommendation is ready for Procurement Head action.",
            };
        case "AWARDED":
            return {
                label: "View awarded RFQ",
                tone: "done",
                description: "The RFQ has already been awarded.",
            };
        case "CANCELLED":
            return {
                label: "View RFQ record",
                tone: "muted",
                description: "This RFQ is no longer active.",
            };
        default:
            return {
                label: "View RFQ",
                tone: "muted",
                description: "Open the RFQ record for details.",
            };
    }
};

const nextActionStyles = {
    staff: { background: "#FFF1F0", color: CRIMSON },
    bac: { background: "#EEF5FD", color: BLUE },
    head: { background: "#F4EAFB", color: PURPLE },
    done: { background: "#EAF7EE", color: GREEN },
    muted: { background: SOFT, color: MUTED },
};

const exportToCSV = (rows, filename) => {
    if (!rows.length) return;

    const headers = Object.keys(rows[0]);
    const csvLines = [
        headers.join(","),
        ...rows.map((row) =>
            headers
                .map((header) => {
                    const value = String(row[header] ?? "");
                    return `"${value.replace(/"/g, '""')}"`;
                })
                .join(",")
        ),
    ];

    const blob = new Blob([csvLines.join("\n")], {
        type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
};

const StatusBadge = ({ status }) => {
    const meta = getStatusMeta(status);

    return (
        <div
            style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                padding: "5px 9px",
                borderRadius: "999px",
                backgroundColor: meta.background,
                color: meta.color,
                fontSize: "10px",
                fontWeight: 850,
                letterSpacing: "0.02em",
                whiteSpace: "nowrap",
                fontFamily,
            }}
        >
            <span
                style={{
                    width: "6px",
                    height: "6px",
                    borderRadius: "50%",
                    backgroundColor: meta.color,
                }}
            />
            {meta.label}
        </div>
    );
};

const StaffRFQList = () => {
    const navigate = useNavigate();

    const [rfqs, setRFQs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");
    const [currentPage, setCurrentPage] = useState(1);

    useEffect(() => {
        loadRFQs();
    }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [search, statusFilter, dateFrom, dateTo]);

    const loadRFQs = async ({ refresh = false } = {}) => {
        try {
            if (refresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            setError("");

            const response = await getRFQs();
            const data = response?.data?.data ?? response?.data ?? [];

            setRFQs(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error("Error fetching Staff RFQs:", err);
            setError(
                err?.response?.data?.message ||
                err?.response?.data?.detail ||
                "Unable to load RFQs. Please try again."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const statistics = useMemo(() => {
        const quotationTotal = rfqs.reduce(
            (sum, rfq) => sum + Number(rfq?.quotation_count || 0),
            0
        );

        return {
            total: rfqs.length,
            draft: rfqs.filter((rfq) => rfq.status === "DRAFT").length,
            published: rfqs.filter((rfq) => rfq.status === "PUBLISHED").length,
            evaluation: rfqs.filter((rfq) =>
                ["CLOSED", "UNDER_EVALUATION"].includes(rfq.status)
            ).length,
            awarded: rfqs.filter((rfq) => rfq.status === "AWARDED").length,
            quotations: quotationTotal,
        };
    }, [rfqs]);

    const filteredRFQs = useMemo(() => {
        const keyword = search.trim().toLowerCase();

        return rfqs.filter((rfq) => {
            const searchValues = [
                rfq?.rfq_number,
                rfq?.title,
                rfq?.pr_number,
                rfq?.department_name,
                rfq?.procurement_method,
            ]
                .filter(Boolean)
                .map((value) => String(value).toLowerCase());

            const matchesSearch =
                !keyword || searchValues.some((value) => value.includes(keyword));

            const matchesStatus =
                statusFilter === "ALL" || rfq.status === statusFilter;

            const closingDate = rfq?.closing_date
                ? new Date(rfq.closing_date)
                : null;

            const matchesFrom =
                !dateFrom ||
                (closingDate &&
                    !Number.isNaN(closingDate.getTime()) &&
                    closingDate >= new Date(`${dateFrom}T00:00:00`));

            const matchesTo =
                !dateTo ||
                (closingDate &&
                    !Number.isNaN(closingDate.getTime()) &&
                    closingDate <= new Date(`${dateTo}T23:59:59.999`));

            return matchesSearch && matchesStatus && matchesFrom && matchesTo;
        });
    }, [rfqs, search, statusFilter, dateFrom, dateTo]);

    const pageCount = Math.max(1, Math.ceil(filteredRFQs.length / pageSize));
    const safePage = Math.min(currentPage, pageCount);
    const visibleRFQs = filteredRFQs.slice(
        (safePage - 1) * pageSize,
        safePage * pageSize
    );

    const handleExport = () => {
        const rows = filteredRFQs.map((rfq) => ({
            "RFQ Number": rfq?.rfq_number || "-",
            Title: rfq?.title || "-",
            "PR Number": rfq?.pr_number || "-",
            Department: rfq?.department_name || "-",
            "Closing Date": rfq?.closing_date
                ? formatDate(rfq.closing_date, true)
                : "-",
            Status: getStatusMeta(rfq?.status).label,
            Invited: rfq?.invited_suppliers ?? 0,
            Quotations: rfq?.quotation_count ?? 0,
        }));

        exportToCSV(rows, `staff_rfq_list_${Date.now()}.csv`);
    };

    const resetFilters = () => {
        setSearch("");
        setStatusFilter("ALL");
        setDateFrom("");
        setDateTo("");
    };

    const hasFilters =
        search.trim() !== "" ||
        statusFilter !== "ALL" ||
        dateFrom !== "" ||
        dateTo !== "";

    const handleRowNavigation = (rfq) => {
        if (!rfq?.id) return;
        navigate(`/staff/rfq/${rfq.id}`);
    };

    return (
        <ProcurementStaffLayout>
            <ProcurementPageHeader
                title="RFQ Management"
                subtitle="Navigate and monitor Request for Quotations handled through the Small Value Procurement workflow."
            />

            {error && (
                <div
                    className="alert alert-danger d-flex align-items-center justify-content-between gap-3"
                    style={{ fontFamily }}
                >
                    <div className="d-flex align-items-center gap-2">
                        <FileText size={18} />
                        <span>{error}</span>
                    </div>
                    <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => loadRFQs()}
                    >
                        Retry
                    </button>
                </div>
            )}

            {/* PAGE INTRO */}
            <div
                style={{
                    ...cardStyle,
                    padding: "18px 20px",
                    marginBottom: "16px",
                    background: "linear-gradient(135deg, #FFFFFF 0%, #FBF7F4 100%)",
                }}
            >
                <div className="row g-3 align-items-center">
                    <div className="col-lg-8">
                        <div className="d-flex align-items-start gap-3">
                            <div style={iconCircle("#FFF0EF", CRIMSON)}>
                                <ClipboardList size={19} />
                            </div>
                            <div>
                                <div
                                    style={{
                                        color: CRIMSON,
                                        fontSize: "11px",
                                        fontWeight: 850,
                                        letterSpacing: "0.06em",
                                        textTransform: "uppercase",
                                        fontFamily,
                                    }}
                                >
                                    Procurement Staff Workspace
                                </div>
                                <h5
                                    style={{
                                        margin: "3px 0 4px",
                                        color: INK,
                                        fontSize: "17px",
                                        fontWeight: 800,
                                        fontFamily,
                                    }}
                                >
                                    Keep every RFQ stage easy to find.
                                </h5>
                                <p
                                    style={{
                                        margin: 0,
                                        color: MUTED,
                                        fontSize: "12px",
                                        lineHeight: 1.55,
                                        fontFamily,
                                    }}
                                >
                                    Open an RFQ to continue Staff preparation, review supplier invitation activity, or follow the record after BAC publication.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="col-lg-4">
                        <div
                            style={{
                                display: "grid",
                                gridTemplateColumns: "1fr 1fr",
                                gap: "8px",
                            }}
                        >
                            <div
                                style={{
                                    padding: "10px 12px",
                                    borderRadius: "10px",
                                    backgroundColor: "#FFFFFF",
                                    border: `1px solid ${BORDER}`,
                                }}
                            >
                                <div style={{ color: MUTED, fontSize: "9px", fontWeight: 850, textTransform: "uppercase", letterSpacing: "0.05em", fontFamily }}>
                                    Quotation Records
                                </div>
                                <div style={{ color: INK, fontSize: "18px", fontWeight: 850, marginTop: "2px", fontFamily }}>
                                    {statistics.quotations}
                                </div>
                            </div>
                            <div
                                style={{
                                    padding: "10px 12px",
                                    borderRadius: "10px",
                                    backgroundColor: "#FFFFFF",
                                    border: `1px solid ${BORDER}`,
                                }}
                            >
                                <div style={{ color: MUTED, fontSize: "9px", fontWeight: 850, textTransform: "uppercase", letterSpacing: "0.05em", fontFamily }}>
                                    Awarded RFQs
                                </div>
                                <div style={{ color: GREEN, fontSize: "18px", fontWeight: 850, marginTop: "2px", fontFamily }}>
                                    {statistics.awarded}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* KPI CARDS */}
            <div
                className="row g-3"
                style={{ marginBottom: "16px" }}
            >
                <div className="col-6 col-xl-3">
                    <div style={{ ...cardStyle, padding: "16px 17px", height: "100%" }}>
                        <div className="d-flex align-items-center gap-2">
                            <div style={iconCircle("#F0F0F0", "#666666")}>
                                <FileText size={17} />
                            </div>
                            <div>
                                <div style={{ color: MUTED, fontSize: "10px", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.04em", fontFamily }}>
                                    Total RFQs
                                </div>
                                <div style={{ color: INK, fontSize: "24px", lineHeight: 1.1, fontWeight: 850, fontFamily }}>
                                    {statistics.total}
                                </div>
                            </div>
                        </div>
                        <div style={{ marginTop: "11px", color: MUTED, fontSize: "11px", fontFamily }}>
                            All RFQ records in your tenant
                        </div>
                    </div>
                </div>

                <div className="col-6 col-xl-3">
                    <div style={{ ...cardStyle, padding: "16px 17px", height: "100%" }}>
                        <div className="d-flex align-items-center gap-2">
                            <div style={iconCircle("#FFF0EF", CRIMSON)}>
                                <Send size={17} />
                            </div>
                            <div>
                                <div style={{ color: MUTED, fontSize: "10px", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.04em", fontFamily }}>
                                    Draft
                                </div>
                                <div style={{ color: CRIMSON, fontSize: "24px", lineHeight: 1.1, fontWeight: 850, fontFamily }}>
                                    {statistics.draft}
                                </div>
                            </div>
                        </div>
                        <div style={{ marginTop: "11px", color: MUTED, fontSize: "11px", fontFamily }}>
                            Staff preparation and supplier invitations
                        </div>
                    </div>
                </div>

                <div className="col-6 col-xl-3">
                    <div style={{ ...cardStyle, padding: "16px 17px", height: "100%" }}>
                        <div className="d-flex align-items-center gap-2">
                            <div style={iconCircle("#E8F2FF", BLUE)}>
                                <Users size={17} />
                            </div>
                            <div>
                                <div style={{ color: MUTED, fontSize: "10px", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.04em", fontFamily }}>
                                    Published
                                </div>
                                <div style={{ color: BLUE, fontSize: "24px", lineHeight: 1.1, fontWeight: 850, fontFamily }}>
                                    {statistics.published}
                                </div>
                            </div>
                        </div>
                        <div style={{ marginTop: "11px", color: MUTED, fontSize: "11px", fontFamily }}>
                            Currently open for supplier responses
                        </div>
                    </div>
                </div>

                <div className="col-6 col-xl-3">
                    <div style={{ ...cardStyle, padding: "16px 17px", height: "100%" }}>
                        <div className="d-flex align-items-center gap-2">
                            <div style={iconCircle("#FFF4DA", WARNING)}>
                                <FileClock size={17} />
                            </div>
                            <div>
                                <div style={{ color: MUTED, fontSize: "10px", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.04em", fontFamily }}>
                                    Evaluation Queue
                                </div>
                                <div style={{ color: WARNING, fontSize: "24px", lineHeight: 1.1, fontWeight: 850, fontFamily }}>
                                    {statistics.evaluation}
                                </div>
                            </div>
                        </div>
                        <div style={{ marginTop: "11px", color: MUTED, fontSize: "11px", fontFamily }}>
                            Closed or currently under evaluation
                        </div>
                    </div>
                </div>
            </div>

            {/* FILTER BAR */}
            <div
                style={{
                    ...cardStyle,
                    padding: "14px",
                    marginBottom: "16px",
                }}
            >
                <div className="d-flex align-items-center gap-2 mb-3">
                    <Filter size={15} color={CRIMSON} />
                    <div style={{ color: INK, fontSize: "12px", fontWeight: 800, fontFamily }}>
                        Search & Filters
                    </div>
                    {hasFilters && (
                        <button
                            type="button"
                            className="btn btn-link text-decoration-none p-0 ms-1"
                            onClick={resetFilters}
                            style={{ color: CRIMSON, fontSize: "11px", fontWeight: 750, fontFamily }}
                        >
                            Clear filters
                        </button>
                    )}
                </div>

                <div className="row g-2 align-items-center">
                    <div className="col-xl-5">
                        <div className="input-group">
                            <span
                                className="input-group-text bg-white"
                                style={{ borderColor: BORDER }}
                            >
                                <Search size={15} color={MUTED} />
                            </span>
                            <input
                                type="text"
                                className="form-control"
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Search RFQ number, PR number, title, or department..."
                                style={{ borderColor: BORDER, fontFamily, fontSize: "13px" }}
                            />
                        </div>
                    </div>

                    <div className="col-md-6 col-xl-2">
                        <select
                            className="form-select"
                            value={statusFilter}
                            onChange={(event) => setStatusFilter(event.target.value)}
                            style={{ borderColor: BORDER, fontFamily, fontSize: "13px" }}
                        >
                            <option value="ALL">All statuses</option>
                            <option value="DRAFT">Draft</option>
                            <option value="PUBLISHED">Published</option>
                            <option value="CLOSED">Closed</option>
                            <option value="UNDER_EVALUATION">Under Evaluation</option>
                            <option value="RECOMMENDED">Recommended</option>
                            <option value="AWARDED">Awarded</option>
                            <option value="CANCELLED">Cancelled</option>
                        </select>
                    </div>

                    <div className="col-md-3 col-xl-1">
                        <input
                            type="date"
                            className="form-control"
                            value={dateFrom}
                            onChange={(event) => setDateFrom(event.target.value)}
                            title="Closing date from"
                            style={{ borderColor: BORDER, fontFamily, fontSize: "12px" }}
                        />
                    </div>

                    <div className="col-md-3 col-xl-1">
                        <input
                            type="date"
                            className="form-control"
                            value={dateTo}
                            onChange={(event) => setDateTo(event.target.value)}
                            title="Closing date to"
                            style={{ borderColor: BORDER, fontFamily, fontSize: "12px" }}
                        />
                    </div>

                    <div className="col-xl-3 d-flex justify-content-xl-end gap-2">
                        <button
                            type="button"
                            className="btn btn-outline-secondary"
                            onClick={() => loadRFQs({ refresh: true })}
                            disabled={refreshing}
                            style={{ fontFamily, fontSize: "12px", fontWeight: 700 }}
                        >
                            <RefreshCw
                                size={14}
                                className="me-1"
                                style={refreshing ? { animation: "spin 1s linear infinite" } : undefined}
                            />
                            Refresh
                        </button>

                        <button
                            type="button"
                            className="btn"
                            onClick={handleExport}
                            disabled={filteredRFQs.length === 0}
                            style={{
                                backgroundColor: filteredRFQs.length ? CRIMSON : "#D8D8D8",
                                color: "#FFFFFF",
                                border: "none",
                                fontFamily,
                                fontSize: "12px",
                                fontWeight: 750,
                            }}
                        >
                            <Download size={14} className="me-1" />
                            Export
                        </button>
                    </div>
                </div>
            </div>

            {/* RFQ TABLE */}
            <div style={{ ...cardStyle, overflow: "hidden" }}>
                <div
                    className="d-flex justify-content-between align-items-center gap-3 flex-wrap"
                    style={{
                        padding: "15px 18px",
                        borderBottom: `1px solid ${BORDER}`,
                    }}
                >
                    <div>
                        <div style={{ color: CRIMSON, fontSize: "14px", fontWeight: 850, fontFamily }}>
                            Request for Quotations
                        </div>
                        <div style={{ color: MUTED, fontSize: "11px", marginTop: "2px", fontFamily }}>
                            Select an RFQ to open its Staff details page.
                        </div>
                    </div>

                    <div
                        style={{
                            padding: "6px 10px",
                            borderRadius: "999px",
                            backgroundColor: SOFT,
                            color: MUTED,
                            fontSize: "10px",
                            fontWeight: 800,
                            fontFamily,
                        }}
                    >
                        {filteredRFQs.length} result{filteredRFQs.length !== 1 ? "s" : ""}
                    </div>
                </div>

                <div className="table-responsive">
                    <table className="table align-middle mb-0">
                        <thead>
                            <tr>
                                <th
                                    className="text-uppercase small fw-semibold text-white py-3 ps-3"
                                    style={{ backgroundColor: CRIMSON, whiteSpace: "nowrap" }}
                                >
                                    RFQ Number
                                </th>
                                <th
                                    className="text-uppercase small fw-semibold text-white py-3"
                                    style={{ backgroundColor: CRIMSON, whiteSpace: "nowrap" }}
                                >
                                    PR Number
                                </th>
                                <th
                                    className="text-uppercase small fw-semibold text-white py-3"
                                    style={{ backgroundColor: CRIMSON }}
                                >
                                    Department
                                </th>
                                <th
                                    className="text-uppercase small fw-semibold text-white py-3"
                                    style={{ backgroundColor: CRIMSON, whiteSpace: "nowrap" }}
                                >
                                    Closing Date
                                </th>
                                <th
                                    className="text-uppercase small fw-semibold text-white py-3 text-center"
                                    style={{ backgroundColor: CRIMSON, whiteSpace: "nowrap" }}
                                >
                                    Status
                                </th>
                                <th
                                    className="text-uppercase small fw-semibold text-white py-3 text-center"
                                    style={{ backgroundColor: CRIMSON, whiteSpace: "nowrap" }}
                                >
                                    Invited
                                </th>
                                <th
                                    className="text-uppercase small fw-semibold text-white py-3 text-center"
                                    style={{ backgroundColor: CRIMSON, whiteSpace: "nowrap" }}
                                >
                                    Quotations
                                </th>
                                <th
                                    className="text-uppercase small fw-semibold text-white py-3 text-center pe-3"
                                    style={{ backgroundColor: CRIMSON, whiteSpace: "nowrap", minWidth: "150px" }}
                                >
                                    Action
                                </th>
                            </tr>
                        </thead>

                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="8" className="text-center py-5">
                                        <RefreshCw
                                            size={25}
                                            color={CRIMSON}
                                            style={{ animation: "spin 1s linear infinite" }}
                                        />
                                        <div
                                            className="mt-2"
                                            style={{ color: MUTED, fontSize: "12px", fontFamily }}
                                        >
                                            Loading RFQs...
                                        </div>
                                    </td>
                                </tr>
                            ) : visibleRFQs.length === 0 ? (
                                <tr>
                                    <td colSpan="8" className="text-center py-5">
                                        <Archive size={28} color={MUTED} className="mb-2" />
                                        <div style={{ color: INK, fontSize: "13px", fontWeight: 800, fontFamily }}>
                                            No RFQs found
                                        </div>
                                        <div style={{ color: MUTED, fontSize: "11px", marginTop: "4px", fontFamily }}>
                                            {hasFilters
                                                ? "Try clearing or adjusting your filters."
                                                : "RFQs will appear here once they are created."}
                                        </div>
                                        {hasFilters && (
                                            <button
                                                type="button"
                                                className="btn btn-link text-decoration-none mt-2"
                                                onClick={resetFilters}
                                                style={{ color: CRIMSON, fontSize: "12px", fontWeight: 750, fontFamily }}
                                            >
                                                Clear filters
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ) : (
                                visibleRFQs.map((rfq) => {
                                    const deadline = getDeadlineInfo(rfq.closing_date, rfq.status);
                                    const action = getNextAction(rfq);
                                    const actionStyle = nextActionStyles[action.tone] || nextActionStyles.muted;

                                    return (
                                        <tr key={rfq.id}>
                                            <td className="ps-3" style={{ whiteSpace: "nowrap" }}>
                                                <button
                                                    type="button"
                                                    className="btn btn-link p-0 text-decoration-none"
                                                    onClick={() => handleRowNavigation(rfq)}
                                                    style={{ color: INK, fontSize: "13px", fontWeight: 850, fontFamily }}
                                                >
                                                    {rfq.rfq_number || "RFQ"}
                                                </button>
                                                <div
                                                    style={{
                                                        color: MUTED,
                                                        fontSize: "10px",
                                                        marginTop: "2px",
                                                        maxWidth: "250px",
                                                        overflow: "hidden",
                                                        textOverflow: "ellipsis",
                                                        whiteSpace: "nowrap",
                                                        fontFamily,
                                                    }}
                                                    title={rfq.title || ""}
                                                >
                                                    {rfq.title || "Request for Quotation"}
                                                </div>
                                            </td>

                                            <td style={{ whiteSpace: "nowrap", fontSize: "12px", fontWeight: 700, color: INK, fontFamily }}>
                                                {rfq.pr_number || "-"}
                                            </td>

                                            <td>
                                                <div style={{ color: INK, fontSize: "12px", fontWeight: 650, fontFamily }}>
                                                    {rfq.department_name || "-"}
                                                </div>
                                                {rfq.procurement_method && (
                                                    <div style={{ color: MUTED, fontSize: "10px", marginTop: "2px", fontFamily }}>
                                                        {String(rfq.procurement_method)
                                                            .replaceAll("_", " ")
                                                            .replace(/\b\w/g, (letter) => letter.toUpperCase())}
                                                    </div>
                                                )}
                                            </td>

                                            <td style={{ whiteSpace: "nowrap" }}>
                                                <div className="d-flex align-items-center gap-1" style={{ color: INK, fontSize: "11.5px", fontWeight: 700, fontFamily }}>
                                                    <CalendarDays size={13} color={MUTED} />
                                                    {formatDate(rfq.closing_date)}
                                                </div>
                                                <div style={{ color: deadline.color, fontSize: "10px", fontWeight: 750, marginTop: "3px", fontFamily }}>
                                                    {deadline.label}
                                                </div>
                                            </td>

                                            <td className="text-center">
                                                <StatusBadge status={rfq.status} />
                                                <div style={{ color: MUTED, fontSize: "9px", marginTop: "4px", fontFamily }}>
                                                    {getStatusMeta(rfq.status).description}
                                                </div>
                                            </td>

                                            <td className="text-center">
                                                <div style={{ color: INK, fontSize: "13px", fontWeight: 800, fontFamily }}>
                                                    {rfq.invited_suppliers ?? 0}
                                                </div>
                                            </td>

                                            <td className="text-center">
                                                <div style={{ color: INK, fontSize: "13px", fontWeight: 800, fontFamily }}>
                                                    {rfq.quotation_count ?? 0}
                                                </div>
                                            </td>

                                            <td className="text-center pe-3">
                                                <div
                                                    className="d-flex align-items-center justify-content-center gap-2"
                                                    style={{ flexWrap: "wrap" }}
                                                >
                                                    <div
                                                        style={{
                                                            padding: "6px 8px",
                                                            borderRadius: "8px",
                                                            backgroundColor: actionStyle.background,
                                                            color: actionStyle.color,
                                                            fontSize: "9px",
                                                            fontWeight: 800,
                                                            maxWidth: "145px",
                                                            lineHeight: 1.25,
                                                            fontFamily,
                                                        }}
                                                    >
                                                        {action.label}
                                                    </div>

                                                    <button
                                                        type="button"
                                                        className="btn"
                                                        onClick={() => handleRowNavigation(rfq)}
                                                        style={{
                                                            display: "inline-flex",
                                                            alignItems: "center",
                                                            gap: "5px",
                                                            backgroundColor: CRIMSON,
                                                            color: "#FFFFFF",
                                                            border: "none",
                                                            borderRadius: "7px",
                                                            padding: "7px 10px",
                                                            fontSize: "10px",
                                                            fontWeight: 850,
                                                            whiteSpace: "nowrap",
                                                            fontFamily,
                                                        }}
                                                    >
                                                        OPEN
                                                        <ArrowRight size={12} />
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

            {/* PAGINATION */}
            <div className="d-flex justify-content-between align-items-center gap-3 mt-3 flex-wrap">
                <div style={{ color: MUTED, fontSize: "11px", fontFamily }}>
                    Showing {filteredRFQs.length === 0 ? 0 : (safePage - 1) * pageSize + 1}
                    -{Math.min(safePage * pageSize, filteredRFQs.length)} of {filteredRFQs.length} RFQs
                </div>

                <nav aria-label="RFQ pagination">
                    <ul className="pagination pagination-sm mb-0">
                        <li className={`page-item ${safePage === 1 ? "disabled" : ""}`}>
                            <button
                                type="button"
                                className="page-link"
                                onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                                disabled={safePage === 1}
                                style={{ fontFamily }}
                            >
                                Previous
                            </button>
                        </li>

                        {Array.from({ length: pageCount }, (_, index) => index + 1).map((page) => (
                            <li
                                className={`page-item ${safePage === page ? "active" : ""}`}
                                key={page}
                            >
                                <button
                                    type="button"
                                    className="page-link"
                                    onClick={() => setCurrentPage(page)}
                                    style={
                                        safePage === page
                                            ? {
                                                backgroundColor: CRIMSON,
                                                borderColor: CRIMSON,
                                                color: "#FFFFFF",
                                                fontFamily,
                                            }
                                            : { fontFamily }
                                    }
                                >
                                    {page}
                                </button>
                            </li>
                        ))}

                        <li className={`page-item ${safePage === pageCount ? "disabled" : ""}`}>
                            <button
                                type="button"
                                className="page-link"
                                onClick={() => setCurrentPage((page) => Math.min(pageCount, page + 1))}
                                disabled={safePage === pageCount}
                                style={{ fontFamily }}
                            >
                                Next
                            </button>
                        </li>
                    </ul>
                </nav>
            </div>

            <style>{`
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </ProcurementStaffLayout>
    );
};

export default StaffRFQList;
