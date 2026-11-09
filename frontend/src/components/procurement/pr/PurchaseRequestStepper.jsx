const steps = [
    { id: 1, title: "Information", description: "Request Information" },
    { id: 2, title: "Items", description: "Request Items" },
    { id: 3, title: "Review", description: "Review & Submit" },
];

const PRIMARY_FOREGROUND = "var(--pr-brand-primary-foreground, #FFFFFF)";

const PurchaseRequestStepper = ({ currentStep }) => {

    const maroon = "var(--pr-brand-primary, #7A1620)";
    const green = "#1E8E4C";
    const gray = "#B5B5B5";
    const lineGray = "#E5E5E5";

    return (
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>

            {steps.map((step, index) => {

                const completed = currentStep > step.id;
                const active = currentStep === step.id;

                const circleColor = completed ? green : active ? maroon : gray;

                return (
                    <div
                        key={step.id}
                        style={{
                            display: "flex",
                            alignItems: "flex-start",
                            flex: index !== steps.length - 1 ? 1 : "0 0 auto",
                        }}
                    >
                        <div style={{ textAlign: "center", minWidth: "110px" }}>

                            <div
                                style={{
                                    width: "44px",
                                    height: "44px",
                                    borderRadius: "50%",
                                    display: "inline-flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    fontWeight: 700,
                                    fontSize: "16px",
                                    color: active ? PRIMARY_FOREGROUND : "#FFFFFF",
                                    backgroundColor: circleColor,
                                    transition: "background-color 0.2s ease",
                                }}
                            >
                                {completed ? (
                                    <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
                                        <path d="M4 10.5L8 14.5L16 6" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                ) : (
                                    step.id
                                )}
                            </div>

                            <div style={{ marginTop: "10px" }}>

                                {/* Sized to match cardTitleStyle (15px, 700, maroon when active/completed) */}
                                <div
                                    style={{
                                        fontWeight: 700,
                                        fontSize: "15px",
                                        color: active || completed ? maroon : "#2B2B2B",
                                    }}
                                >
                                    {step.title}
                                </div>

                                <div
                                    style={{
                                        fontSize: "12px",
                                        fontWeight: 500,
                                        color: active || completed ? "#5A5A5A" : "#8A8A8A",
                                        marginTop: "3px",
                                    }}
                                >
                                    {step.description}
                                </div>

                            </div>

                        </div>

                        {index !== steps.length - 1 && (
                            <div
                                style={{
                                    flex: 1,
                                    height: "2px",
                                    borderRadius: "20px",
                                    marginTop: "22px",
                                    marginLeft: "10px",
                                    marginRight: "10px",
                                    backgroundColor: completed ? green : lineGray,
                                    transition: "background-color 0.2s ease",
                                }}
                            />
                        )}
                    </div>
                );
            })}
        </div>
    );
};

export default PurchaseRequestStepper;
