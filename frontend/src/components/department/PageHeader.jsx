const PageHeader = ({
    title,
    subtitle,
    buttonText,
    onButtonClick,
    actionButton
}) => {

    return (

        <div className="d-flex justify-content-between align-items-center mb-4">

            <div>

                <h3 className="fw-bold mb-1">
                    {title}
                </h3>

                {subtitle && (
                    <p className="text-muted mb-0">
                        {subtitle}
                    </p>
                )}

            </div>

            {actionButton ? (

                actionButton

            ) : (

                buttonText && (
                    <button
                        className="btn"
                        onClick={onButtonClick}
                        style={{
                            backgroundColor: "#8B0000",
                            color: "#fff",
                            fontWeight: 600,
                        }}
                    >
                        {buttonText}
                    </button>
                )

            )}

        </div>

    );

};

export default PageHeader;