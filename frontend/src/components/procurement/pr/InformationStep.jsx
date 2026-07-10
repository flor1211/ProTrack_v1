const InformationStep = ({
    formData,
    setFormData,
    approvedApp = [],
    budgetSummary = {
        allocated: 0,
        committed: 0,
        remaining: 0,
    },
}) => {
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const formatCurrency = (amount) => {
        return Number(amount || 0).toLocaleString("en-PH", {
            style: "currency",
            currency: "PHP",
            minimumFractionDigits: 2,
        });
    };

    return (
        <div className="row g-4">
            {/* Left */}
            <div className="col-lg-8">

                <div className="card shadow-sm border-0 h-100">

                    <div className="card-header bg-white">
                        <h5 className="mb-0">
                            Request Information
                        </h5>
                    </div>

                    <div className="card-body">

                        <div className="mb-4">

                            <label className="form-label fw-semibold">
                                Approved APP
                                <span className="text-danger ms-1">*</span>
                            </label>

                            <input
                                className="form-control"
                                value={
                                    approvedApp?.fiscal_year
                                        ? `FY ${approvedApp.fiscal_year}`
                                        : "Loading..."
                                }
                                readOnly
                            />

                            <div className="form-text">
                                Only approved APPs are available.
                            </div>

                        </div>

                        <div>

                            <label className="form-label fw-semibold">
                                Purpose
                                <span className="text-danger ms-1">*</span>
                            </label>

                            <textarea
                                className="form-control"
                                rows="6"
                                name="purpose"
                                placeholder="Enter the purpose of this Purchase Request..."
                                value={formData.purpose}
                                onChange={handleChange}
                            />

                        </div>

                    </div>

                </div>

            </div>

            {/* Right */}

            <div className="col-lg-4">

                <div className="card shadow-sm border-0">

                    <div className="card-header bg-white">

                        <h5 className="mb-0">
                            Budget Summary
                        </h5>

                    </div>

                    <div className="card-body">

                        <div className="border rounded p-3 mb-3">

                            <small className="text-muted d-block">
                                Allocated Budget
                            </small>

                            <h4 className="fw-bold text-dark mt-2 mb-0">
                                {formatCurrency(
                                    budgetSummary.allocated
                                )}
                            </h4>

                        </div>

                        <div className="border rounded p-3 mb-3">

                            <small className="text-muted d-block">
                                Committed Budget
                            </small>

                            <h4 className="fw-bold text-warning mt-2 mb-0">
                                {formatCurrency(
                                    budgetSummary.committed
                                )}
                            </h4>

                        </div>

                        <div className="border rounded p-3">

                            <small className="text-muted d-block">
                                Remaining Budget
                            </small>

                            <h4 className="fw-bold text-success mt-2 mb-0">
                                {formatCurrency(
                                    budgetSummary.remaining
                                )}
                            </h4>

                        </div>

                    </div>

                </div>

            </div>

        </div>
    );
};

export default InformationStep;