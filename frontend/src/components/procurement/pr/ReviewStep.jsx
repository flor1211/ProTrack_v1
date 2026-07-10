const ReviewStep = ({
    formData,
    approvedApp,
    selectedItems = [],
    confirmed,
    setConfirmed,
}) => {

    const app = approvedApp;

    const formatCurrency = (amount) =>
        Number(amount || 0).toLocaleString("en-PH", {
            style: "currency",
            currency: "PHP",
        });

    const grandTotal = selectedItems.reduce(
        (sum, item) =>
            sum + item.quantity * item.unit_cost,
        0
    );

    const allocatedBudget = Number(
        approvedApp?.total_budget || 0
    );

    const purchaseRequestTotal = grandTotal;

    const remainingBudget =
        allocatedBudget - purchaseRequestTotal;

    return (
        <div className="row g-4">

            {/* Summary */}

            <div className="col-lg-8">

                <div className="card shadow-sm border-0">

                    <div className="card-header bg-white">

                        <h5 className="mb-0">
                            Purchase Request Summary
                        </h5>

                    </div>

                    <div className="card-body">

                        <div className="row mb-4">

                            <div className="col-md-6">

                                <small className="text-muted">
                                    Approved APP
                                </small>

                                <div className="fw-semibold mt-1">
                                    FY {approvedApp?.fiscal_year}
                                </div>

                            </div>

                            <div className="col-md-6">

                                <small className="text-muted">
                                    Total Items
                                </small>

                                <div className="fw-semibold mt-1">

                                    {selectedItems.length}

                                </div>

                            </div>

                        </div>

                        <div className="mb-4">

                            <small className="text-muted">

                                Purpose

                            </small>

                            <div className="mt-1">

                                {formData.purpose || "-"}

                            </div>

                        </div>

                        <hr />

                        <h6 className="mb-3">

                            Procurement Items

                        </h6>

                        {selectedItems.length === 0 ? (

                            <div className="text-center py-5">

                                <i className="bi bi-cart-x fs-1 text-secondary"></i>

                                <h6 className="mt-3">
                                    No Procurement Items
                                </h6>

                                <p className="text-muted mb-0">
                                    No procurement items have been selected
                                    for this Purchase Request.
                                </p>

                            </div>

                        ) : (

                            <div className="table-responsive">

                                <table className="table align-middle">

                                    <thead className="table-light">

                                        <tr>

                                            <th>Item</th>

                                            <th>Quantity</th>

                                            <th>Unit</th>

                                            <th className="text-end">
                                                Unit Cost
                                            </th>

                                            <th className="text-end">
                                                Total
                                            </th>

                                        </tr>

                                    </thead>

                                    <tbody>

                                        {selectedItems.map((item) => (

                                            <tr
                                                key={item.ppmp_item_id}
                                            >

                                                <td>

                                                    <strong>

                                                        {item.item_name}

                                                    </strong>

                                                    <br />

                                                    <small className="text-muted">

                                                        {item.specification}

                                                    </small>

                                                </td>

                                                <td>

                                                    {item.quantity}

                                                </td>

                                                <td>

                                                    {item.unit}

                                                </td>

                                                <td className="text-end">

                                                    {formatCurrency(
                                                        item.unit_cost
                                                    )}

                                                </td>

                                                <td className="text-end fw-semibold">

                                                    {formatCurrency(
                                                        item.quantity *
                                                        item.unit_cost
                                                    )}

                                                </td>

                                            </tr>

                                        ))}

                                    </tbody>

                                </table>

                            </div>

                        )}

                    </div>

                </div>

            </div>

            {/* Right */}

            <div className="col-lg-4">
                <div className="card shadow-sm border-0 mb-3">

                    <div className="card-header bg-white">

                        <h6 className="mb-0">
                            Budget Summary
                        </h6>

                    </div>

                    <div className="card-body">

                        <div className="d-flex justify-content-between mb-3">

                            <span className="text-muted">
                                Allocated Budget
                            </span>

                            <strong>
                                {formatCurrency(allocatedBudget)}
                            </strong>

                        </div>

                        <div className="d-flex justify-content-between mb-3">

                            <span className="text-muted">
                                Purchase Request Total
                            </span>

                            <strong className="text-danger">
                                {formatCurrency(purchaseRequestTotal)}
                            </strong>

                        </div>

                        <hr />

                        <div className="d-flex justify-content-between">

                            <span className="fw-semibold">
                                Remaining Budget
                            </span>

                            <strong
                                className={
                                    remainingBudget >= 0
                                        ? "text-success"
                                        : "text-danger"
                                }
                            >
                                {formatCurrency(remainingBudget)}
                            </strong>

                        </div>

                    </div>

                </div>

                <div className="card shadow-sm border-0">

                    <div className="card-body">

                        <h6>
                            Certification
                        </h6>

                        <p className="text-muted small">

                            By checking the box below, you certify
                            that all information provided in this
                            Purchase Request is complete, accurate,
                            and complies with the approved APP.

                        </p>

                        <div className="form-check">

                            <input
                                className="form-check-input"
                                type="checkbox"
                                id="confirm"
                                checked={confirmed}
                                onChange={(e) =>
                                    setConfirmed(e.target.checked)
                                }
                            />

                            <label
                                className="form-check-label"
                                htmlFor="confirm"
                            >
                                I certify that the information
                                provided is true and correct.
                            </label>

                        </div>

                    </div>

                </div>
            </div>

        </div>
    );

};

export default ReviewStep;