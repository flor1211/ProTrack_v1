import { useEffect, useMemo, useRef, useState } from "react";
import { Table, Spinner } from "react-bootstrap";
import { useNavigate } from "react-router-dom";

import ProcurementHeadLayout from "../../../layouts/ProcurementHeadLayout";
import PageHeader from "../../../components/procurement/ProcurementPageHeader";
import PPMPUACSListCell from "../../../components/planning/ppmp/PPMPUACSListCell";

import { getAllPPMP } from "../../../services/planningService";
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

    select: {
        height: "40px",
        minWidth: "180px",
        borderRadius: "10px",
        border: "1px solid #E8E6E1",
        padding: "0 12px",
        fontSize: "14px",
        color: "#3A3A3A",
        outline: "none",
        backgroundColor: "#FFFFFF",
        fontFamily,
        cursor: "pointer",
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

const IconClock = () => (
    <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
    >
        <circle cx="12" cy="12" r="9" stroke={CRIMSON} strokeWidth="1.7" />
        <path
            d="M12 7v5l3.5 2"
            stroke={CRIMSON}
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
);

const IconReview = () => (
    <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
    >
        <path
            d="M4 5h16v14H4z"
            stroke={CRIMSON}
            strokeWidth="1.7"
            strokeLinejoin="round"
        />
        <path
            d="M8 9h8M8 13h5"
            stroke={CRIMSON}
            strokeWidth="1.7"
            strokeLinecap="round"
        />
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
    DRAFT: {
        bg: "#EAEAEA",
        color: "#555555",
    },

    SUBMITTED: {
        bg: "#E7F1FF",
        color: "#0D6EFD",
    },

    UNDER_REVIEW: {
        bg: "#FFF3CD",
        color: "#8A6D00",
    },

    APPROVED: {
        bg: "#E6F4EA",
        color: "#1E7E34",
    },

    REJECTED: {
        bg: "#FBE7E7",
        color: "#8B0000",
    },
};

/* ---------- Component ---------- */

const PPMPManagementList = () => {
    const navigate = useNavigate();
    const { showAlert } = useAlert();

    const [ppmps, setPPMPs] = useState([]);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");
    const [exportOpen, setExportOpen] = useState(false);
    const [exporting, setExporting] = useState(false);
    const exportMenuRef = useRef(null);

    const [currentPage, setCurrentPage] = useState(1);

    const pageSize = 10;

    /* ---------- Load ---------- */

    useEffect(() => {
        fetchPPMPs();
    }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [statusFilter, search, dateFrom, dateTo]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (exportMenuRef.current && !exportMenuRef.current.contains(event.target)) {
                setExportOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const fetchPPMPs = async () => {
        try {
            setLoading(true);

            const response = await getAllPPMP();

            setPPMPs(response?.data?.data || []);
        } catch (error) {
            console.error("Failed to load PPMPs:", error);
            setPPMPs([]);
        } finally {
            setLoading(false);
        }
    };

    /* ---------- Filtering ---------- */

    const filteredPPMPs = useMemo(() => {
        const keyword = search.trim().toLowerCase();

        return ppmps.filter((ppmp) => {
            const departmentName =
                ppmp.department_name ||
                ppmp.department?.name ||
                "";

            const fiscalYear = String(
                ppmp.fiscal_year ??
                ppmp.fiscal_year_value ??
                ""
            );

            const ppmpNumber =
                ppmp.ppmp_number ||
                "";

            const type =
                ppmp.ppmp_type ||
                "";

            const sourceOfFunds =
                ppmp.source_of_funds ||
                "";

            const status =
                ppmp.status ||
                "";

            const matchesStatus =
                statusFilter === "ALL" ||
                status === statusFilter;

            const matchesSearch =
                keyword.length === 0 ||
                departmentName.toLowerCase().includes(keyword) ||
                fiscalYear.toLowerCase().includes(keyword) ||
                ppmpNumber.toLowerCase().includes(keyword) ||
                type.toLowerCase().includes(keyword) ||
                sourceOfFunds.toLowerCase().includes(keyword) ||
                status.toLowerCase().includes(keyword);

            const createdAt = ppmp.created_at
                ? new Date(ppmp.created_at)
                : null;

            const matchesDateFrom =
                !dateFrom ||
                (createdAt &&
                    createdAt >=
                    new Date(`${dateFrom}T00:00:00`));

            const matchesDateTo =
                !dateTo ||
                (createdAt &&
                    createdAt <=
                    new Date(`${dateTo}T23:59:59`));

            return (
                matchesStatus &&
                matchesSearch &&
                matchesDateFrom &&
                matchesDateTo
            );
        });
    }, [
        ppmps,
        search,
        statusFilter,
        dateFrom,
        dateTo,
    ]);

    /* ---------- KPI ---------- */

    const kpis = useMemo(() => {
        const totalBudget = filteredPPMPs.reduce(
            (sum, ppmp) =>
                sum + Number(ppmp.total_budget || 0),
            0
        );

        const totalItems = filteredPPMPs.reduce(
            (sum, ppmp) =>
                sum +
                Number(
                    ppmp.item_count ??
                    ppmp.items_count ??
                    ppmp.items?.length ??
                    0
                ),
            0
        );

        const pendingPPMPs = filteredPPMPs.filter(
            (ppmp) =>
                ppmp.status === "SUBMITTED" ||
                ppmp.status === "UNDER_REVIEW"
        ).length;

        const approvedPPMPs = filteredPPMPs.filter(
            (ppmp) => ppmp.status === "APPROVED"
        ).length;

        return {
            total: filteredPPMPs.length,
            totalBudget,
            totalItems,
            pendingPPMPs,
            approvedPPMPs,
        };
    }, [filteredPPMPs]);

    /* ---------- Pagination ---------- */

    const pageCount = Math.max(
        1,
        Math.ceil(filteredPPMPs.length / pageSize)
    );

    const safePage = Math.min(
        currentPage,
        pageCount
    );

    const visiblePPMPs = filteredPPMPs.slice(
        (safePage - 1) * pageSize,
        safePage * pageSize
    );

    /* ---------- Helpers ---------- */

    const getPPMPNumber = (ppmp) => {
        return ppmp.ppmp_number || "-";
    };

    const getFiscalYear = (ppmp) => {
        return (
            ppmp.fiscal_year ??
            ppmp.fiscal_year_value ??
            "-"
        );
    };

    const getPPMPType = (ppmp) => {
        if (!ppmp.ppmp_type) {
            return "-";
        }

        return ppmp.ppmp_type === "SUPPLEMENTAL"
            ? "Supplemental"
            : "Regular";
    };

    const getSourceOfFunds = (ppmp) => {
        return ppmp.source_of_funds || "-";
    };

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

    const getExcelStatusStyle = (status) => {
        if (status === "APPROVED") return XF.STATUS_GREEN;
        if (status === "REJECTED") return XF.STATUS_RED;
        if (status === "SUBMITTED" || status === "UNDER_REVIEW") return XF.STATUS_YELLOW;
        return XF.STATUS_GREY;
    };

    const buildExportRows = () =>
        filteredPPMPs.map((ppmp) => {
            const createdAt = ppmp.created_at ? new Date(ppmp.created_at) : null;
            const validCreatedAt =
                createdAt && !Number.isNaN(createdAt.getTime()) ? createdAt : null;
            const status = String(ppmp.status || "-").replaceAll("_", " ");
            const type = getPPMPType(ppmp);

            return {
                ppmpNumber: getPPMPNumber(ppmp),
                department: ppmp.department_name || ppmp.department?.name || "-",
                fiscalYear: `FY ${getFiscalYear(ppmp)}`,
                type,
                typeBadge: type === "Supplemental"
                    ? { label: type, bg: "#FFF3CD", color: "#8A6D00" }
                    : type === "Regular"
                        ? { label: type, bg: "#E6F4EA", color: "#1E7E34" }
                        : { label: type, bg: "#EAEAEA", color: "#555555" },
                typeStyle: type === "Supplemental"
                    ? XF.STATUS_YELLOW
                    : type === "Regular"
                        ? XF.STATUS_GREEN
                        : XF.STATUS_GREY,
                source: getSourceOfFunds(ppmp),
                budget: Number(ppmp.total_budget || 0),
                createdAt: validCreatedAt,
                status,
                statusStyle: getExcelStatusStyle(ppmp.status),
                statusBadge: {
                    label: status,
                    ...getStatusStyle(ppmp.status),
                },
            };
        });

    const exportExcel = () => {
        const rows = buildExportRows();
        const blob = buildXlsxBlob({
            sheetName: "PPMP List",
            columns: [
                { header: "PPMP Number", width: 22 },
                { header: "Department", width: 28 },
                { header: "Fiscal Year", width: 16 },
                { header: "Type", width: 18 },
                { header: "Source of Funds", width: 30 },
                { header: "Total Budget", width: 20 },
                { header: "Date Created", width: 24 },
                { header: "Status", width: 18 },
            ],
            rows: rows.map((row) => [
                { type: "text", style: XF.BOLD, value: row.ppmpNumber },
                { type: "text", style: XF.TEXT, value: row.department },
                { type: "text", style: XF.TEXT, value: row.fiscalYear },
                { type: "text", style: row.typeStyle, value: row.type },
                { type: "text", style: XF.TEXT, value: row.source },
                { type: "number", style: XF.AMOUNT, value: row.budget },
                { type: "date", style: XF.DATE, value: row.createdAt },
                {
                    type: "text",
                    style: row.statusStyle,
                    value: row.status,
                },
            ]),
        });

        downloadBlob(blob, `ppmp-management-${Date.now()}.xlsx`);
    };

    const exportPdf = () => {
        const rows = buildExportRows();
        printTableAsPdf({
            documentTitle: "ppmp-management",
            title: "Project Procurement Management Plans",
            recordCount: `${rows.length} PPMP${rows.length === 1 ? "" : "s"}`,
            fontFamily,
            rows,
            columns: [
                { header: "PPMP Number", value: (row) => row.ppmpNumber, emphasis: true },
                { header: "Department", value: (row) => row.department },
                { header: "Fiscal Year", value: (row) => row.fiscalYear, align: "center" },
                { header: "Type", value: (row) => row.typeBadge, align: "center" },
                { header: "Source of Funds", value: (row) => row.source },
                {
                    header: "Total Budget",
                    value: (row) => formatCurrency(row.budget),
                    align: "right",
                },
                {
                    header: "Date Created",
                    value: (row) => row.createdAt?.toLocaleDateString("en-PH", {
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
        if (filteredPPMPs.length === 0) return;

        try {
            setExporting(true);
            if (format === "excel") {
                exportExcel();
            } else {
                exportPdf();
            }
        } catch (error) {
            console.error("Failed to export PPMP list:", error);
            showAlert({
                type: "error",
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
                    title="PPMP Management"
                    subtitle="View and review Project Procurement Management Plans."
                />

                {/* ---------- KPI Cards ---------- */}

                <div style={styles.cardGrid}>
                    {/* Total PPMPs */}
                    <div style={styles.statCard}>
                        <div style={styles.statHeader}>
                            <IconList />

                            <p style={styles.statLabel}>
                                TOTAL PPMPS
                            </p>
                        </div>

                        <div style={styles.statValueRow}>
                            <p style={styles.statValue}>
                                {kpis.total}
                            </p>
                        </div>

                        <p style={styles.statSubtext}>
                            Available procurement plans
                        </p>
                    </div>

                    {/* Total Budget */}
                    <div style={styles.statCard}>
                        <div style={styles.statHeader}>
                            <IconPeso />

                            <p style={styles.statLabel}>
                                TOTAL BUDGET
                            </p>
                        </div>

                        <div style={styles.statValueRow}>
                            <p style={styles.statValue}>
                                ₱
                                {kpis.totalBudget.toLocaleString(
                                    "en-PH",
                                    {
                                        minimumFractionDigits: 2,
                                    }
                                )}
                            </p>
                        </div>

                        <p style={styles.statSubtext}>
                            Combined PPMP planned amount
                        </p>
                    </div>

                    {/* Review Queue */}
                    <div style={styles.statCard}>
                        <div style={styles.statHeader}>
                            <IconClock />

                            <p style={styles.statLabel}>
                                REVIEW QUEUE
                            </p>
                        </div>

                        <div style={styles.statValueRow}>
                            <p style={styles.statValue}>
                                {kpis.pendingPPMPs}
                            </p>
                        </div>

                        <p style={styles.statSubtext}>
                            PPMPs requiring attention
                        </p>
                    </div>

                    {/* Approved PPMPs */}
                    <div style={styles.statCard}>
                        <div style={styles.statHeader}>
                            <IconReview />

                            <p style={styles.statLabel}>
                                APPROVED PPMPS
                            </p>
                        </div>

                        <div style={styles.statValueRow}>
                            <p
                                style={{
                                    ...styles.statValue,
                                    color: "#1E7E34",
                                }}
                            >
                                {kpis.approvedPPMPs}
                            </p>
                        </div>

                        <p style={styles.statSubtext}>
                            Completed PPMP-level records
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
                            placeholder="Search PPMP number, department, FY..."
                            style={styles.searchInput}
                        />
                    </div>

                    <select
                        value={statusFilter}
                        onChange={(e) =>
                            setStatusFilter(e.target.value)
                        }
                        style={styles.select}
                    >
                        <option value="ALL">
                            All Status
                        </option>

                        <option value="DRAFT">
                            Draft
                        </option>

                        <option value="SUBMITTED">
                            Submitted
                        </option>

                        <option value="UNDER_REVIEW">
                            Under Review
                        </option>

                        <option value="APPROVED">
                            Approved
                        </option>

                        <option value="REJECTED">
                            Rejected
                        </option>
                    </select>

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
                            disabled={filteredPPMPs.length === 0 || exporting}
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
                            All PPMPs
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
                                        PPMP No.
                                    </th>

                                    <th
                                        className="text-uppercase small fw-semibold py-3"
                                        style={{ backgroundColor: CRIMSON }}
                                    >
                                        UACS Budget Classification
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
                                        className="text-uppercase small fw-semibold py-3 text-center "
                                        style={{
                                            backgroundColor:
                                                CRIMSON,
                                        }}
                                    >
                                        FY
                                    </th>

                                    <th
                                        className="text-uppercase small fw-semibold py-3 text-center "
                                        style={{
                                            backgroundColor:
                                                CRIMSON,
                                        }}
                                    >
                                        Type
                                    </th>

                                    <th
                                        className="text-uppercase small fw-semibold py-3 "
                                        style={{
                                            backgroundColor:
                                                CRIMSON,
                                        }}
                                    >
                                        Source of Funds
                                    </th>

                                    <th
                                        className="text-uppercase small fw-semibold py-3 text-center "
                                        style={{
                                            backgroundColor:
                                                CRIMSON,
                                        }}
                                    >
                                        Budget
                                    </th>

                                    <th
                                        className="text-uppercase small fw-semibold py-3 text-center "
                                        style={{
                                            backgroundColor:
                                                CRIMSON,
                                        }}
                                    >
                                        Created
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
                                {visiblePPMPs.length > 0 ? (
                                    visiblePPMPs.map((ppmp) => {
                                        const badge =
                                            getStatusStyle(
                                                ppmp.status
                                            );

                                        return (
                                            <tr key={ppmp.id}>
                                                <td className="ps-3 fw-bold">
                                                    {getPPMPNumber(
                                                        ppmp
                                                    )}
                                                </td>

                                                <td>
                                                    <PPMPUACSListCell selection={ppmp.selected_uacs_object_code} />
                                                </td>

                                                <td>
                                                    {ppmp.department_name ||
                                                        ppmp
                                                            .department
                                                            ?.name ||
                                                        "-"}
                                                </td>

                                                <td className="text-center">
                                                    {getFiscalYear(
                                                        ppmp
                                                    )}
                                                </td>

                                                <td className="text-center">
                                                    {getPPMPType(
                                                        ppmp
                                                    )}
                                                </td>

                                                <td>
                                                    {getSourceOfFunds(
                                                        ppmp
                                                    )}
                                                </td>

                                                <td className="fw-bold text-center">
                                                    ₱
                                                    {Number(
                                                        ppmp.total_budget ||
                                                        0
                                                    ).toLocaleString(
                                                        "en-PH",
                                                        {
                                                            minimumFractionDigits: 2,
                                                        }
                                                    )}
                                                </td>

                                                <td className="text-center">
                                                    {ppmp.created_at
                                                        ? new Date(
                                                            ppmp.created_at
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
                                                            ppmp.status ||
                                                            "-"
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
                                                                `/head/ppmps/${ppmp.id}`
                                                            )
                                                        }
                                                        style={
                                                            styles.viewButton
                                                        }
                                                    >
                                                        VIEW PPMP
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={10}
                                            className="text-center py-4 text-muted"
                                        >
                                            No PPMPs found.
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
                        {filteredPPMPs.length === 0
                            ? 0
                            : (safePage - 1) * pageSize + 1}
                        -
                        {Math.min(
                            safePage * pageSize,
                            filteredPPMPs.length
                        )}{" "}
                        of {filteredPPMPs.length} PPMPs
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

export default PPMPManagementList;
