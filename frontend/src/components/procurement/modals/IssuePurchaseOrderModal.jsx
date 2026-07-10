import { useState } from "react";

const IssuePurchaseOrderModal = ({
    show,
    onClose,
    purchaseOrder,
    onConfirm,
}) => {

    const [loading, setLoading] = useState(false);

    if (!show) return null;

    const handleSubmit = async () => {

        try {

            setLoading(true);

            await onConfirm();

        } finally {

            setLoading(false);

        }

    };

    return (

        <div
            className="modal fade show d-block"
            tabIndex="-1"
            style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
        >

            <div className="modal-dialog modal-dialog-centered">

                <div className="modal-content">

                    <div className="modal-header">

                        <h5 className="modal-title">
                            Issue Purchase Order
                        </h5>

                        <button
                            className="btn-close"
                            onClick={onClose}
                            disabled={loading}
                        />

                    </div>

                    <div className="modal-body">

                        <p className="mb-3">

                            Are you sure you want to issue this Purchase Order to the supplier?

                        </p>

                        <table className="table table-bordered">

                            <tbody>

                                <tr>

                                    <th width="35%">
                                        PO Number
                                    </th>

                                    <td>
                                        {purchaseOrder.po_number}
                                    </td>

                                </tr>

                                <tr>

                                    <th>
                                        Supplier
                                    </th>

                                    <td>
                                        {purchaseOrder.supplier}
                                    </td>

                                </tr>

                                <tr>

                                    <th>
                                        Amount
                                    </th>

                                    <td>

                                        ₱{Number(
                                            purchaseOrder.amount
                                        ).toLocaleString("en-PH", {
                                            minimumFractionDigits: 2,
                                        })}

                                    </td>

                                </tr>

                            </tbody>

                        </table>

                    </div>

                    <div className="modal-footer">

                        <button
                            className="btn btn-secondary"
                            onClick={onClose}
                            disabled={loading}
                        >
                            Cancel
                        </button>

                        <button
                            className="btn btn-primary"
                            onClick={handleSubmit}
                            disabled={loading}
                        >

                            {loading ? (
                                <>
                                    <span className="spinner-border spinner-border-sm me-2"></span>
                                    Issuing...
                                </>
                            ) : (
                                <>
                                    <i className="bi bi-send-check me-2"></i>
                                    Issue Purchase Order
                                </>
                            )}

                        </button>

                    </div>

                </div>

            </div>

        </div>

    );

};

export default IssuePurchaseOrderModal;