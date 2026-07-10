import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import ProcurementStaffLayout from "../../../layouts/ProcurementStaffLayout";
import ProcurementPageHeader from "../../../components/procurement/ProcurementPageHeader";

import { getAllPurchaseRequests } from "../../../services/procurementService";

const PurchaseRequestList = () => {
    const [purchaseRequests, setPurchaseRequests] = useState([]);
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchPurchaseRequests();
    }, []);

    const fetchPurchaseRequests = async () => {
        try {
            setLoading(true);

            const response = await getAllPurchaseRequests();
            setPurchaseRequests(response.data.data);

        } catch (error) {
            console.error("Error fetching Purchase Requests:", error);
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat("en-PH", {
            style: "currency",
            currency: "PHP",
        }).format(amount);
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString("en-PH", {
            year: "numeric",
            month: "long",
            day: "numeric",
        });
    };

    const filteredPurchaseRequests =
        statusFilter === "ALL"
            ? purchaseRequests
            : purchaseRequests.filter(
                (pr) => pr.status === statusFilter
            );

    const getStatusBadge = (status) => {
        switch (status) {
            case "SUBMITTED":
                return "warning";

            case "UNDER_REVIEW":
                return "info";

            case "APPROVED":
                return "success";

            case "REJECTED":
                return "danger";

            default:
                return "dark";
        }
    };

    return (
        <ProcurementStaffLayout>
            <ProcurementPageHeader
                title="Purchase Request Review"
                subtitle="Review submitted Purchase Requests from departments."
            />

            <div className="card shadow-sm border-0">
                <div className="card-body">

                    <div className="d-flex justify-content-between align-items-center mb-3">

                        <div>
                            <label className="form-label fw-semibold mb-1">
                                Filter by Status
                            </label>

                            <select
                                className="form-select"
                                style={{ width: "220px" }}
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                            >
                                <option value="ALL">All Status</option>
                                <option value="SUBMITTED">Submitted</option>
                                <option value="UNDER_REVIEW">Under Review</option>
                                <option value="APPROVED">Approved</option>
                                <option value="REJECTED">Rejected</option>
                                <option value="BAC_RECOMMENDED">BAC Recommended</option>
                            </select>
                        </div>

                        <div className="text-muted">
                            Showing <strong>{filteredPurchaseRequests.length}</strong> Purchase Request
                            {filteredPurchaseRequests.length !== 1 && "s"}
                        </div>

                    </div>
                    {loading ? (
                        <div className="text-center py-5">
                            <div
                                className="spinner-border text-primary"
                                role="status"
                            >
                                <span className="visually-hidden">
                                    Loading...
                                </span>
                            </div>
                        </div>
                    ) : filteredPurchaseRequests.length === 0 ? (
                        <div className="text-center py-5 text-muted">
                            No submitted Purchase Requests found.
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <table className="table table-hover align-middle">
                                <thead className="table-light">
                                    <tr>
                                        <th>PR Number</th>
                                        <th>Department</th>
                                        <th>Purpose</th>
                                        <th className="text-end">
                                            Total Amount
                                        </th>
                                        <th>Submitted Date</th>
                                        <th>Status</th>
                                        <th width="120">Action</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredPurchaseRequests.map((pr) => (
                                        <tr key={pr.id}>
                                            <td>
                                                <strong>{pr.pr_number}</strong>
                                            </td>

                                            <td>{pr.department_name}</td>

                                            <td>{pr.purpose}</td>

                                            <td className="text-end">
                                                {formatCurrency(
                                                    pr.total_amount
                                                )}
                                            </td>

                                            <td>
                                                {pr.submitted_at
                                                    ? formatDate(
                                                        pr.submitted_at
                                                    )
                                                    : "-"}
                                            </td>

                                            <td>
                                                <span
                                                    className={`badge bg-${getStatusBadge(pr.status)}`}
                                                >
                                                    {pr.status.replace("_", " ")}
                                                </span>
                                            </td>

                                            <td>
                                                <Link
                                                    to={`/staff/pr/${pr.id}`}
                                                    className="btn btn-primary btn-sm"
                                                >
                                                    Review
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </ProcurementStaffLayout>
    );
};

export default PurchaseRequestList;