const ViewQuotationModal = ({
    show,
    onClose,
    quotation,
}) => {

    if (!show || !quotation) return null;

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat("en-PH", {
            style: "currency",
            currency: "PHP",
        }).format(amount);
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString("en-PH", {
            year: "numeric",
            month: "long",
            day: "numeric",
        });
    };

    return (
        <div
            className="modal fade show d-block"
            style={{
                backgroundColor: "rgba(0,0,0,.5)"
            }}
        >
            <div className="modal-dialog modal-xl modal-dialog-scrollable">

                <div className="modal-content">

                    <div className="modal-header">

                        <h5 className="modal-title">
                            Quotation Details
                        </h5>

                        <button
                            className="btn-close"
                            onClick={onClose}
                        ></button>

                    </div>

                    <div className="modal-body">

                        {/* Supplier Information */}

                        <div className="card border-0 shadow-sm mb-4">

                            <div className="card-header bg-light fw-semibold">
                                Supplier Information
                            </div>

                            <div className="card-body">

                                <div className="row">

                                    <div className="col-md-4">
                                        <small className="text-muted">
                                            Company
                                        </small>

                                        <div className="fw-semibold">
                                            {quotation.company_name}
                                        </div>
                                    </div>

                                    <div className="col-md-4">
                                        <small className="text-muted">
                                            Contact Person
                                        </small>

                                        <div className="fw-semibold">
                                            {quotation.contact_person}
                                        </div>
                                    </div>

                                    <div className="col-md-4">
                                        <small className="text-muted">
                                            Email
                                        </small>

                                        <div className="fw-semibold">
                                            {quotation.email}
                                        </div>
                                    </div>

                                </div>

                            </div>

                        </div>

                        {/* Summary */}

                        <div className="card border-0 shadow-sm mb-4">

                            <div className="card-header bg-light fw-semibold">
                                Quotation Summary
                            </div>

                            <div className="card-body">

                                <div className="row">

                                    <div className="col-md-3">
                                        <small className="text-muted">
                                            Submitted
                                        </small>

                                        <div className="fw-semibold">
                                            {formatDate(
                                                quotation.submitted_at
                                            )}
                                        </div>
                                    </div>

                                    <div className="col-md-3">
                                        <small className="text-muted">
                                            Status
                                        </small>

                                        <div>
                                            <span className="badge bg-primary">
                                                {quotation.status}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="col-md-3">
                                        <small className="text-muted">
                                            Total Amount
                                        </small>

                                        <div className="fw-bold text-success">
                                            {formatCurrency(
                                                quotation.total_amount
                                            )}
                                        </div>
                                    </div>

                                </div>

                            </div>

                        </div>

                        {/* Remarks */}

                        <div className="card border-0 shadow-sm mb-4">

                            <div className="card-header bg-light fw-semibold">
                                Supplier Remarks
                            </div>

                            <div className="card-body">

                                {quotation.remarks || "-"}

                            </div>

                        </div>

                        {/* Document */}

                        <div className="card border-0 shadow-sm mb-4">

                            <div className="card-header bg-light fw-semibold">
                                Quotation Document
                            </div>

                            <div className="card-body">

                                <a
                                    href={quotation.file_url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="btn btn-outline-primary"
                                >
                                    <i className="bi bi-file-earmark-pdf me-2"></i>

                                    View Uploaded Quotation
                                </a>

                            </div>

                        </div>

                        {/* Items */}

                        <div className="card border-0 shadow-sm">

                            <div className="card-header bg-light fw-semibold">
                                Quotation Items
                            </div>

                            <div className="table-responsive">

                                <table className="table table-hover align-middle mb-0">

                                    <thead className="table-light">

                                        <tr>

                                            <th>Item</th>

                                            <th>Quantity</th>

                                            <th>Unit</th>

                                            <th className="text-end">
                                                Unit Price
                                            </th>

                                            <th className="text-end">
                                                Line Total
                                            </th>

                                        </tr>

                                    </thead>

                                    <tbody>

                                        {quotation.items.map((item) => (

                                            <tr key={item.id}>

                                                <td>

                                                    <strong>
                                                        {item.item_name}
                                                    </strong>

                                                    <div className="small text-muted">
                                                        {item.specifications}
                                                    </div>

                                                </td>

                                                <td>
                                                    {item.quantity}
                                                </td>

                                                <td>
                                                    {item.unit}
                                                </td>

                                                <td className="text-end">
                                                    {formatCurrency(
                                                        item.unit_price
                                                    )}
                                                </td>

                                                <td className="text-end fw-semibold">
                                                    {formatCurrency(
                                                        item.line_total
                                                    )}
                                                </td>

                                            </tr>

                                        ))}

                                    </tbody>

                                </table>

                            </div>

                        </div>

                    </div>

                    <div className="modal-footer">

                        <button
                            className="btn btn-secondary"
                            onClick={onClose}
                        >
                            Close
                        </button>

                    </div>

                </div>

            </div>
        </div>
    );
};

export default ViewQuotationModal;