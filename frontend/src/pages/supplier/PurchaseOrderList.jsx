import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import SupplierLayout from "../../layouts/SupplierLayout";
import PageHeader from "../../components/supplier/SupplierPageHeader";

import { getMyPurchaseOrders } from "../../services/purchaseOrderService";

const statusStyles = {

    DRAFT: {
        bg: "#F1F3F5",
        color: "#495057"
    },

    ISSUED: {
        bg: "#E7F1FF",
        color: "#0D6EFD"
    },

    ACCEPTED: {
        bg: "#D1FADF",
        color: "#027A48"
    },

    DELIVERED: {
        bg: "#FFF3CD",
        color: "#856404"
    },

    RECEIVED: {
        bg: "#CCE5FF",
        color: "#004085"
    },

    COMPLETED: {
        bg: "#E8F5E9",
        color: "#2E7D32"
    },

    CANCELLED: {
        bg: "#F8D7DA",
        color: "#842029"
    }

};

const tabLabels = [
    "All Orders",
    "Issued",
    "Accepted",
    "Delivered",
    "Completed"
];

const PurchaseOrderList = () => {

    const navigate = useNavigate();
    const [purchaseOrders, setPurchaseOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    const [activeTab, setActiveTab] = useState("All Orders");
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        fetchPurchaseOrders();
    }, []);

    const fetchPurchaseOrders = async () => {
        try {
            setLoading(true);
            const response = await getMyPurchaseOrders();
            setPurchaseOrders(response.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };



    const filteredOrders = useMemo(() => {
        const normalizedSearch = searchTerm.trim().toLowerCase();

        return purchaseOrders.filter((po) => {
            const matchesTab =
                activeTab === "All Orders" ||
                po.status === activeTab.toUpperCase();

            const matchesSearch =
                normalizedSearch.length === 0 ||
                [
                    po.po_number,
                    po.rfq_number,
                    po.status
                ]
                    .join(" ")
                    .toLowerCase()
                    .includes(normalizedSearch);

            return matchesTab && matchesSearch;
        });
    }, [purchaseOrders, activeTab, searchTerm]);

    const visibleOrders = filteredOrders;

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
    }, [purchaseOrders]);


    if (loading) {
        return (
            <SupplierLayout>
                <div className="text-center py-5">
                    <div className="spinner-border text-primary"></div>
                </div>
            </SupplierLayout>
        );
    }

    if (!loading && purchaseOrders.length === 0) {
        return (
            <SupplierLayout>

                <PageHeader
                    title="Purchase Orders"
                    subtitle="Manage and track your active procurement contracts."
                />

                <div className="card shadow-sm">

                    <div className="card-body text-center py-5">

                        <i className="bi bi-inbox fs-1 text-muted"></i>

                        <h5 className="mt-3">
                            No Purchase Orders
                        </h5>

                        <p className="text-muted mb-0">
                            You don't have any issued purchase orders yet.
                        </p>

                    </div>

                </div>

            </SupplierLayout>
        );
    }

    return (
        <SupplierLayout>
            <PageHeader
                title="Purchase Orders"
                subtitle="Manage and track your active procurement contracts."
            />

            <div className="border rounded">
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
                                        <div className="fw-bold">{po.po_number}</div>
                                    </td>
                                    <td>
                                        <div className="fw-semibold">{po.rfq_number}</div>
                                    </td>
                                    <td style={{ paddingRight: "1.2rem" }}>{po.issued_at
                                        ? new Date(po.issued_at).toLocaleDateString("en-PH")
                                        : "-"}</td>
                                    <td className="fw-bold" style={{ paddingRight: "1.2rem" }}>₱{Number(po.amount).toLocaleString("en-PH", {
                                        minimumFractionDigits: 2,
                                        maximumFractionDigits: 2,
                                    })}</td>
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
                                            onClick={() => navigate(`/supplier/po/${po.id}`)}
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


        </SupplierLayout >
    )


};

export default PurchaseOrderList;
