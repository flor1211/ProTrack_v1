import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import ProcurementHeadLayout from "../../layouts/ProcurementHeadLayout";
import ProcurementPageHeader from "../../components/procurement/ProcurementPageHeader";

import { getPurchaseOrders } from "../../services/purchaseOrderService";

const PurchaseOrderList = () => {

    const [purchaseOrders, setPurchaseOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchPurchaseOrders();
    }, []);

    const fetchPurchaseOrders = async () => {
        try {
            const response = await getPurchaseOrders();
            setPurchaseOrders(response.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <ProcurementHeadLayout>
                <div className="text-center py-5">
                    <div className="spinner-border text-danger"></div>
                </div>
            </ProcurementHeadLayout>
        );
    }

    const totalPOs = purchaseOrders.length;

    const draftPOs = purchaseOrders.filter(
        po => po.status === "DRAFT"
    ).length;

    const issuedPOs = purchaseOrders.filter(
        po => po.status === "ISSUED"
    ).length;

    const totalAmount = purchaseOrders.reduce(
        (sum, po) => sum + Number(po.amount),
        0
    );

    const getStatusBadge = (status) => {
        switch (status) {
            case "DRAFT":
                return "secondary";
            case "ISSUED":
                return "primary";
            case "ACCEPTED":
                return "info";
            case "DELIVERED":
                return "warning";
            case "RECEIVED":
                return "success";
            case "COMPLETED":
                return "dark";
            case "CANCELLED":
                return "danger";
            default:
                return "secondary";
        }
    };

    return (
        <ProcurementHeadLayout>

            <ProcurementPageHeader
                title="Purchase Orders"
                subtitle="Manage and issue generated purchase orders."
            />

            <div className="row g-3 mb-4">

                <div className="col-md-3">

                    <div className="card border-0 shadow-sm">

                        <div className="card-body">

                            <h6 className="text-muted">
                                Total Purchase Orders
                            </h6>

                            <h2 className="fw-bold text-primary">
                                {totalPOs}
                            </h2>

                        </div>

                    </div>

                </div>

                <div className="col-md-3">

                    <div className="card border-0 shadow-sm">

                        <div className="card-body">

                            <h6 className="text-muted">
                                Draft
                            </h6>

                            <h2 className="fw-bold text-secondary">
                                {draftPOs}
                            </h2>

                        </div>

                    </div>

                </div>

                <div className="col-md-3">

                    <div className="card border-0 shadow-sm">

                        <div className="card-body">

                            <h6 className="text-muted">
                                Issued
                            </h6>

                            <h2 className="fw-bold text-success">
                                {issuedPOs}
                            </h2>

                        </div>

                    </div>

                </div>

                <div className="col-md-3">

                    <div className="card border-0 shadow-sm">

                        <div className="card-body">

                            <h6 className="text-muted">
                                Total Amount
                            </h6>

                            <h4 className="fw-bold text-danger">

                                ₱{totalAmount.toLocaleString(
                                    "en-PH",
                                    {
                                        minimumFractionDigits: 2,
                                        maximumFractionDigits: 2
                                    }
                                )}

                            </h4>

                        </div>

                    </div>

                </div>

            </div>

            <div className="card border-0 shadow-sm">

                <div className="card-header bg-white">

                    <h5 className="mb-0">
                        Purchase Orders
                    </h5>

                </div>

                <div className="card-body p-0">

                    <div className="table-responsive">

                        <table className="table table-hover align-middle mb-0">

                            <thead className="table-light">

                                <tr>

                                    <th>PO Number</th>

                                    <th>RFQ</th>

                                    <th>Department</th>

                                    <th>Supplier</th>

                                    <th className="text-end">
                                        Amount
                                    </th>

                                    <th>Status</th>

                                    <th width="120">
                                        Action
                                    </th>

                                </tr>

                            </thead>

                            <tbody>

                                {purchaseOrders.length === 0 ? (

                                    <tr>

                                        <td
                                            colSpan="7"
                                            className="text-center py-5 text-muted"
                                        >
                                            No purchase orders found.
                                        </td>

                                    </tr>

                                ) : (

                                    purchaseOrders.map((po) => (

                                        <tr key={po.id}>

                                            <td className="fw-semibold">
                                                {po.po_number}
                                            </td>

                                            <td>
                                                {po.rfq_number}
                                            </td>

                                            <td>
                                                {po.department}
                                            </td>

                                            <td>
                                                {po.supplier}
                                            </td>

                                            <td className="text-end fw-semibold">
                                                ₱{Number(po.amount).toLocaleString(
                                                    "en-PH",
                                                    {
                                                        minimumFractionDigits: 2,
                                                        maximumFractionDigits: 2,
                                                    }
                                                )}
                                            </td>

                                            <td>

                                                <span
                                                    className={`badge bg-${getStatusBadge(po.status)}`}
                                                >
                                                    {po.status.replaceAll("_", " ")}
                                                </span>

                                            </td>

                                            <td>

                                                <Link
                                                    to={`/head/po/${po.id}`}
                                                    className="btn btn-outline-primary btn-sm"
                                                >
                                                    <i className="bi bi-eye"></i>
                                                </Link>

                                            </td>

                                        </tr>

                                    ))

                                )}

                            </tbody>

                        </table>

                    </div>

                </div>

            </div>

        </ProcurementHeadLayout>
    );

};

export default PurchaseOrderList;