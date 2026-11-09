import { useEffect, useMemo, useRef, useState } from "react";
import { Table, Spinner } from "react-bootstrap";
import { useNavigate } from "react-router-dom";

import ProcurementHeadLayout from "../../../layouts/ProcurementHeadLayout";
import PageHeader from "../../../components/procurement/ProcurementPageHeader";

import { getAwardedRFQs } from "../../../services/procurementService";
import { useAlert } from "../../../contexts/useAlert";
import {
    buildXlsxBlob,
    downloadBlob,
    printTableAsPdf,
    XLSX_CELL_STYLE as XF,
} from "../../../utils/listExport";

/* ---------- Design tokens ---------- */

const CRIMSON = "var(--brand-primary)";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";

const fontFamily =
    'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

/* ---------- Styles ---------- */

const styles = {
    cardGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(4, 1fr)",
        gap: "16px",
        marginTop: "8px",
        marginBottom: "16px",
    },

    statCard: {
        borderRadius: "12px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#ffffff",
        padding: "18px 20px",
    },

    statHeader: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        marginBottom: "14px",
    },

    statLabel: {
        fontSize: "12px",
        fontWeight: 700,
        letterSpacing: "0.03em",
        color: CRIMSON,
        margin: 0,
        fontFamily,
    },

    statValueRow: {
        display: "flex",
        alignItems: "baseline",
        gap: "8px",
    },

    statValue: {
        fontSize: "22px",
        fontWeight: 800,
        color: INK,
        lineHeight: 1.1,
        margin: 0,
        fontFamily,
    },

    statSubtext: {
        display: "flex",
        alignItems: "center",
        gap: "4px",
        fontSize: "12.5px",
        color: MUTED,
        margin: "4px 0 0",
        fontFamily,
    },

    searchBar: {
        backgroundColor: "#FFFFFF",
        borderRadius: "14px",
        boxShadow: "0 2px 10px rgba(0,0,0,0.06)",
        border: "1px solid #F0F0F0",
        padding: "16px 20px",
        marginBottom: "16px",
        display: "flex",
        alignItems: "center",
        gap: "12px",
        flexWrap: "wrap",
    },

    searchInputWrap: {
        position: "relative",
        flex: "1 1 260px",
        maxWidth: "340px",
    },

    searchIcon: {
        position: "absolute",
        left: "14px",
        top: "50%",
        transform: "translateY(-50%)",
        color: "#9A9A9A",
        pointerEvents: "none",
    },

    searchInput: {
        width: "100%",
        boxSizing: "border-box",
        height: "40px",
        borderRadius: "10px",
        border: "1px solid #E8E6E1",
        padding: "0 14px 0 36px",
        fontSize: "14px",
        color: "#3A3A3A",
        outline: "none",
        backgroundColor: "#FFFFFF",
        fontFamily,
    },

    dateFieldWrap: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
    },

    dateLabel: {
        fontSize: "13px",
        color: MUTED,
        fontWeight: 600,
        whiteSpace: "nowrap",
        fontFamily,
    },

    dateInput: {
        height: "40px",
        borderRadius: "10px",
        border: "1px solid #E8E6E1",
        padding: "0 12px",
        fontSize: "14px",
        color: "#3A3A3A",
        outline: "none",
        backgroundColor: "#FFFFFF",
        fontFamily,
    },

    exportWrap: {
        marginLeft: "auto",
        position: "relative",
    },

    exportBtn: {
        height: "40px",
        borderRadius: "6px",
        border: "none",
        padding: "0 18px",
        fontSize: "15px",
        fontWeight: 600,
        color: "#FFFFFF",
        backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)",
        display: "flex",
        alignItems: "center",
        gap: "8px",
        cursor: "pointer",
        whiteSpace: "nowrap",
        fontFamily,
    },

    exportMenu: {
        position: "absolute",
        right: 0,
        top: "calc(100% + 6px)",
        minWidth: "210px",
        backgroundColor: "#FFFFFF",
        border: `1px solid ${BORDER}`,
        borderRadius: "10px",
        boxShadow: "0 6px 18px rgba(0,0,0,0.12)",
        padding: "6px",
        zIndex: 20,
    },

    exportMenuItem: {
        display: "block",
        width: "100%",
        textAlign: "left",
        background: "none",
        border: "none",
        borderRadius: "6px",
        padding: "9px 10px",
        fontSize: "13px",
        color: INK,
        cursor: "pointer",
        fontFamily,
    },

    viewButton: {
        backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)",
        color: "#FFFFFF",
        border: "none",
        borderRadius: "6px",
        padding: "0.4rem 0.8rem",
        fontSize: "0.8rem",
        fontWeight: 600,
        whiteSpace: "nowrap",
        cursor: "pointer",
        fontFamily,
    },
};

/* ---------- Icons ---------- */

const IconList = () => (
    <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
    >
        <path
            d="M7 3h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"
            stroke={CRIMSON}
            strokeWidth="1.7"
            strokeLinejoin="round"
        />
        <path
            d="M14 3v5h5"
            stroke={CRIMSON}
            strokeWidth="1.7"
            strokeLinejoin="round"
        />
        <path
            d="M9 13h6M9 17h6"
            stroke={CRIMSON}
            strokeWidth="1.7"
            strokeLinecap="round"
        />
    </svg>
);

const IconPeso = () => (
    <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
    >
        <circle cx="12" cy="12" r="9" stroke={CRIMSON} strokeWidth="1.7" />
        <path
            d="M9 8h4.5a2.5 2.5 0 0 1 0 5H9m0 0V7m0 4v6m-1.5-8H14M7.5 12H14"
            stroke={CRIMSON}
            strokeWidth="1.5"
            strokeLinecap="round"
        />
    </svg>
);

const IconCalendar = () => (
    <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
    >
        <rect x="4" y="5" width="16" height="15" rx="2" stroke={CRIMSON} strokeWidth="1.7" />
        <path
            d="M4 10h16M9 3v4M15 3v4"
            stroke={CRIMSON}
            strokeWidth="1.7"
            strokeLinecap="round"
        />
    </svg>
);

const IconSuppliers = () => (
    <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
    >
        <rect x="3" y="10" width="6" height="10" rx="1" stroke={CRIMSON} strokeWidth="1.7" />
        <rect x="9.5" y="4" width="6" height="16" rx="1" stroke={CRIMSON} strokeWidth="1.7" />
        <rect x="16" y="8" width="5" height="12" rx="1" stroke={CRIMSON} strokeWidth="1.7" />
    </svg>
);

const IconSearch = () => (
    <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
    >
        <circle cx="11" cy="11" r="7" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
);

const IconDownload = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 3v12m0 0l-4-4m4 4l4-4" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const IconChevron = () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M6 9l6 6 6-6" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

/* ---------- Status ---------- */

const statusStyles = {
    AWARDED: {
        bg: "#E6F4EA",
        color: "#1E7E34",
    },
};

/* ---------- Component ---------- */

const AwardedRFQList = () => {
    const navigate = useNavigate();
    const { showAlert } = useAlert();

    const [awards, setAwards] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");
    const [exportOpen, setExportOpen] = useState(false);
    const [exporting, setExporting] = useState(false);
    const exportMenuRef = useRef(null);

    const [currentPage, setCurrentPage] = useState(1);

    const pageSize = 10;

    /* ---------- Load ---------- */

    useEffect(() => {
        fetchAwards();
    }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [search, dateFrom, dateTo]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (exportMenuRef.current && !exportMenuRef.current.contains(event.target)) {
                setExportOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const fetchAwards = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getAwardedRFQs();
            const data = Array.isArray(response?.data) ? response.data : [];

            setAwards(data);
        } catch (err) {
            console.error("Failed to load awarded RFQs:", err);
            setAwards([]);
            setError(
                err?.response?.data?.message ||
                "Unable to load awarded RFQs."
            );
        } finally {
            setLoading(false);
        }
    };

    /* ---------- Helpers ---------- */

    const getDepartment = (award) =>
        award?.department || award?.department_name || "-";

    const getSupplier = (award) =>
        award?.supplier || award?.awarded_supplier_name || "-";

    const getAmount = (award) =>
        Number(award?.awarded_amount ?? award?.amount ?? 0);

    const getStatusStyle = (status) => {
        return (
            statusStyles[status] || {
                bg: "#EAEAEA",
                color: "#555555",
            }
        );
    };

    const formatCurrency = (amount) =>
        Number(amount || 0).toLocaleString("en-PH", {
            style: "currency",
            currency: "PHP",
        });

    /* ---------- Filtering ---------- */

    const filteredAwards = useMemo(() => {
        const keyword = search.trim().toLowerCase();

        return awards.filter((award) => {
            const searchable = [
                award?.rfq_number,
                award?.pr_number,
                award?.department,
                award?.department_name,
                award?.supplier,
                award?.awarded_supplier_name,
                award?.status,
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();

            const matchesSearch =
                keyword.length === 0 || searchable.includes(keyword);

            const awardedAt = award?.awarded_at
                ? new Date(award.awarded_at)
                : null;

            const matchesDateFrom =
                !dateFrom ||
                (awardedAt &&
                    awardedAt >= new Date(`${dateFrom}T00:00:00`));

            const matchesDateTo =
                !dateTo ||
                (awardedAt &&
                    awardedAt <= new Date(`${dateTo}T23:59:59`));

            return matchesSearch && matchesDateFrom && matchesDateTo;
        });
    }, [awards, search, dateFrom, dateTo]);

    /* ---------- KPI ---------- */

    const kpis = useMemo(() => {
        const totalAmount = filteredAwards.reduce(
            (sum, award) => sum + getAmount(award),
            0
        );

        const now = new Date();

        const awardedThisMonth = filteredAwards.filter((award) => {
            if (!award?.awarded_at) return false;

            const awardedAt = new Date(award.awarded_at);

            return (
                awardedAt.getFullYear() === now.getFullYear() &&
                awardedAt.getMonth() === now.getMonth()
            );
        }).length;

        const uniqueSuppliers = new Set(
            filteredAwards
                .map((award) => getSupplier(award))
                .filter((supplier) => supplier !== "-")
        ).size;

        return {
            total: filteredAwards.length,
            totalAmount,
            awardedThisMonth,
            uniqueSuppliers,
        };
    }, [filteredAwards]);

    /* ---------- Pagination ---------- */

    const pageCount = Math.max(
        1,
        Math.ceil(filteredAwards.length / pageSize)
    );

    const safePage = Math.min(
        currentPage,
        pageCount
    );

    const visibleAwards = filteredAwards.slice(
        (safePage - 1) * pageSize,
        safePage * pageSize
    );

    /* ---------- Export ---------- */

    const buildExportRows = () =>
        filteredAwards.map((award) => {
            const awardedAt = award?.awarded_at ? new Date(award.awarded_at) : null;
            const validAwardedAt =
                awardedAt && !Number.isNaN(awardedAt.getTime()) ? awardedAt : null;
            const status = String(award?.status || "AWARDED").replaceAll("_", " ");

            return {
                rfqNumber: award?.rfq_number || "-",
                prNumber: award?.pr_number || "-",
                department: getDepartment(award),
                supplier: getSupplier(award),
                amount: getAmount(award),
                awardedAt: validAwardedAt,
                status,
                statusStyle: XF.STATUS_GREEN,
                statusBadge: {
                    label: status,
                    ...getStatusStyle(award?.status || "AWARDED"),
                },
            };
        });

    const exportExcel = () => {
        const rows = buildExportRows();
        const blob = buildXlsxBlob({
            sheetName: "Awarded RFQs",
            columns: [
                { header: "RFQ Number", width: 22 },
                { header: "PR Number", width: 22 },
                { header: "Department", width: 28 },
                { header: "Awarded Supplier", width: 32 },
                { header: "Awarded Amount", width: 20 },
                { header: "Date Awarded", width: 24 },
                { header: "Status", width: 18 },
            ],
            rows: rows.map((row) => [
                { type: "text", style: XF.BOLD, value: row.rfqNumber },
                { type: "text", style: XF.TEXT, value: row.prNumber },
                { type: "text", style: XF.TEXT, value: row.department },
                { type: "text", style: XF.TEXT, value: row.supplier },
                { type: "number", style: XF.AMOUNT, value: row.amount },
                { type: "date", style: XF.DATE, value: row.awardedAt },
                {
                    type: "text",
                    style: row.statusStyle,
                    value: row.status,
                },
            ]),
        });

        downloadBlob(blob, `awarded-rfqs-${Date.now()}.xlsx`);
    };

    const exportPdf = () => {
        const rows = buildExportRows();
        printTableAsPdf({
            documentTitle: "awarded-rfqs",
            title: "Awarded Requests for Quotation",
            recordCount: `${rows.length} Awarded RFQ${rows.length === 1 ? "" : "s"}`,
            fontFamily,
            rows,
            columns: [
                { header: "RFQ Number", value: (row) => row.rfqNumber, emphasis: true },
                { header: "PR Number", value: (row) => row.prNumber },
                { header: "Department", value: (row) => row.department },
                { header: "Awarded Supplier", value: (row) => row.supplier },
                {
                    header: "Awarded Amount",
                    value: (row) => formatCurrency(row.amount),
                    align: "right",
                },
                {
                    header: "Date Awarded",
                    value: (row) => row.awardedAt?.toLocaleDateString("en-PH", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                    }) || "-",
                    align: "center",
                },
                { header: "Status", value: (row) => row.statusBadge, align: "center" },
            ],
        });
    };

    const handleExport = async (format) => {
        setExportOpen(false);
        if (filteredAwards.length === 0) return;

        try {
            setExporting(true);
            if (format === "excel") {
                exportExcel();
            } else {
                exportPdf();
            }
        } catch (err) {
            console.error("Failed to export awarded RFQ list:", err);
            showAlert({
                type: "failed",
                title: "An error occurred",
                message: "Unable to export the list. Please try again.",
            });
        } finally {
            setExporting(false);
        }
    };

    /* ---------- Render ---------- */

    return (
        <ProcurementHeadLayout>
            <div
                className="container-fluid p-0"
                style={{ fontFamily }}
            >
                <PageHeader
                    title="Awarded RFQs"
                    subtitle="Review approved awards and continue each transaction to Purchase Order generation."
                />

                {error && (
                    <div
                        className="alert d-flex justify-content-between align-items-center"
                        style={{
                            backgroundColor: "#FCE6E6",
                            border: "1px solid #F1C8C8",
                            color: "#A42B2B",
                            fontFamily,
                        }}
                    >
                        <span>{error}</span>

                        <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            onClick={fetchAwards}
                        >
                            Retry
                        </button>
                    </div>
                )}

                {/* ---------- KPI Cards ---------- */}

                <div style={styles.cardGrid}>
                    {/* Awarded RFQs */}
                    <div style={styles.statCard}>
                        <div style={styles.statHeader}>
                            <IconList />

                            <p style={styles.statLabel}>
                                AWARDED RFQS
                            </p>
                        </div>

                        <div style={styles.statValueRow}>
                            <p style={styles.statValue}>
                                {kpis.total}
                            </p>
                        </div>

                        <p style={styles.statSubtext}>
                            Approved supplier awards
                        </p>
                    </div>

                    {/* Awarded Amount */}
                    <div style={styles.statCard}>
                        <div style={styles.statHeader}>
                            <IconPeso />

                            <p style={styles.statLabel}>
                                AWARDED AMOUNT
                            </p>
                        </div>

                        <div style={styles.statValueRow}>
                            <p style={styles.statValue}>
                                ₱
                                {kpis.totalAmount.toLocaleString(
                                    "en-PH",
                                    {
                                        minimumFractionDigits: 2,
                                    }
                                )}
                            </p>
                        </div>

                        <p style={styles.statSubtext}>
                            Combined awarded amount
                        </p>
                    </div>

                    {/* Awarded This Month */}
                    <div style={styles.statCard}>
                        <div style={styles.statHeader}>
                            <IconCalendar />

                            <p style={styles.statLabel}>
                                AWARDED THIS MONTH
                            </p>
                        </div>

                        <div style={styles.statValueRow}>
                            <p style={styles.statValue}>
                                {kpis.awardedThisMonth}
                            </p>
                        </div>

                        <p style={styles.statSubtext}>
                            Awards approved this month
                        </p>
                    </div>

                    {/* Suppliers */}
                    <div style={styles.statCard}>
                        <div style={styles.statHeader}>
                            <IconSuppliers />

                            <p style={styles.statLabel}>
                                AWARDED SUPPLIERS
                            </p>
                        </div>

                        <div style={styles.statValueRow}>
                            <p
                                style={{
                                    ...styles.statValue,
                                    color: "#1E7E34",
                                }}
                            >
                                {kpis.uniqueSuppliers}
                            </p>
                        </div>

                        <p style={styles.statSubtext}>
                            Unique suppliers awarded
                        </p>
                    </div>
                </div>

                {/* ---------- Search / Filters ---------- */}

                <div style={styles.searchBar}>
                    <div style={styles.searchInputWrap}>
                        <span style={styles.searchIcon}>
                            <IconSearch />
                        </span>

                        <input
                            type="text"
                            value={search}
                            onChange={(e) =>
                                setSearch(e.target.value)
                            }
                            placeholder="Search RFQ, PR, department, supplier..."
                            style={styles.searchInput}
                        />
                    </div>

                    <div style={styles.dateFieldWrap}>
                        <span style={styles.dateLabel}>
                            From
                        </span>

                        <input
                            type="date"
                            value={dateFrom}
                            onChange={(e) =>
                                setDateFrom(e.target.value)
                            }
                            style={styles.dateInput}
                        />
                    </div>

                    <div style={styles.dateFieldWrap}>
                        <span style={styles.dateLabel}>
                            To
                        </span>

                        <input
                            type="date"
                            value={dateTo}
                            onChange={(e) =>
                                setDateTo(e.target.value)
                            }
                            style={styles.dateInput}
                        />
                    </div>

                    <div ref={exportMenuRef} style={styles.exportWrap}>
                        <button
                            type="button"
                            style={styles.exportBtn}
                            onClick={() => setExportOpen((open) => !open)}
                            disabled={filteredAwards.length === 0 || exporting}
                        >
                            <IconDownload />
                            {exporting ? "Exporting..." : "Export List"}
                            <IconChevron />
                        </button>

                        {exportOpen && (
                            <div style={styles.exportMenu}>
                                <button
                                    type="button"
                                    style={styles.exportMenuItem}
                                    onClick={() => handleExport("excel")}
                                >
                                    Export as Excel (.xlsx)
                                </button>
                                <button
                                    type="button"
                                    style={styles.exportMenuItem}
                                    onClick={() => handleExport("pdf")}
                                >
                                    Export as PDF (.pdf)
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* ---------- Table ---------- */}

                <div className="border rounded">
                    <div
                        className="d-flex align-items-center gap-2 px-3 py-3"
                        style={{
                            backgroundColor: "#ffffff",
                            color: CRIMSON,
                            borderRadius:
                                "0.375rem 0.375rem 0 0",
                        }}
                    >
                        <span
                            className="fw-bold"
                            style={{ fontFamily }}
                        >
                            All Awarded RFQs
                        </span>
                    </div>

                    {loading ? (
                        <div className="text-center py-5">
                            <Spinner
                                animation="border"
                                style={{
                                    color: CRIMSON,
                                }}
                            />
                        </div>
                    ) : (
                        <Table
                            responsive
                            className="align-middle mb-0"
                            style={{ fontFamily }}
                        >
                            <thead>
                                <tr
                                    style={{
                                        backgroundColor: CRIMSON, color: "var(--brand-primary-foreground)",
                                    }}
                                >
                                    <th
                                        className="text-uppercase small fw-semibold py-3 ps-3 "
                                        style={{
                                            backgroundColor:
                                                CRIMSON,
                                        }}
                                    >
                                        RFQ No.
                                    </th>

                                    <th
                                        className="text-uppercase small fw-semibold py-3 "
                                        style={{
                                            backgroundColor:
                                                CRIMSON,
                                        }}
                                    >
                                        PR No.
                                    </th>

                                    <th
                                        className="text-uppercase small fw-semibold py-3 "
                                        style={{
                                            backgroundColor:
                                                CRIMSON,
                                        }}
                                    >
                                        Department
                                    </th>

                                    <th
                                        className="text-uppercase small fw-semibold py-3 "
                                        style={{
                                            backgroundColor:
                                                CRIMSON,
                                        }}
                                    >
                                        Awarded Supplier
                                    </th>

                                    <th
                                        className="text-uppercase small fw-semibold py-3 text-center "
                                        style={{
                                            backgroundColor:
                                                CRIMSON,
                                        }}
                                    >
                                        Amount
                                    </th>

                                    <th
                                        className="text-uppercase small fw-semibold py-3 text-center "
                                        style={{
                                            backgroundColor:
                                                CRIMSON,
                                        }}
                                    >
                                        Awarded
                                    </th>

                                    <th
                                        className="text-uppercase small fw-semibold py-3 text-center "
                                        style={{
                                            backgroundColor:
                                                CRIMSON,
                                        }}
                                    >
                                        Status
                                    </th>

                                    <th
                                        width="120"
                                        className="text-uppercase small fw-semibold py-3 text-center pe-3 "
                                        style={{
                                            backgroundColor:
                                                CRIMSON,
                                        }}
                                    >
                                        Action
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {visibleAwards.length > 0 ? (
                                    visibleAwards.map((award) => {
                                        const badge =
                                            getStatusStyle(
                                                award?.status || "AWARDED"
                                            );

                                        return (
                                            <tr key={award.id}>
                                                <td className="ps-3 fw-bold">
                                                    {award?.rfq_number || "-"}
                                                </td>

                                                <td>
                                                    {award?.pr_number || "-"}
                                                </td>

                                                <td>
                                                    {getDepartment(award)}
                                                </td>

                                                <td className="fw-semibold">
                                                    {getSupplier(award)}
                                                </td>

                                                <td className="fw-bold text-center">
                                                    ₱
                                                    {getAmount(award).toLocaleString(
                                                        "en-PH",
                                                        {
                                                            minimumFractionDigits: 2,
                                                        }
                                                    )}
                                                </td>

                                                <td className="text-center">
                                                    {award?.awarded_at
                                                        ? new Date(
                                                            award.awarded_at
                                                        ).toLocaleDateString()
                                                        : "-"}
                                                </td>

                                                <td className="text-center">
                                                    <span
                                                        className="badge rounded-pill px-3 py-2"
                                                        style={{
                                                            backgroundColor:
                                                                badge.bg,
                                                            color:
                                                                badge.color,
                                                            fontWeight: 600,
                                                            fontSize:
                                                                "0.75rem",
                                                        }}
                                                    >
                                                        {String(
                                                            award?.status ||
                                                            "AWARDED"
                                                        ).replaceAll(
                                                            "_",
                                                            " "
                                                        )}
                                                    </span>
                                                </td>

                                                <td className="text-center pe-3">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            navigate(
                                                                `/head/awarded/${award.id}`
                                                            )
                                                        }
                                                        style={
                                                            styles.viewButton
                                                        }
                                                    >
                                                        VIEW AWARD
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={8}
                                            className="text-center py-4 text-muted"
                                        >
                                            No awarded RFQs found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </Table>
                    )}
                </div>

                {/* ---------- Pagination ---------- */}

                <div className="d-flex justify-content-between align-items-center mt-3">
                    <span
                        className="small text-muted"
                        style={{ fontFamily }}
                    >
                        Showing{" "}
                        {filteredAwards.length === 0
                            ? 0
                            : (safePage - 1) * pageSize + 1}
                        -
                        {Math.min(
                            safePage * pageSize,
                            filteredAwards.length
                        )}{" "}
                        of {filteredAwards.length} Awarded RFQs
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
                                                            CRIMSON,
                                                        borderColor:
                                                            CRIMSON,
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
                                className={`page-item ${safePage ===
                                        pageCount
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
            </div>
        </ProcurementHeadLayout>
    );
};

export default AwardedRFQList;