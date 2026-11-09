import { Modal } from "react-bootstrap";

const formatCurrency = (value) =>
    `₱${Number(value).toLocaleString("en-PH", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;

const AcceptPOModal = ({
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
                    Accept Purchase Order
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
                            {formatCurrency(purchaseOrder.amount)}
                        </div>

                    </div>

                </div>

                <div
                    className="alert alert-warning mb-0"
                    style={{
                        borderLeft: "4px solid var(--brand-primary)",
                    }}
                >
                    <strong>Confirmation</strong>

                    <p className="mb-0 mt-2">

                        By accepting this Purchase Order, you agree to supply
                        all requested items based on the approved quotation and
                        procurement requirements.

                    </p>

                    <p className="mb-0 mt-2">

                        After acceptance, you will be able to upload the
                        Delivery Receipt once the items have been delivered.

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
                        backgroundColor: "var(--brand-primary)",
                        color: "var(--brand-primary-foreground)",
                    }}
                    disabled={loading}
                    onClick={onConfirm}
                >
                    {loading
                        ? "Accepting..."
                        : "Accept Purchase Order"}
                </button>

            </Modal.Footer>

        </Modal>
    );
};

export default AcceptPOModal;
