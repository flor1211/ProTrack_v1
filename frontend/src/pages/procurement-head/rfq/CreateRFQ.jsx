import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    FileText,
    ClipboardList,
    Send,
    ArrowLeft,
    PlusCircle,
} from "lucide-react";

import ProcurementHeadLayout from "../../../layouts/ProcurementHeadLayout";

import {
    getAvailablePurchaseRequests,
    getRFQPreview,
    createRFQ,
} from "../../../services/rfqService";

const CRIMSON = "#7a1620";
const INK = "#1a1a1a";
const MUTED = "#6b7280";
const BORDER = "#e8e6e1";

const fontFamily =
    "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";

const styles = {
    page: {
        fontFamily,
    },

    /* ---------- Top bar ---------- */
    topBar: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: "24px",
        flexWrap: "wrap",
        gap: "16px",
    },
    topLeft: {
        display: "flex",
        alignItems: "center",
        gap: "12px",
    },
    backBtn: {
        width: "34px",
        height: "34px",
        borderRadius: "8px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#ffffff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        flexShrink: 0,
    },
    pageTitle: {
        fontSize: "22px",
        fontWeight: 800,
        color: INK,
        margin: 0,
    },
    pageSubtitle: {
        fontSize: "14px",
        color: MUTED,
        margin: "6px 0 0",
    },

    /* ---------- Buttons ---------- */
    actionBtn: {
        border: "none",
        borderRadius: "8px",
        backgroundColor: CRIMSON,
        padding: "8px 16px",
        fontSize: "13px",
        fontWeight: 600,
        color: "#ffffff",
        cursor: "pointer",
        fontFamily,
        whiteSpace: "nowrap",
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
    },
    outlineBtn: {
        border: `1px solid ${CRIMSON}`,
        borderRadius: "8px",
        backgroundColor: "#ffffff",
        padding: "8px 16px",
        fontSize: "13px",
        fontWeight: 600,
        color: CRIMSON,
        cursor: "pointer",
        fontFamily,
        whiteSpace: "nowrap",
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
    },

    /* ---------- Panel ---------- */
    panel: {
        borderRadius: "14px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#ffffff",
        boxShadow: "0 1px 3px rgba(17,17,17,0.04), 0 1px 2px rgba(17,17,17,0.03)",
        marginBottom: "24px",
    },
    panelHeader: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        borderBottom: `1px solid ${BORDER}`,
        padding: "16px 24px",
    },
    panelTitle: {
        fontSize: "16px",
        fontWeight: 700,
        color: CRIMSON,
        margin: 0,
    },
    panelBody: {
        padding: "24px",
    },

    /* ---------- Info grid ---------- */
    infoGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(2, 1fr)",
        gap: "20px",
    },
    infoLabel: {
        fontSize: "11px",
        fontWeight: 700,
        letterSpacing: "0.03em",
        color: MUTED,
        margin: "0 0 6px",
        textTransform: "uppercase",
    },
    infoValueBold: {
        fontSize: "17px",
        fontWeight: 700,
        color: INK,
        margin: 0,
    },
    infoText: {
        fontSize: "14px",
        fontWeight: 400,
        color: "#374151",
        margin: 0,
        lineHeight: 1.5,
    },

    /* ---------- Form fields ---------- */
    label: {
        fontSize: "13px",
        fontWeight: 600,
        color: INK,
        display: "block",
        marginBottom: "8px",
    },
    select: {
        width: "100%",
        boxSizing: "border-box",
        height: "42px",
        borderRadius: "10px",
        border: `1px solid ${BORDER}`,
        padding: "0 14px",
        fontSize: "14px",
        color: INK,
        outline: "none",
        backgroundColor: "#ffffff",
        fontFamily,
        cursor: "pointer",
    },
    dateInput: {
        width: "100%",
        boxSizing: "border-box",
        height: "42px",
        borderRadius: "10px",
        border: `1px solid ${BORDER}`,
        padding: "0 14px",
        fontSize: "14px",
        color: INK,
        outline: "none",
        backgroundColor: "#ffffff",
        fontFamily,
    },

    footerRow: {
        display: "flex",
        justifyContent: "flex-end",
        gap: "10px",
        marginTop: "8px",
    },
};

const CreateRFQ = () => {

    const navigate = useNavigate();

    const [purchaseRequests, setPurchaseRequests] = useState([]);
    const [selectedPR, setSelectedPR] = useState("");

    const [preview, setPreview] = useState(null);

    const [closingDate, setClosingDate] = useState("");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetchPurchaseRequests();
    }, []);

    const fetchPurchaseRequests = async () => {
        try {
            setLoading(true);
            const response =
                await getAvailablePurchaseRequests();
            setPurchaseRequests(response.data.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handlePurchaseRequestChange = async (prId) => {

        setSelectedPR(prId);

        if (!prId) {
            setPreview(null);
            return;
        }

        try {
            const response =
                await getRFQPreview(prId);
            setPreview(response.data.data);
            setClosingDate(
                response.data.data.suggested_closing_date
            );
        } catch (error) {
            console.error(error);
        }

    };

    const handleSubmit = async () => {

        if (!selectedPR) {
            alert("Please select a Purchase Request.");
            return;
        }

        if (!closingDate) {
            alert("Please select a closing date.");
            return;
        }

        try {
            setSaving(true);
            const response = await createRFQ(
                selectedPR,
                {
                    closing_date: closingDate,
                }
            );
            navigate(
                `/head/rfq/${response.data.data.id}`
            );
        } catch (error) {
            console.error(error);
            alert(
                error.response?.data?.message ||
                "Unable to create RFQ."
            );
        } finally {
            setSaving(false);
        }
    };

    return (

        <ProcurementHeadLayout>

            <div style={styles.page}>

                {/* Top bar */}
                <div style={styles.topBar}>

                    <div style={styles.topLeft}>

                        <button
                            type="button"
                            style={styles.backBtn}
                            onClick={() => navigate(-1)}
                            aria-label="Back"
                        >
                            <ArrowLeft size={16} color={CRIMSON} />
                        </button>

                        <div>
                            <h1 style={styles.pageTitle}>
                                Create Request for Quotation
                            </h1>
                            <p style={styles.pageSubtitle}>
                                Generate an RFQ from a BAC Recommended Purchase Request.
                            </p>
                        </div>

                    </div>

                </div>

                {loading ? (

                    <div style={{ textAlign: "center", padding: "60px 0" }}>
                        <div
                            className="spinner-border"
                            style={{ color: CRIMSON }}
                        />
                    </div>

                ) : (

                    <>

                        {/* Purchase Request selector */}
                        <div style={styles.panel}>

                            <div style={styles.panelHeader}>
                                <h2 style={styles.panelTitle}>Purchase Request</h2>
                            </div>

                            <div style={styles.panelBody}>

                                <label style={styles.label}>
                                    Select BAC Recommended Purchase Request
                                </label>

                                <select
                                    style={styles.select}
                                    value={selectedPR}
                                    onChange={(e) =>
                                        handlePurchaseRequestChange(
                                            e.target.value
                                        )
                                    }
                                >

                                    <option value="">
                                        -- Select Purchase Request --
                                    </option>

                                    {purchaseRequests.map((pr) => (

                                        <option
                                            key={pr.id}
                                            value={pr.id}
                                        >
                                            {pr.pr_number} • {pr.department_name}
                                        </option>

                                    ))}

                                </select>

                            </div>

                        </div>

                        {preview && (

                            <>

                                {/* Purchase Request Details */}
                                <div style={styles.panel}>

                                    <div style={styles.panelHeader}>
                                        <h2 style={styles.panelTitle}>
                                            Purchase Request Details
                                        </h2>
                                    </div>

                                    <div style={styles.panelBody}>

                                        <div style={styles.infoGrid}>

                                            <div>
                                                <p style={styles.infoLabel}>PR Number</p>
                                                <p style={styles.infoValueBold}>
                                                    {preview.pr_number}
                                                </p>
                                            </div>

                                            <div>
                                                <p style={styles.infoLabel}>Department</p>
                                                <p style={styles.infoValueBold}>
                                                    {preview.department_name}
                                                </p>
                                            </div>

                                            <div style={{ gridColumn: "1 / -1" }}>
                                                <p style={styles.infoLabel}>Purpose</p>
                                                <p style={styles.infoText}>
                                                    {preview.purpose}
                                                </p>
                                            </div>

                                            <div>
                                                <p style={styles.infoLabel}>Total Budget</p>
                                                <p style={styles.infoValueBold}>
                                                    ₱{Number(
                                                        preview.total_amount
                                                    ).toLocaleString()}
                                                </p>
                                            </div>

                                            <div>
                                                <p style={styles.infoLabel}>Procurement Items</p>
                                                <p style={styles.infoValueBold}>
                                                    {preview.item_count}
                                                </p>
                                            </div>

                                        </div>

                                    </div>

                                </div>

                                {/* Generated RFQ */}
                                <div style={styles.panel}>

                                    <div style={styles.panelHeader}>
                                        <h2 style={styles.panelTitle}>Generated RFQ</h2>
                                    </div>

                                    <div style={styles.panelBody}>

                                        <div style={styles.infoGrid}>

                                            <div>
                                                <p style={styles.infoLabel}>RFQ Number</p>
                                                <p style={styles.infoValueBold}>
                                                    {preview.rfq_number}
                                                </p>
                                            </div>

                                            <div>
                                                <p style={styles.infoLabel}>Title</p>
                                                <p style={styles.infoText}>
                                                    {preview.title}
                                                </p>
                                            </div>

                                            <div style={{ gridColumn: "1 / -1" }}>
                                                <p style={styles.infoLabel}>Description</p>
                                                <p style={styles.infoText}>
                                                    {preview.description}
                                                </p>
                                            </div>

                                        </div>

                                    </div>

                                </div>

                                {/* Quotation Submission */}
                                <div style={styles.panel}>

                                    <div style={styles.panelHeader}>
                                        <h2 style={styles.panelTitle}>
                                            Quotation Submission
                                        </h2>
                                    </div>

                                    <div style={styles.panelBody}>

                                        <label style={styles.label}>
                                            Closing Date
                                        </label>

                                        <input
                                            type="datetime-local"
                                            style={styles.dateInput}
                                            value={closingDate}
                                            onChange={(e) =>
                                                setClosingDate(e.target.value)
                                            }
                                        />

                                    </div>

                                </div>

                                <div style={styles.footerRow}>

                                    <button
                                        style={styles.outlineBtn}
                                        onClick={() => navigate(-1)}
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        style={{
                                            ...styles.actionBtn,
                                            opacity: saving ? 0.7 : 1,
                                            cursor: saving ? "default" : "pointer",
                                        }}
                                        onClick={handleSubmit}
                                        disabled={saving}
                                    >
                                        {saving ? (

                                            <>
                                                <span
                                                    className="spinner-border spinner-border-sm"
                                                    style={{ width: "13px", height: "13px" }}
                                                />
                                                Creating...
                                            </>

                                        ) : (

                                            <>
                                                <PlusCircle size={13} />
                                                Create RFQ
                                            </>

                                        )}
                                    </button>

                                </div>

                            </>

                        )}

                    </>

                )}

            </div>

        </ProcurementHeadLayout>

    );

};

export default CreateRFQ;