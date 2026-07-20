import { useEffect, useRef, useState } from "react";
import { Modal } from "bootstrap";
import { X, History, Download } from "lucide-react";

const CRIMSON = "#7a1620";
const CRIMSON_DARK = "#5e1018";
const BORDER = "#e8e6e1";
const MUTED = "#6b7280";
const INK = "#1a1a1a";
const fontFamily =
    "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";

const ACTION_COLORS = {
    create: { bg: "#DCF3E6", fg: "#1B7A4D" },
    update: { bg: "#DAEEFB", fg: "#1E6FA6" },
    login: { bg: "#FBEEC7", fg: "#8A6D1F" },
    deactivate: { bg: "#F9DCE1", fg: "#B02A5B" },
};

const HoverButton = ({ style, variant = "outline", children, type = "button", ...props }) => {
    const [hover, setHover] = useState(false);
    const hoverStyle =
        variant === "solid"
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

const SectionLabel = ({ children }) => (
    <div style={{ display: "flex", alignItems: "center", gap: "8px", margin: "18px 0 12px" }}>
        <span
            style={{
                fontSize: "11px",
                fontWeight: 700,
                letterSpacing: "0.05em",
                color: CRIMSON,
                textTransform: "uppercase",
            }}
        >
            {children}
        </span>
        <div style={{ flex: 1, height: "0.5px", backgroundColor: BORDER }} />
    </div>
);

const ReadField = ({ label, value, mono }) => (
    <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
        <label
            style={{
                fontSize: "11px",
                fontWeight: 700,
                letterSpacing: "0.05em",
                color: MUTED,
                textTransform: "uppercase",
            }}
        >
            {label}
        </label>
        <div
            style={{
                height: "38px",
                display: "flex",
                alignItems: "center",
                borderRadius: "8px",
                border: `1px solid ${BORDER}`,
                padding: "0 10px",
                fontSize: "14px",
                color: MUTED,
                backgroundColor: "#f6f5f2",
                fontFamily: mono ? "monospace" : fontFamily,
                boxSizing: "border-box",
            }}
        >
            {value}
        </div>
    </div>
);

const JsonBlock = ({ value }) => {
    if (value === null || value === undefined) {
        return (
            <div
                style={{
                    background: "#F8F5F0",
                    border: `1px solid ${BORDER}`,
                    borderRadius: 8,
                    padding: "14px 16px",
                    color: MUTED,
                    fontFamily: "monospace",
                    fontSize: 13.5,
                    fontStyle: "italic",
                }}
            >
                — Record did not exist —
            </div>
        );
    }

    const entries = Object.entries(value);

    return (
        <div
            style={{
                background: "#F8F5F0",
                border: `1px solid ${BORDER}`,
                borderRadius: 8,
                padding: "14px 16px",
                fontFamily: "monospace",
                fontSize: 13.5,
                lineHeight: 1.7,
            }}
        >
            <div>{"{"}</div>
            {entries.map(([key, val], i) => {
                let display;
                let color = "#B26B00";
                if (typeof val === "string") {
                    display = `"${val}"`;
                } else if (typeof val === "boolean") {
                    display = String(val);
                    color = "#1E6FA6";
                } else {
                    display = String(val);
                    color = "#1B7A4D";
                }
                return (
                    <div key={key} style={{ paddingLeft: 16 }}>
                        <span style={{ color: CRIMSON }}>"{key}"</span>
                        <span style={{ color: "#495057" }}>: </span>
                        <span style={{ color }}>{display}</span>
                        {i < entries.length - 1 && <span style={{ color: "#495057" }}>,</span>}
                    </div>
                );
            })}
            <div>{"}"}</div>
        </div>
    );
};

/**
 * AuditLogsModal
 *
 * Props:
 * - open: boolean - whether modal should be visible
 * - event: the audit event object to display
 * - onClose: () => void
 */
const AuditLogsModal = ({ open, event, onClose }) => {
    const bsModalRef = useRef(null);

    useEffect(() => {
        const modalElement = document.getElementById("auditLogModal");
        if (!modalElement) return;

        let modal = Modal.getInstance(modalElement);
        if (!modal) {
            modal = new Modal(modalElement, { backdrop: true });
        }
        bsModalRef.current = modal;

        const handleHidden = () => {
            if (onClose) onClose();
        };

        modalElement.addEventListener("hidden.bs.modal", handleHidden);

        if (open) {
            modal.show();
        } else {
            modal.hide();
        }

        return () => {
            modalElement.removeEventListener("hidden.bs.modal", handleHidden);
        };
    }, [open, onClose]);

    if (!event) return null;

    const prettyDate = new Date(event.date + "T00:00:00").toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
    });

    const actionColor = ACTION_COLORS[event.action] || { bg: "#eee", fg: "#333" };

    return (
        <div className="modal fade" id="auditLogModal" tabIndex="-1">
            <style>{`
                #auditLogModal .modal-dialog {
                    max-width: 660px;
                    margin: 1.75rem auto;
                }
                #auditLogModal .modal-body::-webkit-scrollbar { width: 0; height: 0; display: none; }
            `}</style>
            <div className="modal-dialog">
                <div
                    className="modal-content"
                    style={{
                        fontFamily,
                        borderRadius: "16px",
                        border: "none",
                        boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
                        maxHeight: "90vh",
                        display: "flex",
                        flexDirection: "column",
                        overflow: "hidden",
                    }}
                >
                    {/* Header */}
                    <div
                        style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            padding: "24px 28px 0",
                            flexShrink: 0,
                        }}
                    >
                        <h2
                            style={{
                                margin: 0,
                                fontSize: "17px",
                                fontWeight: 700,
                                color: CRIMSON,
                                display: "flex",
                                alignItems: "center",
                                gap: "8px",
                            }}
                        >
                            <History size={16} />
                            Audit Log Detail
                        </h2>
                        <button
                            data-bs-dismiss="modal"
                            style={{
                                background: "none",
                                border: "none",
                                cursor: "pointer",
                                color: MUTED,
                                padding: "4px",
                                borderRadius: "6px",
                                display: "flex",
                            }}
                        >
                            <X size={18} />
                        </button>
                    </div>
                    <div
                        style={{
                            height: "0.5px",
                            backgroundColor: BORDER,
                            margin: "18px 28px 0",
                            flexShrink: 0,
                        }}
                    />

                    {/* Scrollable body — capped so it never occupies the whole screen */}
                    <div
                        className="modal-body"
                        style={{
                            padding: "18px 28px 0",
                            overflowY: "auto",
                            flex: 1,
                            scrollbarWidth: "none",
                            msOverflowStyle: "none",
                        }}
                    >
                        {/* Summary strip */}
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "10px",
                                flexWrap: "wrap",
                                padding: "16px 20px",
                                backgroundColor: "#fff",
                                borderRadius: "12px",
                                border: `0.5px solid ${BORDER}`,
                                marginBottom: "4px",
                            }}
                        >
                            <span
                                style={{
                                    background: actionColor.bg,
                                    color: actionColor.fg,
                                    borderRadius: 999,
                                    padding: "5px 14px",
                                    fontSize: 13,
                                    fontWeight: 700,
                                    fontFamily: "monospace",
                                }}
                            >
                                {event.action}
                            </span>
                            <span
                                style={{
                                    border: `1px solid ${BORDER}`,
                                    borderRadius: 6,
                                    padding: "5px 12px",
                                    fontSize: 13,
                                    fontWeight: 600,
                                    color: INK,
                                }}
                            >
                                Module: {event.module}
                            </span>
                            <span
                                style={{
                                    border: `1px solid ${BORDER}`,
                                    borderRadius: 6,
                                    padding: "5px 12px",
                                    fontSize: 13,
                                    fontFamily: "monospace",
                                    fontWeight: 600,
                                    color: CRIMSON,
                                }}
                            >
                                Record: {event.record}
                            </span>
                            <span style={{ marginLeft: "auto", fontSize: 13, color: MUTED }}>
                                {prettyDate} · {event.time}
                            </span>
                        </div>

                        {/* Event information */}
                        <SectionLabel>Event Information</SectionLabel>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px 14px" }}>
                            <ReadField label="Performed By" value={event.userFull} />
                            <ReadField label="IP Address" value={event.ip} mono />
                            <ReadField label="Timestamp" value={`${event.date}  ${event.time}  UTC+8`} mono />
                            <ReadField label="Record" value={event.record} mono />
                        </div>

                        {/* Before state */}
                        <SectionLabel>Before (Previous State)</SectionLabel>
                        <JsonBlock value={event.before} />

                        {/* After state */}
                        <SectionLabel>After (New State)</SectionLabel>
                        <JsonBlock value={event.after} />
                    </div>

                    {/* Footer */}
                    <div
                        className="modal-footer"
                        style={{
                            display: "flex",
                            gap: "10px",
                            justifyContent: "flex-end",
                            alignItems: "center",
                            margin: "20px 28px 24px",
                            paddingTop: "16px",
                            borderTop: `0.5px solid ${BORDER}`,
                            flexShrink: 0,
                        }}
                    >
                        <HoverButton
                            style={{
                                minWidth: "110px",
                                height: "40px",
                                borderRadius: "8px",
                                border: `1px solid ${BORDER}`,
                                backgroundColor: "#fff",
                                fontSize: "14px",
                                fontWeight: 600,
                                color: INK,
                                cursor: "pointer",
                                fontFamily,
                                padding: "0 16px",
                            }}
                            variant="outline"
                            data-bs-dismiss="modal"
                        >
                            Cancel
                        </HoverButton>
                        <HoverButton
                            style={{
                                display: "inline-flex",
                                alignItems: "center",
                                justifyContent: "center",
                                gap: "8px",
                                minWidth: "170px",
                                height: "40px",
                                borderRadius: "8px",
                                border: "none",
                                backgroundColor: CRIMSON,
                                fontSize: "14px",
                                fontWeight: 600,
                                color: "#fff",
                                cursor: "pointer",
                                fontFamily,
                            }}
                            variant="solid"
                        >
                            <Download size={15} />
                            Export This Entry
                        </HoverButton>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AuditLogsModal;