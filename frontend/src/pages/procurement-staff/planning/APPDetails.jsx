import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import ProcurementStaffLayout from "../../../layouts/ProcurementStaffLayout";
import PageHeader from "../../../components/procurement/ProcurementPageHeader";

import AttachPPMPModal from "../../../components/procurement/modals/AttachPPMPModal";

import {
    getAPPDetails,
    submitAPP,
} from "../../../services/planningService";

const APPDetails = () => {

    const { id } = useParams();

    const navigate = useNavigate();

    const [app, setApp] = useState(null);

    const [loading, setLoading] = useState(true);

    const [submitting, setSubmitting] = useState(false);

    const [showAttachModal, setShowAttachModal] = useState(false);

    useEffect(() => {
        loadAPP();
    }, [id]);

    const loadAPP = async () => {

        try {

            setLoading(true);

            const response = await getAPPDetails(id);

            setApp(response.data.data);

        } catch (error) {

            console.error(error);

            alert("Unable to load APP details.");

            navigate("/staff/apps");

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

        return new Date(date).toLocaleString("en-PH", {
            year: "numeric",
            month: "long",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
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

    const handleSubmitAPP = async () => {

        if (
            !window.confirm(
                "Submit this Annual Procurement Plan?"
            )
        ) return;

        try {

            setSubmitting(true);

            await submitAPP(id);

            alert("APP submitted successfully.");

            navigate("/staff/apps");

        } catch (error) {

            console.error(error);

            alert(
                error.response?.data?.message ||
                "Unable to submit APP."
            );

        } finally {

            setSubmitting(false);

        }

    };

    if (loading) {

        return (

            <ProcurementStaffLayout>

                <PageHeader
                    title="APP Details"
                    subtitle="Loading..."
                />

                <div className="text-center py-5">

                    <div
                        className="spinner-border text-danger"
                        role="status"
                    />

                </div>

            </ProcurementStaffLayout>

        );

    }

    return (

        <ProcurementStaffLayout>

            <PageHeader
                title="Annual Procurement Plan"
                subtitle={`Fiscal Year ${app.fiscal_year}`}
            />

            <div className="mb-3">

                <button
                    className="btn btn-outline-secondary"
                    onClick={() =>
                        navigate("/staff/apps")
                    }
                >
                    <i className="bi bi-arrow-left me-2"></i>

                    Back

                </button>

            </div>

            {/* APP INFORMATION CARD */}

            <div className="card shadow-sm border-0 mb-4">
                <div className="row">
                    <div className="col-6">
                        <div className="card-header bg-white">

                            <h5 className="mb-0">
                                APP Information
                            </h5>

                        </div>

                        <div className="card-body">

                            <div className="row">

                                <div className="col-md-6 mb-3">

                                    <label className="text-muted">
                                        Fiscal Year
                                    </label>

                                    <div className="fw-semibold">
                                        FY {app.fiscal_year}
                                    </div>

                                </div>

                                <div className="col-md-6 mb-3">

                                    <label className="text-muted">
                                        Status
                                    </label>

                                    <div>

                                        <span
                                            className={`badge ${getStatusBadge(
                                                app.status
                                            )}`}
                                        >
                                            {app.status}
                                        </span>

                                    </div>

                                </div>

                                <div className="col-md-6 mb-3">

                                    <label className="text-muted">
                                        Generated By
                                    </label>

                                    <div className="fw-semibold">
                                        {app.generated_by_name}
                                    </div>

                                </div>

                                <div className="col-md-6 mb-3">

                                    <label className="text-muted">
                                        Created Date
                                    </label>

                                    <div>
                                        {formatDate(app.created_at)}
                                    </div>

                                </div>

                                <div className="col-md-6 mb-3">

                                    <label className="text-muted">
                                        Approved By
                                    </label>

                                    <div>
                                        {app.approved_by_name || "-"}
                                    </div>

                                </div>

                                <div className="col-md-6 mb-3">

                                    <label className="text-muted">
                                        Approved Date
                                    </label>

                                    <div>
                                        {formatDate(app.approved_at)}
                                    </div>

                                </div>

                                <div className="col-md-6">

                                    <label className="text-muted">
                                        Total Budget
                                    </label>

                                    <div className="fw-bold text-success">
                                        {formatCurrency(
                                            app.total_budget
                                        )}
                                    </div>

                                </div>

                                <div className="col-md-6">

                                    <label className="text-muted">
                                        Attached PPMPs
                                    </label>

                                    <div className="fw-bold">
                                        {app.total_ppmps}
                                    </div>

                                </div>

                            </div>

                        </div>

                    </div>
                    <div className="col-6">
                        {/* SUMMARY */}

                        <div className="row">

                            <div className="col-12">

                                <div className="card shadow-sm border-0">

                                    <div className="card-header bg-white">

                                        <h5 className="mb-0">
                                            Summary
                                        </h5>

                                    </div>

                                    <div className="card-body">

                                        <div className="mb-4">

                                            <div className="text-muted small">
                                                Attached PPMPs
                                            </div>

                                            <h2 className="fw-bold text-danger">
                                                {app.total_ppmps}
                                            </h2>

                                        </div>

                                        <div>

                                            <div className="text-muted small">
                                                Total Budget
                                            </div>

                                            <h4 className="fw-bold text-success">
                                                {formatCurrency(
                                                    app.total_budget
                                                )}
                                            </h4>

                                        </div>

                                    </div>

                                </div>

                            </div>

                            <div className="col-12">

                                <div className="card shadow-sm border-0">

                                    <div className="card-header bg-white">

                                        <h5 className="mb-0">
                                            Actions
                                        </h5>

                                    </div>

                                    <div className="card-body">

                                        <p className="text-muted">

                                            Attach all approved PPMPs to this
                                            Annual Procurement Plan before
                                            submitting it to the Procurement Head.

                                        </p>

                                        <div className="d-flex gap-2">

                                            {app.status === "DRAFT" && (

                                                <button
                                                    className="btn btn-outline-danger"
                                                    onClick={() =>
                                                        setShowAttachModal(true)
                                                    }
                                                >
                                                    <i className="bi bi-link-45deg me-2"></i>

                                                    Attach Approved PPMPs

                                                </button>

                                            )}

                                            {app.status === "DRAFT" && (

                                                <button
                                                    className="btn btn-danger"
                                                    disabled={
                                                        submitting ||
                                                        app.total_ppmps === 0
                                                    }
                                                    onClick={handleSubmitAPP}
                                                >
                                                    {submitting ? (

                                                        <>
                                                            <span className="spinner-border spinner-border-sm me-2"></span>
                                                            Submitting...
                                                        </>

                                                    ) : (

                                                        <>
                                                            <i className="bi bi-send-check me-2"></i>

                                                            Submit APP
                                                        </>

                                                    )}
                                                </button>

                                            )}

                                        </div>

                                    </div>

                                </div>

                            </div>

                        </div>
                    </div>
                </div>


            </div>
            {/* ATTACHED PPMPs */}

            <div className="card shadow-sm border-0 mb-4">

                <div className="card-header bg-white d-flex justify-content-between align-items-center">

                    <h5 className="mb-0">
                        Attached PPMPs
                    </h5>

                    {app.status === "DRAFT" && (
                        <button
                            className="btn btn-danger btn-sm"
                            onClick={() => setShowAttachModal(true)}
                        >
                            <i className="bi bi-link-45deg me-2"></i>
                            Attach Approved PPMPs
                        </button>
                    )}

                </div>

                <div className="card-body">

                    <div className="table-responsive">

                        <table className="table table-hover align-middle">

                            <thead className="table-light">

                                <tr>

                                    <th width="60">#</th>

                                    <th>Department</th>

                                    <th>Total Budget</th>

                                    <th>Status</th>

                                    <th>Approved By</th>

                                    <th>Approved Date</th>

                                </tr>

                            </thead>

                            <tbody>

                                {app.ppmps.length === 0 ? (

                                    <tr>

                                        <td
                                            colSpan="6"
                                            className="text-center text-muted py-4"
                                        >
                                            No PPMPs attached.
                                        </td>

                                    </tr>

                                ) : (

                                    app.ppmps.map((ppmp, index) => (

                                        <tr key={ppmp.id}>

                                            <td>
                                                {index + 1}
                                            </td>

                                            <td>
                                                {ppmp.department}
                                            </td>

                                            <td>
                                                {formatCurrency(
                                                    ppmp.total_budget
                                                )}
                                            </td>

                                            <td>

                                                <span className="badge bg-success">
                                                    {ppmp.status}
                                                </span>

                                            </td>

                                            <td>
                                                {ppmp.approved_by_name || "-"}
                                            </td>

                                            <td>
                                                {formatDate(
                                                    ppmp.approved_at
                                                )}
                                            </td>

                                        </tr>

                                    ))

                                )}

                            </tbody>

                        </table>

                    </div>

                </div>

            </div>


            <AttachPPMPModal
                show={showAttachModal}
                onHide={() => setShowAttachModal(false)}
                appId={id}
                onSuccess={() => {
                    setShowAttachModal(false);
                    loadAPP();
                }}
            />

        </ProcurementStaffLayout>

    );
};

export default APPDetails;