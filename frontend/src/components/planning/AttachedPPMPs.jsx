import { useState } from "react";
import { useNavigate } from "react-router-dom";

const CRIMSON = "var(--brand-primary)";
const PAGE_SIZE = 10;
const UNSPECIFIED = "__unspecified__";
const tableHeaderStyle = {
    backgroundColor: "var(--brand-primary)",
    color: "var(--brand-primary-foreground)",
};
const STATUS_STYLES = {
    DRAFT: ["#EAEAEA", "#555555"],
    SUBMITTED: ["#E0F3F8", "#1E6F86"],
    UNDER_REVIEW: ["#FFF3CD", "#8A6D00"],
    APPROVED: ["#E6F4EA", "#1E7E34"],
    REJECTED: ["#FCE6E6", "#C0392B"],
};

const formatCurrency = (amount) => {
    if (amount === null || amount === undefined || amount === "") return "—";
    const value = Number(amount);
    return Number.isFinite(value)
        ? value.toLocaleString("en-PH", { style: "currency", currency: "PHP" })
        : "—";
};

const StatusBadge = ({ status }) => {
    if (!status) return <span className="text-muted">—</span>;
    const [background, color] = STATUS_STYLES[status] || ["#EAEAEA", "#555555"];
    return (
        <span className="badge rounded-pill px-3 py-2" style={{ backgroundColor: background, color, fontSize: "0.75rem" }}>
            {String(status).replaceAll("_", " ")}
        </span>
    );
};

export default function AttachedPPMPs({ ppmps = [], role, headerActions }) {
    const navigate = useNavigate();
    const detailBase = role === "head" ? "/head/ppmps" : "/staff/ppmps";
    const [searchQuery, setSearchQuery] = useState("");
    const [departmentFilter, setDepartmentFilter] = useState("");
    const [fundSourceFilter, setFundSourceFilter] = useState("");
    const [currentPage, setCurrentPage] = useState(1);

    const departmentOptions = [...new Set(ppmps.map((ppmp) => ppmp.department?.trim() || UNSPECIFIED))]
        .sort((a, b) => a === UNSPECIFIED ? 1 : b === UNSPECIFIED ? -1 : a.localeCompare(b));
    const fundSourceOptions = [...new Set(ppmps.map((ppmp) => ppmp.source_of_funds?.trim() || UNSPECIFIED))]
        .sort((a, b) => a === UNSPECIFIED ? 1 : b === UNSPECIFIED ? -1 : a.localeCompare(b));
    const normalizedQuery = searchQuery.trim().toLocaleLowerCase();
    const searchedPPMPs = ppmps.filter((ppmp) => {
        if (!normalizedQuery) return true;
        return [ppmp.project_description, ppmp.ppmp_number, ppmp.department]
            .some((value) => String(value || "").toLocaleLowerCase().includes(normalizedQuery));
    });
    const matchingPPMPs = searchedPPMPs.filter((ppmp) => {
        const department = ppmp.department?.trim() || UNSPECIFIED;
        const fundSource = ppmp.source_of_funds?.trim() || UNSPECIFIED;
        return (!departmentFilter || department === departmentFilter)
            && (!fundSourceFilter || fundSource === fundSourceFilter);
    });
    const pageCount = Math.max(1, Math.ceil(matchingPPMPs.length / PAGE_SIZE));
    const safePage = Math.min(currentPage, pageCount);
    const visiblePPMPs = matchingPPMPs.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

    const clearFilters = () => {
        setDepartmentFilter("");
        setFundSourceFilter("");
        setCurrentPage(1);
    };

    return (
        <section className="border rounded mb-4" style={{ fontFamily: 'system-ui, -apple-system, "Segoe UI", sans-serif', overflow: "hidden" }}>
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 px-3 py-3 bg-white">
                <div>
                    <h2 className="h6 fw-bold mb-1" style={{ color: CRIMSON }}>Attached Project Procurement Management Plans</h2>
                    <p className="small text-muted mb-0">These are the PPMPs included in this APP.</p>
                </div>
                <div className="d-flex align-items-center gap-3">
                    <span className="small text-muted">{matchingPPMPs.length} matching PPMP{matchingPPMPs.length !== 1 ? "s" : ""}</span>
                    {headerActions}
                </div>
            </div>

            {ppmps.length === 0 ? (
                <div className="text-center px-3 py-5 border-top">
                    <div className="fw-semibold mb-1">No PPMPs attached yet</div>
                    <div className="small text-muted">Attached plans will appear here.</div>
                </div>
            ) : (
                <>
                    <div className="d-flex flex-wrap align-items-end gap-3 px-3 py-3 border-top bg-white">
                        <div style={{ minWidth: 260, flex: "1 1 280px", maxWidth: 440 }}>
                            <label htmlFor="attached-ppmp-search" className="form-label small fw-semibold mb-1">Search PPMPs</label>
                            <div className="input-group input-group-sm">
                                <input
                                    id="attached-ppmp-search"
                                    type="search"
                                    className="form-control"
                                    value={searchQuery}
                                    placeholder="Search PPMPs by title, PPMP number, or department..."
                                    onChange={(event) => {
                                        setSearchQuery(event.target.value);
                                        setCurrentPage(1);
                                    }}
                                />
                                {searchQuery && (
                                    <button
                                        type="button"
                                        className="btn btn-outline-secondary"
                                        onClick={() => {
                                            setSearchQuery("");
                                            setCurrentPage(1);
                                        }}
                                        aria-label="Clear PPMP search"
                                        title="Clear search"
                                    >
                                        ×
                                    </button>
                                )}
                            </div>
                        </div>
                        <div style={{ minWidth: 190, flex: "1 1 190px", maxWidth: 280 }}>
                            <label htmlFor="attached-ppmp-department" className="form-label small fw-semibold mb-1">Department</label>
                            <select
                                id="attached-ppmp-department"
                                className="form-select form-select-sm"
                                value={departmentFilter}
                                onChange={(event) => {
                                    setDepartmentFilter(event.target.value);
                                    setCurrentPage(1);
                                }}
                            >
                                <option value="">All Departments</option>
                                {departmentOptions.map((department) => (
                                    <option key={department} value={department}>
                                        {department === UNSPECIFIED ? "Not specified" : department}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div style={{ minWidth: 190, flex: "1 1 190px", maxWidth: 280 }}>
                            <label htmlFor="attached-ppmp-fund-source" className="form-label small fw-semibold mb-1">Fund Source</label>
                            <select
                                id="attached-ppmp-fund-source"
                                className="form-select form-select-sm"
                                value={fundSourceFilter}
                                onChange={(event) => {
                                    setFundSourceFilter(event.target.value);
                                    setCurrentPage(1);
                                }}
                            >
                                <option value="">All Fund Sources</option>
                                {fundSourceOptions.map((fundSource) => (
                                    <option key={fundSource} value={fundSource}>
                                        {fundSource === UNSPECIFIED ? "Not specified" : fundSource}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <button
                            type="button"
                            className="btn btn-sm btn-outline-secondary"
                            onClick={clearFilters}
                            disabled={!departmentFilter && !fundSourceFilter}
                        >
                            Clear Filters
                        </button>
                    </div>
                    <div className="table-responsive">
                    <table className="table align-middle mb-0">
                        <thead>
                            <tr>
                                <th className="ps-3 py-3" style={tableHeaderStyle}>PPMP</th>
                                <th className="py-3" style={tableHeaderStyle}>Department</th>
                                <th className="py-3" style={tableHeaderStyle}>Fund Source</th>
                                <th className="py-3 text-center" style={tableHeaderStyle}>Fiscal Year</th>
                                <th className="py-3 text-center" style={tableHeaderStyle}>Status</th>
                                <th className="py-3 text-end" style={tableHeaderStyle}>Total Budget</th>
                                <th className="pe-3 py-3 text-end" style={tableHeaderStyle}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {visiblePPMPs.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="text-center text-muted py-5">
                                            No PPMPs found matching your search and selected filters.
                                    </td>
                                </tr>
                            ) : visiblePPMPs.map((ppmp) => (
                                <tr key={ppmp.id}>
                                    <td className="ps-3" style={{ minWidth: 230 }}>
                                        <div className="fw-bold">{ppmp.project_description?.trim() || "Project description unavailable"}</div>
                                        {ppmp.ppmp_number && <div className="small text-muted">{ppmp.ppmp_number}</div>}
                                    </td>
                                    <td>{ppmp.department || "—"}</td>
                                    <td>{ppmp.source_of_funds || <span className="text-muted">Not specified</span>}</td>
                                    <td className="text-center text-nowrap">{ppmp.fiscal_year ? `FY ${ppmp.fiscal_year}` : "—"}</td>
                                    <td className="text-center"><StatusBadge status={ppmp.status} /></td>
                                    <td className="text-end text-nowrap fw-semibold">{formatCurrency(ppmp.total_budget)}</td>
                                    <td className="pe-3 text-end">
                                        <button
                                            type="button"
                                            className="btn btn-sm"
                                            style={{ backgroundColor: CRIMSON, borderColor: CRIMSON, color: "#fff", whiteSpace: "nowrap" }}
                                            onClick={() => navigate(`${detailBase}/${ppmp.id}`)}
                                            aria-label={`View PPMP details for ${ppmp.project_description || ppmp.ppmp_number || ppmp.id}`}
                                        >
                                            View PPMP Details
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 px-3 py-3 border-top bg-white">
                        <span className="small text-muted">
                            Showing {matchingPPMPs.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1}
                            -{Math.min(safePage * PAGE_SIZE, matchingPPMPs.length)} of {matchingPPMPs.length} matching PPMP{matchingPPMPs.length !== 1 ? "s" : ""}
                        </span>
                        <div className="d-flex align-items-center gap-2 ms-auto">
                            <button
                                type="button"
                                className="btn btn-sm btn-outline-secondary"
                                onClick={() => setCurrentPage((page) => Math.max(page - 1, 1))}
                                disabled={safePage === 1}
                            >
                                Previous
                            </button>
                            <span className="small text-nowrap" aria-live="polite">Page {safePage} of {pageCount}</span>
                            <button
                                type="button"
                                className="btn btn-sm"
                                style={{
                                    backgroundColor: safePage < pageCount ? "var(--brand-primary)" : "transparent",
                                    borderColor: safePage < pageCount ? "var(--brand-primary)" : "#ced4da",
                                    color: safePage < pageCount ? "var(--brand-primary-foreground)" : "#6c757d",
                                }}
                                onClick={() => setCurrentPage((page) => Math.min(page + 1, pageCount))}
                                disabled={safePage === pageCount}
                            >
                                Next
                            </button>
                        </div>
                    </div>
                </>
            )}
        </section>
    );
}
