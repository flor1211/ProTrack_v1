import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import ProcurementHeadLayout from "../../../layouts/ProcurementHeadLayout";
import PageHeader from "../../../components/procurement/ProcurementPageHeader";

import RejectPPMPModal from '../../../components/procurement/modals/RejectPPMPModal';

import {
    getreviewedPPMPDetails,
    approvePPMP,
} from "../../../services/planningService";


const PPMPApprovalDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [ppmp, setPPMP] = useState(null);

    const [showRejectModal, setShowRejectModal] = useState(false);

    useEffect(() => {
        loadPPMP();
    }, []);

    const loadPPMP = async () => {
        try {
            setLoading(true);

            const response = await getreviewedPPMPDetails(id);

            setPPMP(response.data.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async () => {
        const confirmed = window.confirm(
            "Approve this PPMP?"
        );

        if (!confirmed) return;

        try {
            await approvePPMP(ppmp.id);

            alert("PPMP approved successfully.");

            navigate("/head/ppmps");
        } catch (err) {
            console.error(err);

            alert(
                err.response?.data?.message ??
                "Unable to approve PPMP."
            );
        }
    };

    if (loading) {
        return (
            <ProcurementHeadLayout>
                <div className="p-5 text-center">
                    <div className="spinner-border text-danger" />
                </div>
            </ProcurementHeadLayout>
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

    return (
        <ProcurementHeadLayout>
            <PageHeader
                title="PPMP Details"
                subtitle={`Fiscal Year ${ppmp.fiscal_year}`}
            />

            <div className="card shadow-sm border-0 mb-4">
                <div className="card-header bg-white">
                    <h5 className="mb-0">
                        General Information
                    </h5>
                </div>

                <div className="card-body">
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
                                className={`badge bg-${getStatusBadge(ppmp.status)} ${ppmp.status === "UNDER_REVIEW" ? "text-dark" : ""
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
                                {Number(
                                    ppmp.total_budget
                                ).toLocaleString()}
                            </h5>
                        </div>

                    </div>

                    <hr />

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
                                    : "-"}
                            </h6>
                        </div>

                        <div className="col-md-6">
                            <small className="text-muted">
                                Reviewed By
                            </small>

                            <h6>
                                {ppmp.reviewed_by_name ?? "-"}
                            </h6>
                        </div>

                        <div className="col-md-6">
                            <small className="text-muted">
                                Reviewed Date
                            </small>

                            <h6>
                                {ppmp.reviewed_at
                                    ? new Date(
                                        ppmp.reviewed_at
                                    ).toLocaleString()
                                    : "-"}
                            </h6>
                        </div>



                    </div>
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

                                    <th>Estimated Cost</th>

                                    <th>Total</th>

                                </tr>

                            </thead>

                            <tbody>

                                {ppmp.items.length === 0 ? (

                                    <tr>

                                        <td
                                            colSpan="6"
                                            className="text-center py-5"
                                        >
                                            No items found.
                                        </td>

                                    </tr>

                                ) : (

                                    ppmp.items.map((item) => (

                                        <tr key={item.id}>

                                            <td>
                                                {item.item_name}
                                            </td>

                                            <td>
                                                {item.description}
                                            </td>

                                            <td>
                                                {item.quantity}
                                            </td>

                                            <td>
                                                {item.unit}
                                            </td>

                                            <td>
                                                ₱
                                                {Number(
                                                    item.estimated_cost
                                                ).toLocaleString()}
                                            </td>

                                            <td>
                                                ₱
                                                {Number(
                                                    item.line_total
                                                ).toLocaleString()}
                                            </td>

                                        </tr>

                                    ))

                                )}

                            </tbody>

                        </table>

                    </div>

                </div>

            </div>

            {/* Bottom Buttons */}

            <div className="mt-4 d-flex justify-content-between">

                <button
                    className="btn btn-light"
                    onClick={() => navigate(-1)}
                >
                    Back
                </button>
                {ppmp.status === "UNDER_REVIEW" && (
                    <div>
                        <button
                            className="btn btn-outline-danger me-2"
                            onClick={() => setShowRejectModal(true)}
                        >
                            Reject
                        </button>

                        <button
                            className="btn btn-success"
                            onClick={handleApprove}
                        >
                            Approve
                        </button>
                    </div>
                )}

            </div>

            <RejectPPMPModal
                show={showRejectModal}
                ppmpId={ppmp.id}
                onClose={() => setShowRejectModal(false)}
                onSuccess={() => {
                    showRejectModal(false);
                    navigate("/head/ppmps")
                }}
            />

        </ProcurementHeadLayout>
    );
};

export default PPMPApprovalDetails;