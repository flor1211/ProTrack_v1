import { useState } from "react";

const RecommendSupplierModal = ({
    show,
    onClose,
    quotation,
    onSubmit,
}) => {

    const [remarks, setRemarks] = useState("");

    if (!show || !quotation) return null;

    const handleSubmit = () => {

        onSubmit({

            quotation_id: quotation.quotation_id,

            recommendation_remarks: remarks,

        });

    };

    return (

        <div
            className="modal fade show d-block"
            style={{
                backgroundColor:
                    "rgba(0,0,0,.5)"
            }}
        >

            <div className="modal-dialog">

                <div className="modal-content">

                    <div className="modal-header">

                        <h5 className="modal-title">

                            Recommend Supplier

                        </h5>

                        <button
                            className="btn-close"
                            onClick={onClose}
                        />

                    </div>

                    <div className="modal-body">

                        <div className="mb-3">

                            <label className="form-label">

                                Supplier

                            </label>

                            <input
                                className="form-control"
                                value={
                                    quotation.company_name
                                }
                                readOnly
                            />

                        </div>

                        <div className="mb-3">

                            <label className="form-label">

                                Total Amount

                            </label>

                            <input
                                className="form-control"
                                value={quotation.total_amount}
                                readOnly
                            />

                        </div>

                        <div className="mb-3">

                            <label className="form-label">

                                Recommendation Remarks

                            </label>

                            <textarea
                                rows={4}
                                className="form-control"
                                value={remarks}
                                onChange={(e) =>
                                    setRemarks(
                                        e.target.value
                                    )
                                }
                            />

                        </div>

                    </div>

                    <div className="modal-footer">

                        <button
                            className="btn btn-secondary"
                            onClick={onClose}
                        >

                            Cancel

                        </button>

                        <button
                            className="btn btn-success"
                            onClick={handleSubmit}
                        >

                            Recommend Supplier

                        </button>

                    </div>

                </div>

            </div>

        </div>

    );

};

export default RecommendSupplierModal;