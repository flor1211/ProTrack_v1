import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import SupplierLayout from "../../layouts/SupplierLayout";
import PageHeader from "../../components/supplier/SupplierPageHeader";

const purchaseOrders = [
    {
        id: "PO-2026-001",
        rfq: "RFQ-2026-001",
        category: "Office Supplies",
        issuedDate: "June 26, 2026",
        amount: "₱250,000.00",
        status: "ISSUED",
    },
    {
        id: "PO-2026-002",
        rfq: "RFQ-2026-042",
        category: "IT Equipment",
        issuedDate: "June 24, 2026",
        amount: "₱480,000.00",
        status: "ACCEPTED",
    },
    {
        id: "PO-2026-003",
        rfq: "RFQ-2026-015",
        category: "Janitorial Supplies",
        issuedDate: "June 22, 2026",
        amount: "₱88,750.00",
        status: "IN TRANSIT",
    },
    {
        id: "PO-2026-004",
        rfq: "RFQ-2026-098",
        category: "Medical Equipment",
        issuedDate: "June 20, 2026",
        amount: "₱620,000.00",
        status: "IN PROGRESS",
    },
    {
        id: "PO-2026-005",
        rfq: "RFQ-2026-112",
        category: "Office Furniture",
        issuedDate: "June 18, 2026",
        amount: "₱1,250,000.00",
        status: "COMPLETED",
    },
    {
        id: "PO-2026-006",
        rfq: "RFQ-2026-117",
        category: "Medical Supplies",
        issuedDate: "June 17, 2026",
        amount: "₱315,500.00",
        status: "ISSUED",
    },
    {
        id: "PO-2026-007",
        rfq: "RFQ-2026-119",
        category: "IT Accessories",
        issuedDate: "June 16, 2026",
        amount: "₱95,400.00",
        status: "ACCEPTED",
    },
    {
        id: "PO-2026-008",
        rfq: "RFQ-2026-122",
        category: "Warehouse Tools",
        issuedDate: "June 15, 2026",
        amount: "₱145,200.00",
        status: "IN PROGRESS",
    },
    {
        id: "PO-2026-009",
        rfq: "RFQ-2026-130",
        category: "Safety Equipment",
        issuedDate: "June 14, 2026",
        amount: "₱410,000.00",
        status: "COMPLETED",
    },
    {
        id: "PO-2026-010",
        rfq: "RFQ-2026-138",
        category: "Cleaning Supplies",
        issuedDate: "June 13, 2026",
        amount: "₱72,300.00",
        status: "ISSUED",
    },
    {
        id: "PO-2026-011",
        rfq: "RFQ-2026-145",
        category: "Furniture",
        issuedDate: "June 12, 2026",
        amount: "₱865,000.00",
        status: "IN TRANSIT",
    },
    {
        id: "PO-2026-012",
        rfq: "RFQ-2026-151",
        category: "Laboratory Supplies",
        issuedDate: "June 11, 2026",
        amount: "₱230,750.00",
        status: "ACCEPTED",
    },
];

const IconOrders = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M7 3h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" stroke="#8B0000" strokeWidth="1.7" strokeLinejoin="round"/>
        <path d="M14 3v5h5" stroke="#8B0000" strokeWidth="1.7" strokeLinejoin="round"/>
        <path d="M9 13h6M9 17h6" stroke="#8B0000" strokeWidth="1.7" strokeLinecap="round"/>
    </svg>
);

const IconPeso = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke="#8B0000" strokeWidth="1.7"/>
        <path d="M9 8h4.5a2.5 2.5 0 0 1 0 5H9m0 0V7m0 4v6m-1.5-8H14M7.5 12H14" stroke="#8B0000" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
);

const IconClock = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke="#8B0000" strokeWidth="1.7"/>
        <path d="M12 7v5l3.5 2" stroke="#8B0000" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

const IconShieldCheck = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z" stroke="#8B0000" strokeWidth="1.7" strokeLinejoin="round"/>
        <path d="M9 12l2 2 4-4" stroke="#8B0000" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

const statusStyles = {
    ISSUED: { bg: "#E7F1FF", color: "#0D6EFD" },
    ACCEPTED: { bg: "#E6F4EA", color: "#1E7E34" },
    "IN TRANSIT": { bg: "#FFF3CD", color: "#8A6D00" },
    "IN PROGRESS": { bg: "#E7F1FF", color: "#0D6EFD" },
    COMPLETED: { bg: "#EAEAEA", color: "#555555" },
};

const tabLabels = ["All Orders", "Issued", "Accepted", "In Progress", "Completed"];

const PurchaseOrders = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState("All Orders");
    const [searchTerm, setSearchTerm] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 5;

    useEffect(() => {
        setCurrentPage(1);
    }, [activeTab, searchTerm]);

    const filteredOrders = useMemo(() => {
        const normalizedSearch = searchTerm.trim().toLowerCase();

        return purchaseOrders.filter((po) => {
            const matchesTab =
                activeTab === "All Orders" ||
                (activeTab === "In Progress" && po.status === "IN PROGRESS") ||
                po.status === activeTab.toUpperCase();

            const matchesSearch =
                normalizedSearch.length === 0 ||
                [po.id, po.rfq, po.category, po.status, po.issuedDate]
                    .join(" ")
                    .toLowerCase()
                    .includes(normalizedSearch);

            return matchesTab && matchesSearch;
        });
    }, [activeTab, searchTerm]);

    const pageCount = Math.max(1, Math.ceil(filteredOrders.length / pageSize));
    const safePage = Math.min(currentPage, pageCount);
    const visibleOrders = filteredOrders.slice((safePage - 1) * pageSize, safePage * pageSize);

    const tabCounts = useMemo(() => {
        return tabLabels.reduce((acc, tab) => {
            if (tab === "All Orders") {
                acc[tab] = purchaseOrders.length;
                return acc;
            }

            const normalizedTab = tab.toUpperCase();
            acc[tab] = purchaseOrders.filter((po) => po.status === normalizedTab).length;
            return acc;
        }, {});
    }, []);

    const handleViewDetails = (poId) => {
        navigate(`/supplier/purchase-orders/${poId}`);
    };

    return (
        <SupplierLayout>
            <PageHeader
                title="Purchase Orders"
                subtitle="Manage and track your active procurement contracts."
            />

            <div className="d-flex flex-column flex-md-row justify-content-between gap-2 mb-4">
                <div className="flex-grow-1">
                    <div className="input-group">
                        <input
                            type="text"
                            className="form-control pe-5"
                            placeholder="Search PO, RFQ, category, or status"
                            value={searchTerm}
                            onChange={(event) => setSearchTerm(event.target.value)}
                        />
                        <span
                            className="input-group-text bg-white border-start-0"
                            style={{ color: "#111", padding: "0.65rem 0.8rem" }}
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="16"
                                height="16"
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
                        </span>
                    </div>
                </div>
                <div className="d-flex gap-2">
                    <button className="btn btn-outline-secondary d-flex align-items-center gap-2">
                        <i className="bi bi-funnel"></i> Filters
                    </button>
                    <button
                        className="btn d-flex align-items-center gap-2"
                        style={{ backgroundColor: "#8B0000", color: "#fff" }}
                    >
                        <i className="bi bi-download"></i> Export List
                    </button>
                </div>
            </div>

            <ul className="nav mb-4" style={{ borderBottom: "1px solid #eee" }}>
                {tabLabels.map((tab) => (
                    <li className="nav-item" key={tab}>
                        <button
                            className="nav-link bg-transparent border-0 px-3 py-2"
                            style={{
                                color: activeTab === tab ? "#8B0000" : "#555",
                                fontWeight: activeTab === tab ? 600 : 400,
                                borderBottom:
                                    activeTab === tab ? "2px solid #8B0000" : "2px solid transparent",
                            }}
                            onClick={() => setActiveTab(tab)}
                        >
                            {tab} ({tabCounts[tab]})
                        </button>
                    </li>
                ))}
            </ul>

            <div className="row mb-4 g-3">
                <div className="col-md-3">
                    <div className="border rounded-3 p-3 h-100">
                        <div className="d-flex align-items-center gap-2 mb-2">
                            <IconOrders />
                            <span className="text-uppercase small fw-bold" style={{ color: "#8B0000", letterSpacing: "0.5px" }}>
                                Total Orders
                            </span>
                        </div>
                        <div className="d-flex align-items-baseline gap-2">
                            <span className="fw-bold" style={{ fontSize: "1.75rem", color: "#1F2329" }}>{filteredOrders.length}</span>
                            <span className="text-success small fw-semibold">↗ +12%</span>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="border rounded-3 p-3 h-100">
                        <div className="d-flex align-items-center gap-2 mb-2">
                            <IconPeso />
                            <span className="text-uppercase small fw-bold" style={{ color: "#8B0000", letterSpacing: "0.5px" }}>
                                Active Value
                            </span>
                        </div>
                        <div className="fw-bold" style={{ fontSize: "1.75rem", color: "#1F2329" }}>₱2.45M</div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="border rounded-3 p-3 h-100">
                        <div className="d-flex align-items-center gap-2 mb-2">
                            <IconClock />
                            <span className="text-uppercase small fw-bold" style={{ color: "#8B0000", letterSpacing: "0.5px" }}>
                                Avg. Lead Time
                            </span>
                        </div>
                        <div className="fw-bold" style={{ fontSize: "1.75rem", color: "#1F2329" }}>
                            12 <span style={{ fontSize: "1rem", fontWeight: 600, color: "#9CA3AF" }}>Days</span>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="border rounded-3 p-3 h-100">
                        <div className="d-flex align-items-center gap-2 mb-2">
                            <IconShieldCheck />
                            <span className="text-uppercase small fw-bold" style={{ color: "#8B0000", letterSpacing: "0.5px" }}>
                                Order Compliance
                            </span>
                        </div>
                        <div className="d-flex align-items-center gap-2">
                            <span className="fw-bold" style={{ fontSize: "1.75rem", color: "#1F2329" }}>98%</span>
                            <div className="flex-grow-1" style={{ height: "6px", backgroundColor: "#f1f1f1", borderRadius: "3px" }}>
                                <div
                                    style={{
                                        width: "98%",
                                        height: "100%",
                                        backgroundColor: "#8B0000",
                                        borderRadius: "3px",
                                    }}
                                ></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="border rounded">
                <div
                    className="d-flex align-items-center gap-2 px-3 py-3"
                    style={{ backgroundColor: "#ffffff", color: "#8B0000", borderRadius: "0.375rem 0.375rem 0 0" }}
                >
                    <span className="fw-bold">All Purchase Order</span>
                </div>

                <table className="table align-middle mb-0">
                    <thead>
                        <tr style={{ backgroundColor: "#8B0000" }}>
                            <th className="text-uppercase small fw-semibold py-3 ps-3 text-white" style={{ backgroundColor: "#8B0000" }}>PO Details</th>
                            <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000" }}>Reference &amp; Category</th>
                            <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000" }}>Issued Date</th>
                            <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000" }}>Total Amount</th>
                            <th className="text-uppercase small fw-semibold py-3 text-white" style={{ backgroundColor: "#8B0000" }}>Status</th>
                            <th className="text-uppercase small fw-semibold py-3 text-end pe-3 text-white" style={{ backgroundColor: "#8B0000" }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {visibleOrders.length > 0 ? (
                            visibleOrders.map((po) => (
                                <tr key={po.id}>
                                    <td className="ps-3">
                                        <div className="fw-bold">{po.id}</div>
                                        <div className="small text-muted">Purchase Order</div>
                                    </td>
                                    <td>
                                        <div className="fw-semibold">{po.rfq}</div>
                                        <div className="small text-muted">{po.category}</div>
                                    </td>
                                    <td style={{ paddingRight: "1.2rem" }}>{po.issuedDate}</td>
                                    <td className="fw-bold" style={{ paddingRight: "1.2rem" }}>{po.amount}</td>
                                    <td>
                                        <span
                                            className="badge rounded-pill px-3 py-2"
                                            style={{
                                                backgroundColor: statusStyles[po.status]?.bg,
                                                color: statusStyles[po.status]?.color,
                                                fontWeight: 600,
                                                fontSize: "0.75rem",
                                            }}
                                        >
                                            {po.status}
                                        </span>
                                    </td>
                                    <td className="text-end" style={{ paddingRight: "0.75rem" }}>
                                        <button
                                            className="btn btn-sm"
                                            onClick={() => handleViewDetails(po.id)}
                                            style={{
                                                backgroundColor: "#8B0000",
                                                color: "#fff",
                                                borderRadius: "6px",
                                                padding: "0.35rem 0.7rem",
                                                fontSize: "0.8rem",
                                                fontWeight: 600,
                                                whiteSpace: "nowrap",
                                            }}
                                        >
                                            VIEW DETAILS
                                        </button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="6" className="text-center py-4 text-muted">
                                    No purchase orders match your current filters.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <div className="d-flex justify-content-between align-items-center mt-3">
                <span className="small text-muted">
                    Showing {filteredOrders.length === 0 ? 0 : (safePage - 1) * pageSize + 1}-{Math.min(safePage * pageSize, filteredOrders.length)} of {filteredOrders.length} purchase orders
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
        </SupplierLayout>
    );
};

export default PurchaseOrders;