import { useState } from "react";
import { Modal } from "react-bootstrap";

import { attachPPMPs } from "../../../services/planningService";
import { useAlert } from "../../../contexts/useAlert";

/* ---------- Design tokens ---------- */
const CRIMSON = "var(--brand-primary)";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";
const fontFamily = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

const styles = {
    header: {
        border: "none",
        padding: "20px 24px 0",
    },
    title: {
        fontSize: "1.15rem",
        fontWeight: 700,
        color: CRIMSON,
        fontFamily,
    },
    body: {
        padding: "16px 24px 24px",
        fontFamily,
    },
    infoBox: {
        border: `1px solid ${BORDER}`,
        borderRadius: "10px",
        backgroundColor: "#FAFAF8",
        padding: "16px 18px",
        marginBottom: "16px",
    },
    infoTitle: {
        fontSize: "13px",
        fontWeight: 700,
        letterSpacing: "0.03em",
        color: CRIMSON,
        textTransform: "uppercase",
        marginBottom: "8px",
    },
    infoText: {
        fontSize: "14px",
        color: INK,
        lineHeight: 1.5,
        margin: 0,
    },
    warningBox: {
        border: "1px solid #F3D9A4",
        borderRadius: "10px",
        backgroundColor: "#FFF8EA",
        padding: "14px 16px",
    },
    warningTitle: {
        fontSize: "13px",
        fontWeight: 700,
        color: "#8A6D00",
        marginBottom: "6px",
    },
    warningText: {
        fontSize: "13px",
        color: "#6B5A1E",
        lineHeight: 1.5,
        margin: 0,
    },
    footer: {
        border: "none",
        padding: "0 24px 24px",
        gap: "10px",
    },
    cancelBtn: {
        height: "40px",
        borderRadius: "8px",
        border: "1px solid #D1D5DB",
        backgroundColor: "#fff",
        color: "#3A3A3A",
        fontWeight: 600,
        fontSize: "14px",
        padding: "0 18px",
        fontFamily,
    },
    attachBtn: {
        height: "40px",
        borderRadius: "8px",
        border: "none",
        backgroundColor: CRIMSON,
        color: "var(--brand-primary-foreground)",
        fontWeight: 600,
        fontSize: "14px",
        padding: "0 18px",
        display: "flex",
        alignItems: "center",
        gap: "8px",
        fontFamily,
    },
};

const IconLink = () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M9 15l6-6" stroke="#fff" strokeWidth="1.8" strokeLinecap="round"/>
        <path d="M11 7l1-1a3.5 3.5 0 015 5l-1 1M13 17l-1 1a3.5 3.5 0 01-5-5l1-1" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

const AttachPPMPModal = ({
    show,
    onHide,
    appId,
    onSuccess,
}) => {
    const { showAlert } = useAlert();

    const [loading, setLoading] = useState(false);

    const handleAttach = async () => {

        try {

            setLoading(true);

            const response = await attachPPMPs(appId);

            showAlert({
                type: "success",
                message: `${response.data.attached_ppmps} PPMP(s) attached successfully.`,
            });

            onSuccess();

        } catch (error) {

            console.error(error);

            showAlert({
                type: "error",
                message: error.response?.data?.message || "Unable to attach approved PPMPs.",
            });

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

            <Modal.Header closeButton={!loading} style={styles.header}>
                <Modal.Title style={styles.title}>
                    Attach Approved PPMPs
                </Modal.Title>
            </Modal.Header>

            <Modal.Body style={styles.body}>

                <div style={styles.infoBox}>
                    <div style={styles.infoTitle}>
                        Annual Procurement Plan
                    </div>
                    <p style={styles.infoText}>
                        This will automatically attach all <strong>APPROVED</strong> PPMPs for the same Fiscal Year and Tenant to this Annual Procurement Plan.
                    </p>
                </div>

                <div style={styles.warningBox}>
                    <div style={styles.warningTitle}>Reminder</div>
                    <p style={styles.warningText}>
                        Only PPMPs with an <strong>APPROVED</strong> status will be attached.
                    </p>
                </div>

            </Modal.Body>

            <Modal.Footer style={styles.footer}>

                <button
                    type="button"
                    style={{ ...styles.cancelBtn, opacity: loading ? 0.6 : 1, cursor: loading ? "not-allowed" : "pointer" }}
                    onClick={onHide}
                    disabled={loading}
                >
                    Cancel
                </button>

                <button
                    type="button"
                    style={{ ...styles.attachBtn, opacity: loading ? 0.6 : 1, cursor: loading ? "not-allowed" : "pointer" }}
                    onClick={handleAttach}
                    disabled={loading}
                >
                    {loading ? (
                        <>
                            <span className="spinner-border spinner-border-sm" role="status" />
                            Attaching...
                        </>
                    ) : (
                        <>
                            <IconLink />
                            Attach PPMPs
                        </>
                    )}
                </button>

            </Modal.Footer>

        </Modal>

    );

};

export default AttachPPMPModal;
