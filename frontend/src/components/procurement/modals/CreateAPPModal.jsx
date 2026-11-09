import { useEffect, useState } from "react";
import { Modal } from "react-bootstrap";

import {
    getActiveFiscalYear,
    createAPP,
} from "../../../services/planningService";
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
    infoLabel: {
        fontSize: "12px",
        fontWeight: 700,
        letterSpacing: "0.03em",
        color: MUTED,
        textTransform: "uppercase",
        marginBottom: "6px",
    },
    infoValue: {
        fontSize: "22px",
        fontWeight: 800,
        color: CRIMSON,
        margin: 0,
    },
    bodyText: {
        fontSize: "14px",
        color: INK,
        marginBottom: "16px",
        lineHeight: 1.5,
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
    errorBox: {
        border: "1px solid #F3C6C6",
        borderRadius: "10px",
        backgroundColor: "#FBE7E7",
        padding: "14px 16px",
    },
    errorTitle: {
        fontSize: "13px",
        fontWeight: 700,
        color: CRIMSON,
        marginBottom: "6px",
    },
    errorText: {
        fontSize: "13px",
        color: "#7A1F1F",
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
    createBtn: {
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

const IconPlus = () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 5v14M5 12h14" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round"/>
    </svg>
);

const CreateAPPModal = ({
    show,
    onHide,
    onSuccess,
}) => {
    const { showAlert } = useAlert();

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

            showAlert({
                type: "error",
                message: error.response?.data?.message || "Unable to load the active Fiscal Year.",
            });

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

            showAlert({
                type: "error",
                message: error.response?.data?.message || "Unable to create APP.",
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
                    Create Annual Procurement Plan
                </Modal.Title>
            </Modal.Header>

            <Modal.Body style={styles.body}>

                {loadingFY ? (

                    <div className="text-center py-4">

                        <div
                            className="spinner-border"
                            role="status"
                            style={{ color: CRIMSON }}
                        >
                            <span className="visually-hidden">
                                Loading...
                            </span>
                        </div>

                        <div className="mt-3" style={{ fontSize: "14px", color: MUTED, fontFamily }}>
                            Loading Active Fiscal Year...
                        </div>

                    </div>

                ) : activeFY ? (

                    <>
                        <div style={styles.infoBox}>
                            <div style={styles.infoLabel}>
                                Active Fiscal Year
                            </div>
                            <p style={styles.infoValue}>
                                FY {activeFY.year}
                            </p>
                        </div>

                        <p style={styles.bodyText}>
                            This will create the <strong>Annual Procurement Plan (APP)</strong> for the active Fiscal Year.
                        </p>

                        <div style={styles.warningBox}>
                            <div style={styles.warningTitle}>Reminder</div>
                            <p style={styles.warningText}>
                                Only one APP can exist for a Fiscal Year. Once created, you may attach all approved PPMPs before submitting it for approval.
                            </p>
                        </div>
                    </>

                ) : (

                    <div style={styles.errorBox}>
                        <div style={styles.errorTitle}>No Active Fiscal Year</div>
                        <p style={styles.errorText}>
                            Please ask your Tenant Administrator to activate a Fiscal Year before creating an APP.
                        </p>
                    </div>

                )}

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
                    style={{
                        ...styles.createBtn,
                        opacity: !activeFY || loading ? 0.6 : 1,
                        cursor: !activeFY || loading ? "not-allowed" : "pointer",
                    }}
                    onClick={handleCreate}
                    disabled={!activeFY || loading}
                >
                    {loading ? (
                        <>
                            <span className="spinner-border spinner-border-sm" role="status" />
                            Creating...
                        </>
                    ) : (
                        <>
                            <IconPlus />
                            Create APP
                        </>
                    )}
                </button>

            </Modal.Footer>

        </Modal>
    );
};

export default CreateAPPModal;
