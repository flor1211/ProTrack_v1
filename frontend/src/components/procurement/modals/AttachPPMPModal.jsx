import { useState } from "react";
import { Modal, Button } from "react-bootstrap";

import { attachPPMPs } from "../../../services/planningService";

const AttachPPMPModal = ({
    show,
    onHide,
    appId,
    onSuccess,
}) => {

    const [loading, setLoading] = useState(false);

    const handleAttach = async () => {

        try {

            setLoading(true);

            const response = await attachPPMPs(appId);

            alert(
                `${response.data.attached_ppmps} PPMP(s) attached successfully.`
            );

            onSuccess();

        } catch (error) {

            console.error(error);

            alert(
                error.response?.data?.message ||
                "Unable to attach approved PPMPs."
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

                    Attach Approved PPMPs

                </Modal.Title>

            </Modal.Header>

            <Modal.Body>

                <div className="alert alert-light border">

                    <h5 className="mb-3">

                        Annual Procurement Plan

                    </h5>

                    <p className="mb-0">

                        This will automatically attach
                        all <strong>APPROVED</strong> PPMPs
                        for the same Fiscal Year and Tenant
                        to this Annual Procurement Plan.

                    </p>

                </div>

                <div className="alert alert-warning mb-0">

                    <strong>Reminder</strong>

                    <hr />

                    Only PPMPs with an
                    <strong> APPROVED </strong>
                    status will be attached.

                </div>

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
                    onClick={handleAttach}
                    disabled={loading}
                >

                    {loading ? (

                        <>

                            <span className="spinner-border spinner-border-sm me-2"></span>

                            Attaching...

                        </>

                    ) : (

                        <>

                            <i className="bi bi-link-45deg me-2"></i>

                            Attach PPMPs

                        </>

                    )}

                </Button>

            </Modal.Footer>

        </Modal>

    );

};

export default AttachPPMPModal;