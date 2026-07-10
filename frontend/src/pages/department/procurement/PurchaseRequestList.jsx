import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import DepartmentLayout from "../../../layouts/DepartmentLayout";
import PageHeader from "../../../components/department/PageHeader";

// import CreatePurchaseRequestModal from "../../../components/department/modals/CreatePurchaseRequestModal";

import { getPurchaseRequests } from "../../../services/procurementService";

const PurchaseRequestList = () => {

    const navigate = useNavigate();

    const [purchaseRequests, setPurchaseRequests] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchPurchaseRequests = async () => {
        try {
            setLoading(true);

            const response = await getPurchaseRequests();
            setPurchaseRequests(response.data.data);
        } catch (error) {
            console.error("Failed to load Purchase Requests.", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPurchaseRequests();
    }, []);

    const getStatusBadge = (status) => {
        switch (status) {
            case "DRAFT":
                return <span className="badge bg-secondary">Draft</span>;

            case "SUBMITTED":
                return (
                    <span className="badge bg-warning text-dark">
                        Submitted
                    </span>
                );

            case "APPROVED":
                return <span className="badge bg-success">Approved</span>;

            case "REJECTED":
                return <span className="badge bg-danger">Rejected</span>;

            default:
                return (
                    <span className="badge bg-light text-dark">
                        {status}
                    </span>
                );
        }
    };

    return (
        <DepartmentLayout>
            <PageHeader
                title="Purchase Requests"
                subtitle="Manage department purchase requests."
            />

            <div className="card shadow-sm border-0">

                <div className="card-header bg-white d-flex justify-content-between align-items-center">

                    <h5 className="mb-0">
                        Purchase Request List
                    </h5>

                    <button
                        className="btn btn-danger"
                        onClick={() => navigate("create")}
                    >
                        <i className="bi bi-plus-lg me-2"></i>
                        Create Purchase Request
                    </button>

                </div>

                <div className="card-body">

                    {loading ? (

                        <div className="text-center py-5">

                            <div
                                className="spinner-border text-danger"
                                role="status"
                            />

                        </div>

                    ) : purchaseRequests.length === 0 ? (

                        <div className="text-center text-muted py-5">

                            <i className="bi bi-inbox fs-1 d-block mb-3"></i>

                            No Purchase Requests found.

                        </div>

                    ) : (

                        <div className="table-responsive">

                            <table className="table table-hover align-middle">

                                <thead className="table-light">

                                    <tr>
                                        <th>PR Number</th>
                                        <th>Purpose</th>
                                        <th>Total Amount</th>
                                        <th>Status</th>
                                        <th>Created</th>
                                        <th width="120">Action</th>
                                    </tr>

                                </thead>

                                <tbody>

                                    {purchaseRequests.map((pr) => (

                                        <tr key={pr.id}>

                                            <td>
                                                <strong>
                                                    {pr.pr_number}
                                                </strong>
                                            </td>

                                            <td>{pr.purpose}</td>

                                            <td>

                                                ₱
                                                {Number(
                                                    pr.total_amount || 0
                                                ).toLocaleString()}

                                            </td>

                                            <td>
                                                {getStatusBadge(pr.status)}
                                            </td>

                                            <td>
                                                {new Date(
                                                    pr.created_at
                                                ).toLocaleDateString()}
                                            </td>

                                            <td>

                                                <Link
                                                    to={`/department/pr/${pr.id}`}
                                                    className="btn btn-sm btn-outline-danger"
                                                >
                                                    View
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

        </DepartmentLayout>
    );
};

export default PurchaseRequestList;