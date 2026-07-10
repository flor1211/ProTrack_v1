import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import BACLayout from "../../layouts/BACLayout";
import BACPageHeader from "../../components/bac/BACPageHeader";

import { getAllPurchaseRequests } from "../../services/procurementService";

const BACReviewList = () => {

    const [purchaseRequests, setPurchaseRequests] = useState([]);
    const [statusFilter, setStatusFilter] = useState("BAC_REVIEW");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchPurchaseRequests();
    }, []);

    const fetchPurchaseRequests = async () => {
        try {
            setLoading(true);

            const response = await getAllPurchaseRequests();

            const approvedPR = response.data.data.filter(
                (pr) => (pr.status === "BAC_REVIEW" ||
                    pr.status === 'BAC_RECOMMENDED' ||
                    pr.status === 'BAC_RETURNED' ||
                    pr.status === 'BAC_REJECTED')
            )

            console.log(approvedPR);

            setPurchaseRequests(approvedPR);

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
            case "BAC_REVIEW":
                return (
                    <span className="badge bg-warning text-dark">
                        Waiting for Review
                    </span>
                );

            case "BAC_RECOMMENDED":
                return (
                    <span className="badge bg-success">
                        Recommended
                    </span>
                );

            case "BAC_REJECTED":
                return (
                    <span className="badge bg-danger">
                        Rejected
                    </span>
                );

            case "BAC_RETURNED":
                return (
                    <span className="badge bg-info text-dark">
                        Returned
                    </span>
                );

            default:
                return (
                    <span className="badge bg-secondary">
                        {status.replaceAll("_", " ")}
                    </span>
                );
        }
    };

    return (

        <BACLayout>
            <BACPageHeader
                title="AI Compliance Assessment"
                subtitle="Assess approved Purchase Requests before BAC recommendation."
            />

            <div className="card shadow-sm border-0">
                <div className="card-body">

                    <div className="table-responsive">

                        <table className="table table-hover align-middle">

                            <thead className="table-light">

                                <tr>
                                    <th>PR Number</th>
                                    <th>Department</th>
                                    <th>Purpose</th>
                                    <th>Total Amount</th>
                                    <th>Approved Date</th>
                                    <th>Status</th>
                                    <th width="120">Action</th>
                                </tr>

                            </thead>

                            <tbody>

                                {loading ? (

                                    <tr>
                                        <td colSpan="6" className="text-center py-4">
                                            Loading...
                                        </td>
                                    </tr>

                                ) : purchaseRequests.length === 0 ? (

                                    <tr>
                                        <td colSpan="6" className="text-center py-4">
                                            No approved Purchase Requests found.
                                        </td>
                                    </tr>

                                ) : (

                                    purchaseRequests.map((pr) => (

                                        <tr key={pr.id}>

                                            <td>{pr.pr_number}</td>

                                            <td>{pr.department_name}</td>

                                            <td>{pr.purpose}</td>

                                            <td>
                                                ₱
                                                {Number(pr.total_amount).toLocaleString()}
                                            </td>

                                            <td>
                                                {pr.approved_at
                                                    ? new Date(pr.approved_at).toLocaleDateString()
                                                    : "-"}
                                            </td>
                                            <td>
                                                {getStatusBadge(pr.status)}
                                            </td>
                                            <td>

                                                <Link
                                                    to={`/bac/pr/${pr.id}/compliance`}
                                                    className="btn btn-outline-primary btn-sm"
                                                >
                                                    View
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

        </BACLayout>
    );
};

export default BACReviewList;