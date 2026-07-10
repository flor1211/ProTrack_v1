import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import ProcurementHeadLayout from "../../../layouts/ProcurementHeadLayout";
import ProcurementPageHeader from "../../../components/procurement/ProcurementPageHeader";

import {
    getAvailablePurchaseRequests,
    getRFQPreview,
    createRFQ,
} from "../../../services/rfqService";

const CreateRFQ = () => {

    const navigate = useNavigate();

    const [purchaseRequests, setPurchaseRequests] = useState([]);
    const [selectedPR, setSelectedPR] = useState("");

    const [preview, setPreview] = useState(null);

    const [closingDate, setClosingDate] = useState("");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetchPurchaseRequests();
    }, []);

    const fetchPurchaseRequests = async () => {
        try {
            setLoading(true);
            const response =
                await getAvailablePurchaseRequests();
            setPurchaseRequests(response.data.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handlePurchaseRequestChange = async (prId) => {

        setSelectedPR(prId);

        if (!prId) {
            setPreview(null);
            return;
        }

        try {
            const response =
                await getRFQPreview(prId);
            setPreview(response.data.data);
            setClosingDate(
                response.data.data.suggested_closing_date
            );
        } catch (error) {
            console.error(error);
        }

    };

    const handleSubmit = async () => {

        if (!selectedPR) {
            alert("Please select a Purchase Request.");
            return;
        }

        if (!closingDate) {
            alert("Please select a closing date.");
            return;
        }

        try {
            setSaving(true);
            const response = await createRFQ(
                selectedPR,
                {
                    closing_date: closingDate,
                }
            );
            navigate(
                `/head/rfq/${response.data.data.id}`
            );
        } catch (error) {
            console.error(error);
            alert(
                error.response?.data?.message ||
                "Unable to create RFQ."
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <ProcurementHeadLayout>
            <ProcurementPageHeader
                title="Create Request for Quotation"
                subtitle="Generate an RFQ from a BAC Recommended Purchase Request."
            />

            {loading ? (

                <div className="text-center py-5">
                    <div
                        className="spinner-border text-danger"
                        role="status"
                    />
                </div>

            ) : (

                <>
                    {/* Purchase Request */}

                    <div className="card shadow-sm border-0 mb-4">

                        <div className="card-header bg-white">

                            <h5 className="mb-0">
                                Purchase Request
                            </h5>

                        </div>

                        <div className="card-body">

                            <label className="form-label fw-semibold">
                                Select BAC Recommended Purchase Request
                            </label>

                            <select
                                className="form-select"
                                value={selectedPR}
                                onChange={(e) =>
                                    handlePurchaseRequestChange(
                                        e.target.value
                                    )
                                }
                            >

                                <option value="">
                                    -- Select Purchase Request --
                                </option>

                                {purchaseRequests.map((pr) => (

                                    <option
                                        key={pr.id}
                                        value={pr.id}
                                    >
                                        {pr.pr_number} • {pr.department_name}
                                    </option>

                                ))}

                            </select>

                        </div>

                    </div>

                    {preview && (

                        <>
                            {/* Purchase Request Details */}

                            <div className="card shadow-sm border-0 mb-4">

                                <div className="card-header bg-white">

                                    <h5 className="mb-0">
                                        Purchase Request Details
                                    </h5>

                                </div>

                                <div className="card-body">

                                    <div className="row">

                                        <div className="col-md-6 mb-3">

                                            <small className="text-muted">
                                                PR Number
                                            </small>

                                            <div className="fw-semibold">
                                                {preview.pr_number}
                                            </div>

                                        </div>

                                        <div className="col-md-6 mb-3">

                                            <small className="text-muted">
                                                Department
                                            </small>

                                            <div className="fw-semibold">
                                                {preview.department_name}
                                            </div>

                                        </div>

                                        <div className="col-12 mb-3">

                                            <small className="text-muted">
                                                Purpose
                                            </small>

                                            <div>
                                                {preview.purpose}
                                            </div>

                                        </div>

                                        <div className="col-md-6">

                                            <small className="text-muted">
                                                Total Budget
                                            </small>

                                            <div className="fw-semibold">
                                                ₱ {preview.total_amount}
                                            </div>

                                        </div>

                                        <div className="col-md-6">

                                            <small className="text-muted">
                                                Procurement Items
                                            </small>

                                            <div className="fw-semibold">
                                                {preview.item_count}
                                            </div>

                                        </div>

                                    </div>

                                </div>

                            </div>

                            {/* Generated RFQ */}

                            <div className="card shadow-sm border-0 mb-4">

                                <div className="card-header bg-white">

                                    <h5 className="mb-0">
                                        Generated RFQ
                                    </h5>

                                </div>

                                <div className="card-body">

                                    <div className="mb-3">

                                        <small className="text-muted">
                                            RFQ Number
                                        </small>

                                        <div className="fw-semibold">
                                            {preview.rfq_number}
                                        </div>

                                    </div>

                                    <div className="mb-3">

                                        <small className="text-muted">
                                            Title
                                        </small>

                                        <div>
                                            {preview.title}
                                        </div>

                                    </div>

                                    <div>

                                        <small className="text-muted">
                                            Description
                                        </small>

                                        <div>
                                            {preview.description}
                                        </div>

                                    </div>

                                </div>

                            </div>

                            <div className="card shadow-sm border-0">

                                <div className="card-header bg-white">

                                    <h5 className="mb-0">
                                        Quotation Submission
                                    </h5>

                                </div>

                                <div className="card-body">

                                    <label className="form-label fw-semibold">
                                        Closing Date
                                    </label>

                                    <input
                                        type="datetime-local"
                                        className="form-control"
                                        value={closingDate}
                                        onChange={(e) =>
                                            setClosingDate(e.target.value)
                                        }
                                    />

                                </div>

                            </div>

                            <div className="d-flex justify-content-end mt-4">

                                <button
                                    className="btn btn-outline-secondary me-2"
                                    onClick={() => navigate(-1)}
                                >
                                    Cancel
                                </button>

                                <button
                                    className="btn btn-danger"
                                    onClick={handleSubmit}
                                    disabled={saving}
                                >
                                    {saving ? (

                                        <>
                                            <span className="spinner-border spinner-border-sm me-2"></span>

                                            Creating...
                                        </>

                                    ) : (

                                        <>
                                            <i className="bi bi-plus-circle me-2"></i>

                                            Create RFQ
                                        </>

                                    )}
                                </button>

                            </div>
                        </>
                    )}
                </>
            )}

        </ProcurementHeadLayout>
    );
};

export default CreateRFQ;