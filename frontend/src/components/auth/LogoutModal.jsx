const LogoutModal = ({

    show,
    onClose,
    onConfirm

}) => {

    if (!show) return null

    return (
        <div
            className="modal fade show"
            style={{
                display: "block",
                backgroundColor: "rgba(0,0,0,.5)"
            }}
        >

            <div className="modal-dialog modal-dialog-centered">

                <div className="modal-content">

                    <div className="modal-header">

                        <h5 className="modal-title">

                            Logout

                        </h5>

                        <button
                            className="btn-close"
                            onClick={onClose}
                        />

                    </div>

                    <div className="modal-body text-center">

                        <i
                            className="bi bi-box-arrow-right text-danger"
                            style={{
                                fontSize: "3rem"
                            }}
                        />

                        <h5 className="mt-3">

                            Are you sure?

                        </h5>

                        <p className="text-muted">

                            You will need to login again to access ProTrack.

                        </p>

                    </div>

                    <div className="modal-footer">

                        <button
                            className="btn btn-outline-secondary"
                            onClick={onClose}
                        >
                            Cancel
                        </button>

                        <button
                            className="btn btn-danger"
                            onClick={onConfirm}
                        >
                            Logout
                        </button>

                    </div>

                </div>

            </div>

        </div>

    );

};

export default LogoutModal;