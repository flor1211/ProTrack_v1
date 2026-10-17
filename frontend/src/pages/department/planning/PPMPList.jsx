import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import DepartmentLayout from "../../../layouts/DepartmentLayout";
import PageHeader from "../../../components/department/PageHeader";

import CreatePPMPModal from "../../../components/department/modals/CreatePPMPModal";

import { getPPMPs } from "../../../services/planningService";

import { useAlert } from "../../../contexts/useAlert";

/* ---------- Design tokens ---------- */
const CRIMSON = "#8B0000";
const MUTED = "#8A8A8A";
const fontFamily = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

const styles = {
    /* ---------- Search / Filter bar ---------- */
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
    exportBtn: {
        marginLeft: "auto",
        height: "40px",
        borderRadius: "6px",
        border: "none",
        padding: "0 18px",
        fontSize: "15px",
        fontWeight: 600,
        color: "#FFFFFF",
        backgroundColor: CRIMSON,
        display: "flex",
        alignItems: "center",
        gap: "8px",
        cursor: "pointer",
        whiteSpace: "nowrap",
        fontFamily,
    },

    /* Matched to the same red-button pattern as exportBtn */
    viewDetailsBtn: {
        height: "34px",
        borderRadius: "8px",
        border: "none",
        padding: "0.35rem 1.0rem",
        fontSize: "0.75rem",
        fontWeight: 600,
        color: "#FFFFFF",
        backgroundColor: CRIMSON,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        whiteSpace: "nowrap",
        width: "120px",
        fontFamily,
    },
};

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
        <circle cx="11" cy="11" r="7"></circle>
        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
    </svg>
);

const IconDownload = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 3v12m0 0l-4-4m4 4l4-4" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const PPMPList = () => {

    const navigate = useNavigate();
    const { showAlert } = useAlert();

    const [ppmps, setPPMPs] = useState([]);
    const [loading, setLoading] = useState(true);

    const [showCreateModal, setShowCreateModal] = useState(false);

    const [search, setSearch] = useState("");
    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 10;

    useEffect(() => {
        loadPPMPs();
    }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [search, dateFrom, dateTo]);

    const loadPPMPs = async () => {

        try {
            const response = await getPPMPs();
            setPPMPs(response.data.data);
        } catch (error) {
            console.error(error);
            showAlert({
                type: "failed",
                title: "An error occured",
                message: "Failed to load PPMP. Please try again."
            })

        } finally {

            setLoading(false);

        }

    };

    const handleExport = () => {
        if (ppmps.length === 0) return;

        const headers = [
            "PPMP Number",
            "Fiscal Year",
            "PPMP Type",
            "Source of Funds",
            "Total Budget",
            "Date Created",
            "Status",
        ];

        const rows = ppmps.map((ppmp) => [
            ppmp.ppmp_number || "-",
            `FY ${ppmp.fiscal_year}`,
            ppmp.ppmp_type === "SUPPLEMENTAL" ? "Supplemental" : "Regular",
            ppmp.source_of_funds || "-",
            `₱${Number(ppmp.total_budget || 0).toLocaleString()}`,
            new Date(ppmp.created_at).toLocaleDateString(),
            ppmp.status || "-",
        ]);

        const csvContent = [headers, ...rows]
            .map((row) => row.map((cell) => `"${cell}"`).join(","))
            .join("\n");

        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", `ppmps-${Date.now()}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const filteredPPMPs = useMemo(() => {
        const keyword = search.toLowerCase();

        return ppmps.filter((ppmp) => {
            const matchesSearch =
                keyword.length === 0 ||
                `fy ${ppmp.fiscal_year}`.toLowerCase().includes(keyword) ||
                ppmp.status?.toLowerCase().includes(keyword);

            const matchesDateFrom =
                !dateFrom || new Date(ppmp.created_at) >= new Date(dateFrom);

            const matchesDateTo =
                !dateTo || new Date(ppmp.created_at) <= new Date(dateTo);

            return matchesSearch && matchesDateFrom && matchesDateTo;
        });
    }, [ppmps, search, dateFrom, dateTo]);

    const pageCount = Math.max(1, Math.ceil(filteredPPMPs.length / pageSize));
    const safePage = Math.min(currentPage, pageCount);
    const visiblePPMPs = filteredPPMPs.slice((safePage - 1) * pageSize, safePage * pageSize);

    return (

        <DepartmentLayout>

            <PageHeader
                title="Project Procurement Management Plan"
                subtitle="Manage your department procurement plans."
                buttonText="+ Create PPMP"
                onButtonClick={() => setShowCreateModal(true)}
            />

            {/* Search / filters bar */}
            <div style={styles.searchBar}>

                <div style={styles.searchInputWrap}>
                    <span style={styles.searchIcon}>
                        <IconSearch />
                    </span>
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search by fiscal year or status..."
                        style={styles.searchInput}
                    />
                </div>

                <div style={styles.dateFieldWrap}>
                    <span style={styles.dateLabel}>From</span>
                    <input
                        type="date"
                        value={dateFrom}
                        onChange={(e) => setDateFrom(e.target.value)}
                        style={styles.dateInput}
                    />
                </div>

                <div style={styles.dateFieldWrap}>
                    <span style={styles.dateLabel}>To</span>
                    <input
                        type="date"
                        value={dateTo}
                        onChange={(e) => setDateTo(e.target.value)}
                        style={styles.dateInput}
                    />
                </div>

                <button
                    style={styles.exportBtn}
                    onClick={handleExport}
                    disabled={ppmps.length === 0}
                >
                    <IconDownload />
                    Export List
                </button>

            </div>

            <div className="border rounded">

                <div
                    className="d-flex align-items-center gap-2 px-3 py-3"
                    style={{ backgroundColor: "#ffffff", color: "#8B0000", borderRadius: "0.375rem 0.375rem 0 0" }}
                >
                    <span className="fw-bold">All PPMPs</span>
                </div>

                <div className="table-responsive">

                    <table className="table align-middle mb-0">

                        <thead>

                            <tr style={{ backgroundColor: "#8B0000" }}>

                                <th className="text-uppercase small fw-semibold py-3 ps-3 text-white" style={{ backgroundColor: "#8B0000" }}>
                                    PPMP Number
                                </th>

                                <th className="text-uppercase small fw-semibold py-3 text-white text-center" style={{ backgroundColor: "#8B0000" }}>
                                    Fiscal Year
                                </th>

                                <th className="text-uppercase small fw-semibold py-3 text-white text-center" style={{ backgroundColor: "#8B0000" }}>
                                    PPMP Type
                                </th>

                                <th className="text-uppercase small fw-semibold py-3 text-white text-center" style={{ backgroundColor: "#8B0000" }}>
                                    Source of Funds
                                </th>

                                <th className="text-uppercase small fw-semibold py-3 text-white text-center" style={{ backgroundColor: "#8B0000" }}>
                                    Total Budget
                                </th>

                                <th className="text-uppercase small fw-semibold py-3 text-white text-center" style={{ backgroundColor: "#8B0000" }}>
                                    Date Created
                                </th>

                                {/* <th className="text-uppercase small fw-semibold py-3 text-white text-center" style={{ backgroundColor: "#8B0000" }}>
                                    Status
                                </th> */}

                                <th
                                    width="150"
                                    className="text-uppercase small fw-semibold py-3 text-center pe-3 text-white"
                                    style={{ backgroundColor: "#8B0000" }}
                                >
                                    Action
                                </th>

                            </tr>

                        </thead>

                        <tbody>

                            {

                                loading ?

                                    (

                                        <tr>

                                            <td
                                                colSpan="8"
                                                className="text-center py-5"
                                            >

                                                <div
                                                    className="spinner-border"
                                                    style={{ color: "#8B0000" }}
                                                />

                                            </td>

                                        </tr>

                                    )

                                    :

                                    visiblePPMPs.length === 0 ?

                                        (

                                            <tr>

                                                <td
                                                    colSpan="8"
                                                    className="text-center py-4 text-muted"
                                                >

                                                    No PPMP found.

                                                </td>

                                            </tr>

                                        )

                                        :

                                        visiblePPMPs.map((ppmp) => (

                                            <tr key={ppmp.id}>

                                                <td className="ps-3 fw-bold">
                                                    {ppmp.ppmp_number || "-"}
                                                </td>

                                                <td className="text-center">
                                                    FY {ppmp.fiscal_year}
                                                </td>

                                                <td className="text-center">
                                                    <span
                                                        className="badge rounded-pill px-3 py-2"
                                                        style={{
                                                            backgroundColor:
                                                                ppmp.ppmp_type === "SUPPLEMENTAL"
                                                                    ? "#FFF3CD"
                                                                    : "#E6F4EA",
                                                            color:
                                                                ppmp.ppmp_type === "SUPPLEMENTAL"
                                                                    ? "#8A6D00"
                                                                    : "#1E7E34",
                                                            fontWeight: 600,
                                                            fontSize: "0.75rem",
                                                        }}
                                                    >
                                                        {ppmp.ppmp_type === "SUPPLEMENTAL"
                                                            ? "Supplemental"
                                                            : "Regular"}
                                                    </span>
                                                </td>

                                                <td className="text-center">
                                                    {ppmp.source_of_funds || "—"}
                                                </td>

                                                <td className="fw-bold text-center">
                                                    ₱{Number(
                                                        ppmp.total_budget || 0
                                                    ).toLocaleString()}
                                                </td>

                                                <td className="text-center">
                                                    {new Date(
                                                        ppmp.created_at
                                                    ).toLocaleDateString()}
                                                </td>

                                                {/* <td className="text-center">
                                                    <span
                                                        className="badge rounded-pill px-3 py-2"
                                                        style={{
                                                            backgroundColor:
                                                                ppmp.status === "APPROVED"
                                                                    ? "#E6F4EA"
                                                                    : ppmp.status === "REJECTED"
                                                                        ? "#FDECEC"
                                                                        : "#FFF3CD",
                                                            color:
                                                                ppmp.status === "APPROVED"
                                                                    ? "#1E7E34"
                                                                    : ppmp.status === "REJECTED"
                                                                        ? "#B42318"
                                                                        : "#8A6D00",
                                                            fontWeight: 600,
                                                            fontSize: "0.75rem",
                                                        }}
                                                    >
                                                        {ppmp.status || "DRAFT"}
                                                    </span>
                                                </td> */}

                                                <td
                                                    className="text-center"
                                                    style={{ paddingRight: "0.75rem" }}
                                                >
                                                    <button
                                                        className="btn btn-sm"
                                                        onClick={() =>
                                                            navigate(
                                                                `/department/ppmps/${ppmp.id}`
                                                            )
                                                        }
                                                        style={styles.viewDetailsBtn}
                                                    >
                                                        View Details
                                                    </button>
                                                </td>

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
                    Showing {filteredPPMPs.length === 0 ? 0 : (safePage - 1) * pageSize + 1}-{Math.min(safePage * pageSize, filteredPPMPs.length)} of {filteredPPMPs.length} PPMPs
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

            <CreatePPMPModal

                show={showCreateModal}

                onClose={() =>
                    setShowCreateModal(false)
                }

                onSuccess={(ppmp) => {

                    setShowCreateModal(false);

                    navigate(
                        `/department/ppmps/${ppmp.id}`
                    );

                }}

            />

        </DepartmentLayout>

    );

}

export default PPMPList;