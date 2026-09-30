import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import ProcurementHeadLayout from "../../../layouts/ProcurementHeadLayout";
import ProcurementPageHeader from "../../../components/procurement/ProcurementPageHeader";

import { getAwardedRFQs } from "../../../services/procurementService";

const CRIMSON = "#8B0000";
const INK = "#1A1A1A";
const MUTED = "#737373";
const BORDER = "#E5E1DC";
const GREEN = "#1E7E34";
const fontFamily =
    'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-PH", {
        style: "currency",
        currency: "PHP",
    }).format(Number(amount || 0));

const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-PH", {
        year: "numeric",
        month: "short",
        day: "numeric",
    });
};

const escapeCsv = (value) =>
    `"${String(value ?? "").replaceAll('"', '""')}"`;

const StatusBadge = ({ status = "AWARDED" }) => (
    <span
        className="badge rounded-pill px-3 py-2"
        style={{
            backgroundColor: "#E6F4EA",
            color: GREEN,
            fontWeight: 600,
            fontSize: "0.73rem",
            whiteSpace: "nowrap",
        }}
    >
        {String(status).replaceAll("_", " ")}
    </span>
);

const StatCard = ({ label, value, subtitle }) => (
    <div className="col-md-4">
        <div
            className="h-100 p-3"
            style={{
                backgroundColor: "#FFFFFF",
                border: `1px solid ${BORDER}`,
                borderRadius: "12px",
            }}
        >
            <div
                className="small text-uppercase fw-semibold mb-2"
                style={{ color: MUTED, letterSpacing: "0.04em" }}
            >
                {label}
            </div>
            <div
                className="fw-bold"
                style={{
                    color: INK,
                    fontSize: "1.4rem",
                    lineHeight: 1.2,
                    wordBreak: "break-word",
                }}
            >
                {value}
            </div>
            {subtitle && (
                <div className="small text-muted mt-1">{subtitle}</div>
            )}
        </div>
    </div>
);

const AwardedRFQList = () => {
    const [awards, setAwards] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");
    const [currentPage, setCurrentPage] = useState(1);

    const pageSize = 10;

    useEffect(() => {
        loadAwards();
    }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [search, dateFrom, dateTo]);

    const loadAwards = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getAwardedRFQs();
            const data = Array.isArray(response?.data) ? response.data : [];

            setAwards(data);
        } catch (err) {
            console.error(err);
            setAwards([]);
            setError(
                err?.response?.data?.message ||
                "Unable to load awarded RFQs."
            );
        } finally {
            setLoading(false);
        }
    };

    const filteredAwards = useMemo(() => {
        const query = search.trim().toLowerCase();

        return awards.filter((award) => {
            const searchable = [
                award?.rfq_number,
                award?.pr_number,
                award?.department,
                award?.department_name,
                award?.supplier,
                award?.awarded_supplier_name,
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();

            if (query && !searchable.includes(query)) {
                return false;
            }

            if (dateFrom && award?.awarded_at) {
                const awardedDate = new Date(award.awarded_at);
                const startDate = new Date(`${dateFrom}T00:00:00`);
                if (awardedDate < startDate) return false;
            }

            if (dateTo && award?.awarded_at) {
                const awardedDate = new Date(award.awarded_at);
                const endDate = new Date(`${dateTo}T23:59:59`);
                if (awardedDate > endDate) return false;
            }

            return true;
        });
    }, [awards, search, dateFrom, dateTo]);

    const totalPages = Math.max(
        1,
        Math.ceil(filteredAwards.length / pageSize)
    );

    const safePage = Math.min(currentPage, totalPages);

    const visibleAwards = filteredAwards.slice(
        (safePage - 1) * pageSize,
        safePage * pageSize
    );

    useEffect(() => {
        if (currentPage > totalPages) {
            setCurrentPage(totalPages);
        }
    }, [currentPage, totalPages]);

    const totalAwardedAmount = useMemo(
        () =>
            awards.reduce(
                (sum, award) =>
                    sum + Number(
                        award?.awarded_amount ??
                        award?.amount ??
                        0
                    ),
                0
            ),
        [awards]
    );

    const handleExport = () => {
        if (!awards.length) return;

        const headers = [
            "RFQ Number",
            "PR Number",
            "Department",
            "Awarded Supplier",
            "Awarded Amount",
            "Awarded Date",
            "Status",
        ];

        const rows = awards.map((award) => [
            award?.rfq_number,
            award?.pr_number,
            award?.department ?? award?.department_name,
            award?.supplier ?? award?.awarded_supplier_name,
            award?.awarded_amount ?? award?.amount,
            formatDate(award?.awarded_at),
            award?.status,
        ]);

        const csv = [headers, ...rows]
            .map((row) => row.map(escapeCsv).join(","))
            .join("\n");

        const blob = new Blob([csv], {
            type: "text/csv;charset=utf-8;",
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = `awarded-rfqs-${Date.now()}.csv`;

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        URL.revokeObjectURL(url);
    };

    return (
        <ProcurementHeadLayout>
            <div style={{ fontFamily }}>
                <ProcurementPageHeader
                    title="Awarded RFQs"
                    subtitle="Review approved awards and continue each transaction to Purchase Order generation."
                />

                <div className="row g-3 mb-4">
                    <StatCard
                        label="Awarded RFQs"
                        value={awards.length}
                        subtitle="Approved supplier awards"
                    />

                    <StatCard
                        label="Awarded Amount"
                        value={formatCurrency(totalAwardedAmount)}
                        subtitle="Based on awarded amounts"
                    />

                    <StatCard
                        label="Filtered Results"
                        value={filteredAwards.length}
                        subtitle="Current search and date filter"
                    />
                </div>

                {error && (
                    <div className="alert alert-danger d-flex justify-content-between align-items-center">
                        <span>{error}</span>

                        <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            onClick={loadAwards}
                        >
                            Retry
                        </button>
                    </div>
                )}

                <div
                    style={{
                        backgroundColor: "#FFFFFF",
                        border: `1px solid ${BORDER}`,
                        borderRadius: "14px",
                        overflow: "hidden",
                    }}
                >
                    <div
                        className="d-flex justify-content-between align-items-center flex-wrap gap-3 p-3"
                        style={{
                            borderBottom: `1px solid ${BORDER}`,
                        }}
                    >
                        <div>
                            <h5
                                className="mb-1 fw-bold"
                                style={{ color: INK }}
                            >
                                Awarded RFQ Queue
                            </h5>
                            <p className="mb-0 small text-muted">
                                {filteredAwards.length} awarded transaction
                                {filteredAwards.length === 1 ? "" : "s"}
                            </p>
                        </div>

                        <button
                            type="button"
                            className="btn"
                            onClick={handleExport}
                            disabled={!awards.length}
                            style={{
                                backgroundColor: awards.length
                                    ? CRIMSON
                                    : "#D1D1D1",
                                color: "#FFFFFF",
                                border: "none",
                                borderRadius: "8px",
                                fontWeight: 600,
                                fontFamily,
                            }}
                        >
                            Export CSV
                        </button>
                    </div>

                    <div
                        className="d-flex flex-wrap align-items-center gap-2 p-3"
                        style={{
                            borderBottom: `1px solid ${BORDER}`,
                        }}
                    >
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search RFQ, PR, department, or supplier"
                            className="form-control"
                            style={{
                                maxWidth: "380px",
                                fontFamily,
                            }}
                        />

                        <input
                            type="date"
                            value={dateFrom}
                            onChange={(e) => setDateFrom(e.target.value)}
                            className="form-control"
                            style={{
                                maxWidth: "180px",
                                fontFamily,
                            }}
                            aria-label="Award date from"
                        />

                        <input
                            type="date"
                            value={dateTo}
                            onChange={(e) => setDateTo(e.target.value)}
                            className="form-control"
                            style={{
                                maxWidth: "180px",
                                fontFamily,
                            }}
                            aria-label="Award date to"
                        />

                        {(search || dateFrom || dateTo) && (
                            <button
                                type="button"
                                className="btn btn-outline-secondary"
                                onClick={() => {
                                    setSearch("");
                                    setDateFrom("");
                                    setDateTo("");
                                }}
                            >
                                Clear Filters
                            </button>
                        )}
                    </div>

                    {loading ? (
                        <div className="text-center py-5">
                            <div
                                className="spinner-border"
                                style={{ color: CRIMSON }}
                            />
                        </div>
                    ) : visibleAwards.length === 0 ? (
                        <div className="text-center py-5 px-3">
                            <div
                                className="fw-bold mb-1"
                                style={{ color: INK }}
                            >
                                No awarded RFQs found
                            </div>

                            <div className="text-muted small">
                                Approved BAC recommendations will appear here
                                after award approval.
                            </div>
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <table
                                className="table align-middle mb-0"
                                style={{ minWidth: "1080px" }}
                            >
                                <thead>
                                    <tr style={{ backgroundColor: CRIMSON }}>
                                        <th className="text-white small text-uppercase py-3 ps-3">
                                            RFQ
                                        </th>
                                        <th className="text-white small text-uppercase py-3">
                                            PR
                                        </th>
                                        <th className="text-white small text-uppercase py-3">
                                            Department
                                        </th>
                                        <th className="text-white small text-uppercase py-3">
                                            Awarded Supplier
                                        </th>
                                        <th className="text-white small text-uppercase py-3 text-end">
                                            Amount
                                        </th>
                                        <th className="text-white small text-uppercase py-3">
                                            Awarded
                                        </th>
                                        <th className="text-white small text-uppercase py-3 text-center">
                                            Status
                                        </th>
                                        <th className="text-white small text-uppercase py-3 pe-3 text-center">
                                            Action
                                        </th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {visibleAwards.map((award) => (
                                        <tr key={award.id}>
                                            <td className="ps-3 fw-semibold">
                                                {award?.rfq_number || "-"}
                                            </td>

                                            <td>
                                                {award?.pr_number || "-"}
                                            </td>

                                            <td>
                                                {award?.department ||
                                                    award?.department_name ||
                                                    "-"}
                                            </td>

                                            <td className="fw-semibold">
                                                {award?.supplier ||
                                                    award?.awarded_supplier_name ||
                                                    "-"}
                                            </td>

                                            <td className="text-end fw-semibold">
                                                {formatCurrency(
                                                    award?.awarded_amount ??
                                                    award?.amount
                                                )}
                                            </td>

                                            <td>
                                                {formatDate(award?.awarded_at)}
                                            </td>

                                            <td className="text-center">
                                                <StatusBadge
                                                    status={award?.status}
                                                />
                                            </td>

                                            <td className="text-center pe-3">
                                                <Link
                                                    to={`/head/awarded/${award.id}`}
                                                    className="btn btn-sm"
                                                    style={{
                                                        backgroundColor:
                                                            CRIMSON,
                                                        color: "#FFFFFF",
                                                        border: "none",
                                                        borderRadius: "7px",
                                                        fontWeight: 600,
                                                        fontFamily,
                                                        minWidth: "116px",
                                                    }}
                                                >
                                                    Review Award
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {!loading && visibleAwards.length > 0 && (
                        <div
                            className="d-flex justify-content-between align-items-center flex-wrap gap-2 px-3 py-3"
                            style={{
                                borderTop: `1px solid ${BORDER}`,
                            }}
                        >
                            <span className="small text-muted">
                                Page {safePage} of {totalPages}
                            </span>

                            <div className="d-flex gap-2">
                                <button
                                    type="button"
                                    className="btn btn-sm btn-outline-secondary"
                                    onClick={() =>
                                        setCurrentPage((page) =>
                                            Math.max(1, page - 1)
                                        )
                                    }
                                    disabled={safePage === 1}
                                >
                                    Previous
                                </button>

                                <button
                                    type="button"
                                    className="btn btn-sm"
                                    onClick={() =>
                                        setCurrentPage((page) =>
                                            Math.min(totalPages, page + 1)
                                        )
                                    }
                                    disabled={safePage === totalPages}
                                    style={{
                                        backgroundColor:
                                            safePage === totalPages
                                                ? "#D1D1D1"
                                                : CRIMSON,
                                        color: "#FFFFFF",
                                        border: "none",
                                    }}
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </ProcurementHeadLayout>
    );
};

export default AwardedRFQList;
