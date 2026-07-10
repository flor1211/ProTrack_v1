const steps = [
    {
        id: 1,
        title: "Information",
        description: "Request Information",
    },
    {
        id: 2,
        title: "Items",
        description: "Request Items",
    },
    {
        id: 3,
        title: "Review",
        description: "Review & Submit",
    },
];

const PurchaseRequestStepper = ({ currentStep }) => {
    return (
        <div className="mb-5">

            <div className="d-flex align-items-center justify-content-between">

                {steps.map((step, index) => {

                    const completed = currentStep > step.id;
                    const active = currentStep === step.id;

                    return (
                        <div
                            key={step.id}
                            className="d-flex align-items-center flex-grow-1"
                        >

                            <div
                                className="text-center"
                                style={{
                                    minWidth: "120px",
                                }}
                            >

                                <div
                                    className={`
                                        rounded-circle
                                        d-inline-flex
                                        align-items-center
                                        justify-content-center
                                        fw-bold
                                        text-white
                                        ${completed
                                            ? "bg-success"
                                            : active
                                                ? "bg-danger"
                                                : "bg-secondary"
                                        }
                                    `}
                                    style={{
                                        width: 50,
                                        height: 50,
                                        transition: "0.3s",
                                    }}
                                >
                                    {completed ? (
                                        <i className="bi bi-check-lg"></i>
                                    ) : (
                                        step.id
                                    )}
                                </div>

                                <div className="mt-3">

                                    <div
                                        className={`fw-semibold ${active
                                                ? "text-danger"
                                                : ""
                                            }`}
                                    >
                                        {step.title}
                                    </div>

                                    <small className="text-muted">
                                        {step.description}
                                    </small>

                                </div>

                            </div>

                            {index !== steps.length - 1 && (

                                <div
                                    className={`flex-grow-1 mx-3 ${completed
                                            ? "bg-success"
                                            : "bg-light"
                                        }`}
                                    style={{
                                        height: 4,
                                        borderRadius: 20,
                                        transition: "0.3s",
                                    }}
                                />

                            )}

                        </div>
                    );

                })}

            </div>

        </div>
    );
};

export default PurchaseRequestStepper;