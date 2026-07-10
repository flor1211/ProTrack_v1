import { useEffect, useState } from "react";
import { Modal, Button } from "react-bootstrap";

import {
    getActiveFiscalYear,
    createAPP,
} from "../../../services/planningService";

const CreateAPPModal = ({
    show,
    onHide,
    onSuccess,
}) => {

    const [activeFY, setActiveFY] = useState(null);
    const [loadingFY, setLoadingFY] = useState(false);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (show) {
            setActiveFY(null);
            loadActiveFiscalYear();
        }
    }, [show]);

    const loadActiveFiscalYear = async () => {
        try {
            setLoadingFY(true);

            const response = await getActiveFiscalYear();

            setActiveFY(response.data.data);

        } catch (error) {

            console.error(error);

            setActiveFY(null);

            alert(
                error.response?.data?.message ||
                "Unable to load the active Fiscal Year."
            );

        } finally {
            setLoadingFY(false);
        }
    };

    const handleCreate = async () => {

        if (!activeFY) return;

        try {

            setLoading(true);

            const response = await createAPP({
                fiscal_year: activeFY.year,
            });

            onSuccess(response.data.data.id);

        } catch (error) {

            console.error(error);

            alert(
                error.response?.data?.message ||
                "Unable to create APP."
            );

        } finally {

            setLoading(false);

        }
    };

    return (
        <Modal
            show={show}
            onHide={loading ? undefined : onHide}
            centered
            backdrop="static"
            keyboard={!loading}
        >
            <Modal.Header closeButton={!loading}>
                <Modal.Title>
                    Create Annual Procurement Plan
                </Modal.Title>
            </Modal.Header>

            <Modal.Body>

                {loadingFY ? (

                    <div className="text-center py-4">

                        <div
                            className="spinner-border text-danger"
                            role="status"
                        >
                            <span className="visually-hidden">
                                Loading...
                            </span>
                        </div>

                        <div className="mt-3">
                            Loading Active Fiscal Year...
                        </div>

                    </div>

                ) : activeFY ? (

                    <>
                        <div className="alert alert-light border">

                            <div className="text-muted small">
                                Active Fiscal Year
                            </div>

                            <h2 className="text-danger mb-0">
                                FY {activeFY.year}
                            </h2>

                        </div>

                        <p className="mb-3">
                            This will create the
                            <strong> Annual Procurement Plan (APP) </strong>
                            for the active Fiscal Year.
                        </p>

                        <div className="alert alert-warning mb-0">

                            <strong>Reminder</strong>

                            <hr />

                            Only one APP can exist for a Fiscal Year.
                            Once created, you may attach all approved
                            PPMPs before submitting it for approval.

                        </div>
                    </>

                ) : (

                    <div className="alert alert-danger mb-0">

                        <strong>No Active Fiscal Year</strong>

                        <hr />

                        Please ask your Tenant Administrator
                        to activate a Fiscal Year before
                        creating an APP.

                    </div>

                )}

            </Modal.Body>

            <Modal.Footer>

                <Button
                    variant="secondary"
                    onClick={onHide}
                    disabled={loading}
                >
                    Cancel
                </Button>

                <Button
                    variant="danger"
                    onClick={handleCreate}
                    disabled={!activeFY || loading}
                >
                    {loading ? (
                        <>
                            <span className="spinner-border spinner-border-sm me-2"></span>
                            Creating...
                        </>
                    ) : (
                        <>
                            <i className="bi bi-plus-circle me-2"></i>
                            Create APP
                        </>
                    )}
                </Button>

            </Modal.Footer>

        </Modal>
    );
};

export default CreateAPPModal;