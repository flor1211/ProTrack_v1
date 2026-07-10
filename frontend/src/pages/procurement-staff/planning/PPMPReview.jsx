import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import ProcurementLayout from "../../../layouts/ProcurementStaffLayout";
import PageHeader from "../../../components/procurement/ProcurementPageHeader";

import ReviewPPMPModal from '../../../components/procurement/modals/ReviewPPMPModal';

import { getsubmittedPPMPDetails, } from "../../../services/planningService";

const PPMPReview = () => {

    const { id } = useParams();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [ppmp, setPPMP] = useState(null);

    const [showReviewModal, setShowReviewModal] = useState(false);

    useEffect(() => {
        loadPPMP();
    }, []);

    const loadPPMP = async () => {

        try {

            const response = await getsubmittedPPMPDetails(id);

            setPPMP(response.data.data);

        } catch (err) {

            console.error(err);

        } finally {

            setLoading(false);

        }

    };

    if (loading) {

        return (

            <ProcurementLayout>

                <div className="p-5 text-center">

                    <div className="spinner-border text-danger"></div>

                </div>

            </ProcurementLayout>

        );

    }

    const getStatusBadge = (status) => {
        switch (status) {
            case "DRAFT":
                return "secondary";

            case "SUBMITTED":
                return "info";

            case "UNDER_REVIEW":
                return "warning";

            case "APPROVED":
                return "success";

            case "REJECTED":
                return "danger";

            default:
                return "secondary";
        }
    };

    const getStatusLabel = (status) => {
        switch (status) {
            case "UNDER_REVIEW":
                return "Reviewed";

            case "APPROVED":
                return "Approved";

            case "REJECTED":
                return "Rejected";

            default:
                return null;
        }
    };


    const getStatusName = (status) => {
        switch (status) {
            case "UNDER_REVIEW":
                return "reviewed";

            case "APPROVED":
                return "approved";

            case "REJECTED":
                return "rejected";

            default:
                return null;
        }
    };

    return (

        <ProcurementLayout>

            <PageHeader
                title="PPMP Details"
                subtitle={`Fiscal Year ${ppmp.fiscal_year}`}
            />

            {/* General Information */}

            <div className="card shadow-sm border-0 mb-4">

                <div className="card-header bg-white">

                    <h5 className="mb-0">

                        General Information

                    </h5>

                </div>

                <div className="card-body">

                    {/* Basic Information */}

                    <div className="row">

                        <div className="col-md-3">

                            <small className="text-muted">
                                Fiscal Year
                            </small>

                            <h6>
                                FY {ppmp.fiscal_year}
                            </h6>

                        </div>

                        <div className="col-md-3">

                            <small className="text-muted">
                                Department
                            </small>

                            <h6>
                                {ppmp.department_name}
                            </h6>

                        </div>

                        <div className="col-md-3">

                            <small className="text-muted">
                                Status
                            </small>

                            <br />

                            <span
                                className={`badge bg-${getStatusBadge(ppmp.status)} ${ppmp.status === "UNDER_REVIEW"
                                    ? "text-dark"
                                    : ""
                                    }`}
                            >
                                {ppmp.status.replaceAll("_", " ")}
                            </span>

                        </div>

                        <div className="col-md-3">

                            <small className="text-muted">
                                Total Budget
                            </small>

                            <h5>
                                ₱
                                {Number(ppmp.total_budget).toLocaleString(
                                    "en-PH",
                                    {
                                        minimumFractionDigits: 2,
                                    }
                                )}
                            </h5>

                        </div>

                    </div>

                    <hr />

                    {/* Created Information */}

                    <div className="row">

                        <div className="col-md-6">

                            <small className="text-muted">
                                Created By
                            </small>

                            <h6>
                                {ppmp.created_by_name ?? "-"}
                            </h6>

                        </div>

                        <div className="col-md-6">

                            <small className="text-muted">
                                Date Created
                            </small>

                            <h6>
                                {ppmp.created_at
                                    ? new Date(
                                        ppmp.created_at
                                    ).toLocaleString()
                                    : "-"
                                }
                            </h6>

                        </div>

                    </div>

                    {/* Status Information */}

                    {getStatusLabel(ppmp.status) && (
                        <>
                            <hr />

                            <div className="row">

                                <div className="col-md-6">

                                    <small className="text-muted">
                                        {getStatusLabel(ppmp.status)} By
                                    </small>

                                    <h6>
                                        {ppmp[`${getStatusName(ppmp.status)}_by_name`] ?? "-"}
                                    </h6>

                                </div>

                                <div className="col-md-6">

                                    <small className="text-muted">
                                        {getStatusLabel(ppmp.status)} Date
                                    </small>

                                    <h6>
                                        {
                                            ppmp[`${getStatusName(ppmp.status)}_at`]
                                                ? new Date(
                                                    ppmp[`${getStatusName(ppmp.status)}_at`]
                                                ).toLocaleString()
                                                : "-"
                                        }
                                    </h6>

                                </div>

                            </div>
                        </>
                    )}

                </div>

            </div>

            {/* PPMP Items */}

            <div className="card shadow-sm border-0">

                <div className="card-header bg-white">

                    <h5 className="mb-0">

                        PPMP Items

                    </h5>

                </div>

                <div className="card-body">

                    <div className="table-responsive">

                        <table className="table table-hover">

                            <thead>

                                <tr>

                                    <th>Item</th>
                                    <th>Description</th>
                                    <th>Qty</th>
                                    <th>Unit</th>
                                    <th>Unit Cost</th>
                                    <th>Total</th>

                                </tr>

                            </thead>

                            <tbody>

                                {

                                    ppmp.items.length === 0 ?

                                        (

                                            <tr>

                                                <td
                                                    colSpan="6"
                                                    className="text-center py-5"
                                                >

                                                    No items found.

                                                </td>

                                            </tr>

                                        )

                                        :

                                        ppmp.items.map(item => (

                                            <tr key={item.id}>

                                                <td>{item.item_name}</td>

                                                <td>{item.description}</td>

                                                <td>{item.quantity}</td>

                                                <td>{item.unit}</td>

                                                <td>

                                                    ₱{Number(item.estimated_cost).toLocaleString()}

                                                </td>

                                                <td>

                                                    ₱{Number(item.line_total).toLocaleString()}

                                                </td>

                                            </tr>

                                        ))

                                }

                            </tbody>

                        </table>

                    </div>

                </div>

            </div>

            <div className="mt-4 d-flex justify-content-between">

                <button
                    className="btn btn-secondary"
                    onClick={() => navigate(-1)}
                >
                    Back
                </button>

                {
                    ppmp.status === "SUBMITTED" && (
                        <button
                            className="btn btn-primary"
                            onClick={() => setShowReviewModal(true)}
                        >
                            Mark as Reviewed
                        </button>
                    )
                }

            </div>

            <ReviewPPMPModal
                show={showReviewModal}
                ppmpId={ppmp.id}
                onClose={() => setShowReviewModal(false)}
                onSuccess={() => {
                    setShowReviewModal(false);
                    navigate("/staff/ppmps/");
                }}
            />

        </ProcurementLayout>

    );

};

export default PPMPReview;