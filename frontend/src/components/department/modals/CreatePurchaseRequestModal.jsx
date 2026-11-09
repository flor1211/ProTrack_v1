import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    createPurchaseRequest,
    getApprovedAPP,
} from "../../../services/procurementService";
import { useAlert } from "../../../contexts/useAlert";

const CreatePurchaseRequestModal = ({
    show,
    onHide,
    onSuccess,
}) => {

    const navigate = useNavigate();
    const { showAlert } = useAlert();

    const [loading, setLoading] = useState(false);
    const [loadingAPP, setLoadingAPP] = useState(false);

    const [approvedAPP, setApprovedAPP] = useState(null);

    const [formData, setFormData] = useState({
        app_id: "",
        purpose: "",
    });

    useEffect(() => {
        if (show) {
            loadApprovedAPP();
        }
    }, [show]);

    const loadApprovedAPP = async () => {

        try {

            setLoadingAPP(true);

            const response = await getApprovedAPP();

            setApprovedAPP(response.data);

            setFormData((prev) => ({
                ...prev,
                app_id: response.data.id,
            }));

        } catch (error) {
            console.error(error);
        } finally {
            setLoadingAPP(false);
        }
    };

    const handleChange = (e) => {

        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });

    };

    const handleSubmit = async (e) => {

        e.preventDefault();

        try {

            setLoading(true);

            const response = await createPurchaseRequest(formData);

            onSuccess?.();

            onHide();

            navigate(
                `/department/procurement/purchase-requests/${response.data.id}`
            );

        } catch (error) {
            console.error(error);
            showAlert({ type: "error", message: "Failed to create Purchase Request." });
        } finally {
            setLoading(false);
        }

    };

    if (!show) return null;

    return (
        <>
            <div
                className="modal fade show d-block"
                tabIndex="-1"
                style={{ background: "rgba(0,0,0,.5)" }}
            >
                <div className="modal-dialog modal-lg">

                    <form
                        className="modal-content"
                        onSubmit={handleSubmit}
                    >

                        <div className="modal-header">

                            <h5 className="modal-title">
                                Create Purchase Request
                            </h5>

                            <button
                                type="button"
                                className="btn-close"
                                onClick={onHide}
                            />

                        </div>

                        <div className="modal-body">

                            {loadingAPP ? (

                                <div className="text-center py-4">

                                    <div className="spinner-border text-danger" />

                                </div>

                            ) : approvedAPP ? (

                                <>

                                    <div className="mb-3">

                                        <label className="form-label">
                                            Approved APP
                                        </label>

                                        <input
                                            type="text"
                                            className="form-control"
                                            value={`${approvedAPP.app_number} (${approvedAPP.fiscal_year})`}
                                            readOnly
                                        />

                                    </div>

                                    <div className="mb-3">

                                        <label className="form-label">
                                            Purpose
                                        </label>

                                        <textarea
                                            className="form-control"
                                            rows="4"
                                            name="purpose"
                                            value={formData.purpose}
                                            onChange={handleChange}
                                            required
                                        />

                                    </div>

                                </>

                            ) : (

                                <div className="alert alert-warning mb-0">

                                    No approved APP is available.

                                    <hr />

                                    Purchase Requests can only be created
                                    from an approved APP.

                                </div>

                            )}

                        </div>

                        <div className="modal-footer">

                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={onHide}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="btn btn-danger"
                                disabled={
                                    loading ||
                                    !approvedAPP
                                }
                            >
                                {loading
                                    ? "Creating..."
                                    : "Create Purchase Request"}
                            </button>

                        </div>

                    </form>

                </div>
            </div>
        </>
    );
};

export default CreatePurchaseRequestModal;
