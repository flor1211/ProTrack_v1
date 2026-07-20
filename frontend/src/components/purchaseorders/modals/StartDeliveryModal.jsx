import { Modal } from "react-bootstrap";

const StartDeliveryModal = ({
    show,
    onClose,
    purchaseOrder,
    onConfirm,
    loading = false,
}) => {

    if (!purchaseOrder) return null;

    return (
        <Modal
            show={show}
            onHide={onClose}
            centered
            backdrop="static"
            size="md"
        >
            <Modal.Header closeButton>

                <Modal.Title className="fw-bold">
                    Start Delivery
                </Modal.Title>

            </Modal.Header>

            <Modal.Body>

                <div className="border rounded p-3 mb-4">

                    <div className="row mb-3">

                        <div className="col-5 text-muted">
                            PO Number
                        </div>

                        <div className="col-7 fw-semibold">
                            {purchaseOrder.po_number}
                        </div>

                    </div>

                    <div className="row mb-3">

                        <div className="col-5 text-muted">
                            RFQ Number
                        </div>

                        <div className="col-7 fw-semibold">
                            {purchaseOrder.rfq_number}
                        </div>

                    </div>

                    <div className="row mb-3">

                        <div className="col-5 text-muted">
                            Department
                        </div>

                        <div className="col-7 fw-semibold">
                            {purchaseOrder.department}
                        </div>

                    </div>

                    <div className="row mb-3">

                        <div className="col-5 text-muted">
                            Supplier
                        </div>

                        <div className="col-7 fw-semibold">
                            {purchaseOrder.supplier}
                        </div>

                    </div>

                    <div className="row">

                        <div className="col-5 text-muted">
                            Total Amount
                        </div>

                        <div className="col-7 fw-bold text-success">
                            ₱{Number(purchaseOrder.amount).toLocaleString(
                                "en-PH",
                                {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2,
                                }
                            )}
                        </div>

                    </div>

                </div>

                <div
                    className="alert alert-info mb-0"
                    style={{
                        borderLeft: "4px solid #0D6EFD",
                    }}
                >

                    <strong>

                        Delivery Confirmation

                    </strong>

                    <p className="mb-2 mt-2">

                        You are about to begin the delivery process for this
                        Purchase Order.

                    </p>

                    <p className="mb-2">

                        Once confirmed, the Purchase Order status will change
                        to <strong>Delivery In Progress</strong>.

                    </p>

                    <p className="mb-0">

                        After the items have been delivered, you will be
                        required to upload the Delivery Receipt to complete
                        the delivery.

                    </p>

                </div>

            </Modal.Body>

            <Modal.Footer>

                <button
                    className="btn btn-outline-secondary"
                    onClick={onClose}
                    disabled={loading}
                >
                    Cancel
                </button>

                <button
                    className="btn"
                    style={{
                        backgroundColor: "#8B0000",
                        color: "#fff",
                    }}
                    onClick={onConfirm}
                    disabled={loading}
                >

                    {loading
                        ? "Starting Delivery..."
                        : "Start Delivery"}

                </button>

            </Modal.Footer>

        </Modal>
    );
};

export default StartDeliveryModal;

