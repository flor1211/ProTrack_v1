import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import ProcurementStaffLayout from "../../../layouts/ProcurementStaffLayout";
import PageHeader from "../../../components/procurement/ProcurementPageHeader";
import CreateAPPModal from "../../../components/procurement/modals/CreateAPPModal";

import { getAPPs } from "../../../services/planningService";

const APPList = () => {
    const navigate = useNavigate();

    const [apps, setApps] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);

    useEffect(() => {
        loadAPPs();
    }, []);

    const loadAPPs = async () => {
        try {
            setLoading(true);

            const response = await getAPPs();

            setApps(response.data.data || []);
        } catch (error) {
            console.error(error);
            alert("Unable to load APPs.");
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat("en-PH", {
            style: "currency",
            currency: "PHP",
        }).format(Number(amount || 0));
    };

    const formatDate = (date) => {
        if (!date) return "-";

        return new Date(date).toLocaleDateString("en-PH", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case "DRAFT":
                return "bg-secondary";

            case "SUBMITTED":
                return "bg-warning text-dark";

            case "APPROVED":
                return "bg-success";

            case "REJECTED":
                return "bg-danger";

            default:
                return "bg-secondary";
        }
    };

    // Optional: Prevent creating another APP while one is still active
    const hasOpenAPP = apps.some((app) =>
        ["DRAFT", "SUBMITTED"].includes(app.status)
    );

    return (
        <ProcurementStaffLayout>
            <PageHeader
                title="Annual Procurement Plan (APP)"
                subtitle="Manage Annual Procurement Plans"
            />

            <div className="d-flex justify-content-end mb-3">
                <button
                    className="btn btn-danger"
                    onClick={() => setShowCreateModal(true)}
                    disabled={hasOpenAPP}
                >
                    <i className="bi bi-plus-circle me-2"></i>
                    Create APP
                </button>
            </div>

            <div className="card shadow-sm border-0">
                <div className="card-body">

                    <div className="table-responsive">
                        <table className="table table-hover align-middle">
                            <thead className="table-light">
                                <tr>
                                    <th width="60">#</th>
                                    <th>Fiscal Year</th>
                                    <th>Status</th>
                                    <th>Total Budget</th>
                                    <th>Created</th>
                                    <th width="120">Action</th>
                                </tr>
                            </thead>

                            <tbody>

                                {loading ? (
                                    <tr>
                                        <td
                                            colSpan="6"
                                            className="text-center py-5"
                                        >
                                            <div
                                                className="spinner-border text-danger"
                                                role="status"
                                            >
                                                <span className="visually-hidden">
                                                    Loading...
                                                </span>
                                            </div>
                                        </td>
                                    </tr>
                                ) : apps.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan="6"
                                            className="text-center text-muted py-5"
                                        >
                                            No Annual Procurement Plans found.
                                        </td>
                                    </tr>
                                ) : (
                                    apps.map((app, index) => (
                                        <tr key={app.id}>
                                            <td>{index + 1}</td>

                                            <td>
                                                FY {app.fiscal_year}
                                            </td>

                                            <td>
                                                <span
                                                    className={`badge ${getStatusBadge(
                                                        app.status
                                                    )}`}
                                                >
                                                    {app.status}
                                                </span>
                                            </td>

                                            <td>
                                                {formatCurrency(
                                                    app.total_budget
                                                )}
                                            </td>

                                            <td>
                                                {formatDate(app.created_at)}
                                            </td>

                                            <td>
                                                <button
                                                    className="btn btn-sm btn-outline-primary"
                                                    onClick={() =>
                                                        navigate(
                                                            `/staff/apps/${app.id}`
                                                        )
                                                    }
                                                >
                                                    <i className="bi bi-eye me-1"></i>
                                                    View
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}

                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <CreateAPPModal
                show={showCreateModal}
                onHide={() => setShowCreateModal(false)}
                onSuccess={(appId) => {
                    setShowCreateModal(false);
                    loadAPPs();
                    navigate(
                        `/staff/apps/${appId}`
                    );
                }}
            />
        </ProcurementStaffLayout>
    );
};

export default APPList;