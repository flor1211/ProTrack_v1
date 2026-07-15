import { useState } from "react"
import { Modal } from "bootstrap"
import { X } from "lucide-react"

const CRIMSON = "#7a1620";
const CRIMSON_DARK = "#5e1018";
const INK = "#1a1a1a";
const MUTED = "#6b7280";
const BORDER = "#e8e6e1";

const fontFamily =
    "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";

const styles = {
    modalContent: {
        borderRadius: "16px",
        border: "none",
        padding: "24px",
        boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
        fontFamily,
    },
    header: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "20px",
        border: "none",
        padding: 0,
    },
    title: {
        margin: 0,
        fontSize: "17px",
        fontWeight: 700,
        color: CRIMSON,
    },
    closeBtn: {
        background: "none",
        border: "none",
        cursor: "pointer",
        color: MUTED,
        padding: "4px",
        borderRadius: "6px",
        display: "flex",
    },
    divider: {
        height: "0.5px",
        backgroundColor: BORDER,
        margin: "0 0 14px",
    },
    body: {
        padding: 0,
    },
    field: {
        marginBottom: "14px",
    },
    label: {
        display: "block",
        fontSize: "11px",
        fontWeight: 700,
        letterSpacing: "0.05em",
        color: MUTED,
        marginBottom: "6px",
        textTransform: "uppercase",
    },
    input: {
        width: "100%",
        height: "38px",
        borderRadius: "8px",
        border: `1px solid ${BORDER}`,
        padding: "0 10px",
        fontSize: "14px",
        color: INK,
        outline: "none",
        fontFamily,
        boxSizing: "border-box",
    },
    infoBox: {
        backgroundColor: "#e6f1fb",
        border: "1px solid #b5d4f4",
        borderRadius: "8px",
        padding: "10px 12px",
        fontSize: "12.5px",
        color: "#0c447c",
        lineHeight: 1.5,
    },
    footer: {
        display: "flex",
        gap: "10px",
        justifyContent: "flex-end",
        alignItems: "center",
        marginTop: "18px",
        border: "none",
        padding: 0,
    },
    cancelBtn: {
        minWidth: "110px",
        height: "40px",
        borderRadius: "8px",
        border: `1px solid ${BORDER}`,
        backgroundColor: "#ffffff",
        fontSize: "14px",
        fontWeight: 600,
        color: INK,
        cursor: "pointer",
        fontFamily,
        padding: "0 16px",
    },
    sendBtn: {
        minWidth: "150px",
        height: "40px",
        borderRadius: "8px",
        border: "none",
        backgroundColor: CRIMSON,
        fontSize: "14px",
        fontWeight: 600,
        color: "#ffffff",
        cursor: "pointer",
        fontFamily,
        padding: "0 16px",
    },
};

const HoverButton = ({ style, variant = "outline", children, type = "button", ...props }) => {
    const [hover, setHover] = useState(false);
    const hoverStyle = variant === "solid"
        ? { backgroundColor: hover ? CRIMSON_DARK : style.backgroundColor }
        : { backgroundColor: hover ? "#f4f4f4" : style.backgroundColor, border: style.border };

    return (
        <button
            type={type}
            style={{ ...style, ...hoverStyle }}
            onMouseEnter={() => setHover(true)}
            onMouseLeave={() => setHover(false)}
            {...props}
        >
            {children}
        </button>
    );
};

const InviteSupplierModal = ({ onSubmit }) => {

    const [form, setForm] = useState({

        company_name: "",
        contact_person: "",
        email: ""

    });

    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {

        setForm({

            ...form,
            [e.target.name]: e.target.value

        });

    };

    const handleSubmit = async () => {

        setLoading(true);

        try {

            await onSubmit(form);

            const modalElement =
                document.getElementById(
                    "inviteSupplierModal"
                );

            let modal =
                Modal.getInstance(
                    modalElement
                );

            if (!modal) {

                modal =
                    new Modal(
                        modalElement
                    );
            }

            modal.hide();

            document.body.classList.remove(
                "modal-open"
            );

            document.body.style.overflow =
                "";

            document.body.style.paddingRight =
                "";

            document
                .querySelectorAll(
                    ".modal-backdrop"
                )
                .forEach(
                    backdrop =>
                        backdrop.remove()
                );

            setForm({
                company_name: "",
                contact_person: "",
                email: ""
            });

        } finally {

            setLoading(false);

        }

    };

    return (

        <div
            className="modal fade"
            id="inviteSupplierModal"
            tabIndex="-1"
        >

            <div className="modal-dialog">

                <div className="modal-content" style={styles.modalContent}>

                    <div className="modal-header" style={styles.header}>

                        <h2 style={styles.title}>
                            Invite Supplier
                        </h2>

                        <button
                            type="button"
                            style={styles.closeBtn}
                            data-bs-dismiss="modal"
                        >
                            <X size={18} />
                        </button>

                    </div>

                    <div style={styles.divider} />

                    <div className="modal-body" style={styles.body}>

                        <div style={styles.field}>

                            <label style={styles.label}>
                                Company Name
                            </label>

                            <input
                                type="text"
                                name="company_name"
                                style={styles.input}
                                placeholder="e.g. Acme Trading Corporation"
                                value={form.company_name}
                                onChange={handleChange}
                            />

                        </div>

                        <div style={styles.field}>

                            <label style={styles.label}>
                                Contact Person
                            </label>

                            <input
                                type="text"
                                name="contact_person"
                                style={styles.input}
                                placeholder="e.g. Juan Dela Cruz"
                                value={form.contact_person}
                                onChange={handleChange}
                            />

                        </div>

                        <div style={{ ...styles.field, marginBottom: "16px" }}>

                            <label style={styles.label}>
                                Email Address
                            </label>

                            <input
                                type="email"
                                name="email"
                                style={styles.input}
                                placeholder="e.g. contact@company.com"
                                value={form.email}
                                onChange={handleChange}
                            />

                        </div>

                        <div style={styles.infoBox}>
                            The supplier will receive an email invitation to
                            complete their profile and submit accreditation
                            documents.
                        </div>

                    </div>

                    <div className="modal-footer" style={styles.footer}>

                        <HoverButton
                            type="button"
                            style={styles.cancelBtn}
                            variant="outline"
                            data-bs-dismiss="modal"
                        >
                            Cancel
                        </HoverButton>

                        <HoverButton
                            type="button"
                            style={{
                                ...styles.sendBtn,
                                backgroundColor: loading ? "#c9a0a4" : CRIMSON,
                                cursor: loading ? "not-allowed" : "pointer",
                            }}
                            variant="solid"
                            onClick={handleSubmit}
                            disabled={loading}
                        >
                            {
                                loading
                                    ? "Sending..."
                                    : "Send Invitation"
                            }
                        </HoverButton>

                    </div>

                </div>

            </div>

        </div>

    );

};

export default InviteSupplierModal;