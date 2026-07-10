import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import ProcurementHeadLayout from "../../../layouts/ProcurementHeadLayout";
import PageHeader from '../../../components/procurement/ProcurementPageHeader';

import RejectAPPModal from "../../../components/procurement/modals/RejectAPPModal";

import {
    getAPPDetails,
    approveAPP,
} from "../../../services/planningService";

const APPApprovalDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [app, setApp] = useState(null);
    const [loading, setLoading] = useState(true);
    const [approving, setApproving] = useState(false);

    const [showRejectModal, setShowRejectModal] = useState(false);

    useEffect(() => {
        fetchAPP();
    }, [id]);

    const fetchAPP = async () => {
        try {
            setLoading(true);

            const response = await getAPPDetails(id);

            setApp(response.data.data);
        } catch (error) {
            console.error("Failed to load APP.", error);
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async () => {
        const confirmed = window.confirm(
            "Are you sure you want to approve this APP?"
        );

        if (!confirmed) return;

        try {
            setApproving(true);

            await approveAPP(id);

            alert("APP approved successfully.");

            navigate("/head/apps");
        } catch (error) {
            console.error(error);
            alert("Unable to approve APP.");
        } finally {
            setApproving(false);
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

        return new Date(date).toLocaleString("en-PH", {
            year: "numeric",
            month: "long",
            day: "numeric",
            hour: "numeric",
            minute: "2-digit",
        });
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case "DRAFT":
                return (
                    <span className="badge bg-secondary">
                        Draft
                    </span>
                );

            case "SUBMITTED":
                return (
                    <span className="badge bg-warning text-dark">
                        Submitted
                    </span>
                );

            case "APPROVED":
                return (
                    <span className="badge bg-success">
                        Approved
                    </span>
                );

            case "REJECTED":
                return (
                    <span className="badge bg-danger">
                        Rejected
                    </span>
                );

            default:
                return (
                    <span className="badge bg-secondary">
                        {status}
                    </span>
                );
        }
    };

    if (loading) {
        return (
            <ProcurementHeadLayout>
                <div className="text-center py-5">
                    <div className="spinner-border text-danger" />
                </div>
            </ProcurementHeadLayout>
        );
    }

    if (!app) {
        return (
            <ProcurementHeadLayout>
                <div className="alert alert-danger">
                    APP not found.
                </div>
            </ProcurementHeadLayout>
        );
    }

    return (
        <ProcurementHeadLayout>

            <PageHeader
                title="APP Approval Details"
                subtitle="Review the submitted Annual Procurement Plan."
            />

            <div className="mb-3">

                <button
                    className="btn btn-outline-secondary"
                    onClick={() =>
                        navigate("/head/apps")
                    }
                >
                    <i className="bi bi-arrow-left me-2"></i>

                    Back

                </button>

            </div>

            <div className="card shadow-sm mb-4">
                <div className="card-header">
                    <h5 className="mb-0">APP Information</h5>
                </div>

                <div className="card-body">
                    <div className="row">

                        <div className="col-md-6 mb-3">
                            <label className="form-label fw-semibold">
                                Fiscal Year
                            </label>
                            <div>{app.fiscal_year}</div>
                        </div>

                        <div className="col-md-6 mb-3">
                            <label className="form-label fw-semibold">
                                Status
                            </label>
                            <div>
                                {getStatusBadge(app.status)}
                            </div>
                        </div>

                        <div className="col-md-6 mb-3">
                            <label className="form-label fw-semibold">
                                Generated By
                            </label>
                            <div>{app.generated_by_name}</div>
                        </div>

                        <div className="col-md-6 mb-3">
                            <label className="form-label fw-semibold">
                                Submitted At
                            </label>
                            <div>
                                {formatDate(app.submitted_at)}
                            </div>
                        </div>

                        <div className="col-md-6">
                            <label className="form-label fw-semibold">
                                Total Budget
                            </label>

                            <div className="fw-bold text-success fs-5">
                                {formatCurrency(app.total_budget)}
                            </div>
                        </div>

                        <div className="col-md-6">
                            <label className="form-label fw-semibold">
                                Total PPMPs
                            </label>

                            <div className="fw-bold fs-5">
                                {app.total_ppmps}
                            </div>
                        </div>

                    </div>
                </div>
            </div>

            {/* Timeline */}
            <div className="card shadow-sm mb-4">
                <div className="card-header">
                    <h5 className="mb-0">
                        Activity Timeline
                    </h5>
                </div>

                <div className="card-body">

                    <div className="row border-bottom pb-3 mb-3">
                        <div className="col-md-3 fw-semibold">
                            Created
                        </div>

                        <div className="col-md-5">
                            {app.generated_by_name}
                        </div>

                        <div className="col-md-4 text-muted">
                            {formatDate(app.created_at)}
                        </div>
                    </div>

                    <div className="row border-bottom pb-3 mb-3">
                        <div className="col-md-3 fw-semibold">
                            Submitted
                        </div>

                        <div className="col-md-5">
                            {app.generated_by_name}
                        </div>

                        <div className="col-md-4 text-muted">
                            {formatDate(app.submitted_at)}
                        </div>
                    </div>

                    <div className="row border-bottom pb-3 mb-3">
                        <div className="col-md-3 fw-semibold">
                            Approved
                        </div>

                        <div className="col-md-5">
                            {app.approved_by_name || "-"}
                        </div>

                        <div className="col-md-4 text-muted">
                            {formatDate(app.approved_at)}
                        </div>
                    </div>

                    <div className="row">
                        <div className="col-md-3 fw-semibold">
                            Rejected
                        </div>

                        <div className="col-md-5">
                            {app.rejected_by_name || "-"}
                        </div>

                        <div className="col-md-4 text-muted">
                            {formatDate(app.rejected_at)}
                        </div>
                    </div>

                </div>
            </div>
            {/* Attached PPMPs */}
            <div className="card shadow-sm mb-4">
                <div className="card-header d-flex justify-content-between align-items-center">
                    <h5 className="mb-0">Attached PPMPs</h5>

                    <span className="badge bg-primary">
                        {app.ppmps?.length || 0} PPMP(s)
                    </span>
                </div>

                <div className="card-body">

                    {app.ppmps?.length === 0 ? (
                        <div className="text-center py-4 text-muted">
                            No PPMPs attached.
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <table className="table table-hover align-middle">
                                <thead className="table-light">
                                    <tr>
                                        <th>Department</th>
                                        <th>Total Budget</th>
                                        <th>Status</th>
                                        <th>Approved By</th>
                                        <th>Approved At</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {app.ppmps.map((ppmp) => (
                                        <tr key={ppmp.id}>

                                            <td className="fw-semibold">
                                                {ppmp.department}
                                            </td>

                                            <td>
                                                {formatCurrency(ppmp.total_budget)}
                                            </td>

                                            <td>
                                                <span className="badge bg-success">
                                                    {ppmp.status}
                                                </span>
                                            </td>

                                            <td>
                                                {ppmp.approved_by_name}
                                            </td>

                                            <td>
                                                {formatDate(ppmp.approved_at)}
                                            </td>

                                        </tr>
                                    ))}

                                </tbody>
                            </table>
                        </div>
                    )}

                </div>
            </div>

            {/* Summary */}
            <div className="row mb-4">

                <div className="col-md-6">
                    <div className="card border-primary shadow-sm h-100">
                        <div className="card-body text-center">

                            <h6 className="text-muted mb-3">
                                Attached PPMPs
                            </h6>

                            <h2 className="fw-bold text-primary">
                                {app.total_ppmps}
                            </h2>

                        </div>
                    </div>
                </div>

                <div className="col-md-6">
                    <div className="card border-success shadow-sm h-100">
                        <div className="card-body text-center">

                            <h6 className="text-muted mb-3">
                                Total Budget
                            </h6>

                            <h3 className="fw-bold text-success">
                                {formatCurrency(app.total_budget)}
                            </h3>

                        </div>
                    </div>
                </div>

            </div>

            {/* Action Buttons */}
            {app.status === "SUBMITTED" && (
                <div className="card shadow-sm">
                    <div className="card-body">

                        <div className="d-flex justify-content-end gap-2">

                            <button
                                type="button"
                                className="btn btn-outline-danger"
                                onClick={() => setShowRejectModal(true)}
                            >
                                Reject APP
                            </button>

                            <button
                                type="button"
                                className="btn btn-success"
                                onClick={handleApprove}
                                disabled={approving}
                            >
                                {approving ? (
                                    <>
                                        <span
                                            className="spinner-border spinner-border-sm me-2"
                                            role="status"
                                        />
                                        Approving...
                                    </>
                                ) : (
                                    "Approve APP"
                                )}
                            </button>

                        </div>

                    </div>
                </div>
            )}

            <RejectAPPModal
                show={showRejectModal}
                handleClose={() => setShowRejectModal(false)}
                appId={app.id}
                onSuccess={() => {
                    setShowRejectModal(false);
                    navigate("/head/apps");
                }}
            />

        </ProcurementHeadLayout>
    );
};

export default APPApprovalDetails;