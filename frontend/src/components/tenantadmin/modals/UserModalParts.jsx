import { useState } from "react";
import { Modal } from "react-bootstrap";
import { X } from "lucide-react";

/* ---------- Design tokens (same as EditProfileModal) ---------- */

export const CRIMSON = "var(--brand-primary)";
export const CRIMSON_DARK = "var(--brand-primary-hover)";
export const BORDER = "#e8e6e1";
export const MUTED = "#6b7280";
export const INK = "#1a1a1a";

export const fontFamily =
    "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";

/* ---------- Shared styles ---------- */

export const inputStyle = {
    height: "38px",
    borderRadius: "8px",
    border: `1px solid ${BORDER}`,
    padding: "0 10px",
    fontSize: "14px",
    color: INK,
    backgroundColor: "#fff",
    outline: "none",
    fontFamily,
    width: "100%",
    boxSizing: "border-box",
};

export const disabledInputStyle = {
    ...inputStyle,
    backgroundColor: "#f6f5f2",
    color: MUTED,
    cursor: "not-allowed",
};

export const readOnlyValueStyle = {
    ...inputStyle,
    display: "flex",
    alignItems: "center",
    backgroundColor: "#f6f5f2",
    color: INK,
    fontWeight: 600,
    wordBreak: "break-word",
};

export const outlineButtonStyle = {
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
};

export const solidButtonStyle = (disabled = false) => ({
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    minWidth: "140px",
    height: "40px",
    borderRadius: "8px",
    border: "none",
    backgroundColor: disabled ? "var(--brand-primary-soft)" : CRIMSON,
    fontSize: "14px",
    fontWeight: 600,
    color: disabled ? "var(--text-muted)" : "var(--brand-primary-foreground)",
    cursor: disabled ? "not-allowed" : "pointer",
    fontFamily,
    transition: "background 0.15s",
    padding: "0 16px",
});

/* ---------- Components ---------- */

export const HoverButton = ({
    style,
    variant = "outline",
    children,
    type = "button",
    ...props
}) => {
    const [hover, setHover] = useState(false);
    const active = hover && !props.disabled;

    const hoverStyle =
        variant === "solid"
            ? { backgroundColor: active ? CRIMSON_DARK : style.backgroundColor }
            : { backgroundColor: active ? "#f4f4f4" : style.backgroundColor, border: style.border };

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

export const SectionLabel = ({ children }) => (
    <div
        style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            margin: "18px 0 12px",
        }}
    >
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

export const FormGroup = ({ label, children, fullWidth }) => (
    <div
        style={{
            display: "flex",
            flexDirection: "column",
            gap: "5px",
            gridColumn: fullWidth ? "1 / -1" : undefined,
        }}
    >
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
        {children}
    </div>
);

export const gridStyle = {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "12px 14px",
};

export const StatusPill = ({ active }) => (
    <span
        style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "5px",
            fontSize: "11px",
            fontWeight: 600,
            whiteSpace: "nowrap",
            color: active ? "#145c30" : "#7a1620",
            backgroundColor: active ? "#dcf0e3" : "#fdf0f1",
            border: `1px solid ${active ? "#a3d4b5" : "#e3b3b8"}`,
            borderRadius: "20px",
            padding: "3px 10px",
        }}
    >
        <span
            style={{
                width: "6px",
                height: "6px",
                borderRadius: "50%",
                backgroundColor: "currentColor",
            }}
        />
        {active ? "Active" : "Inactive"}
    </span>
);

export const getInitials = (user) =>
    `${(user?.first_name || "").trim().charAt(0)}${(user?.last_name || "")
        .trim()
        .charAt(0)}`.toUpperCase() || "-";

export const getFullName = (user) =>
    `${user?.first_name || ""} ${user?.last_name || ""}`.trim();

export const formatRole = (role) => {
    if (!role) return "-";
    return role
        .replaceAll("_", " ")
        .toLowerCase()
        .replace(/\b\w/g, (char) => char.toUpperCase());
};

export const formatDate = (date) => {
    if (!date) return "-";
    return new Date(date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
};

export const UserSummaryCard = ({ user }) => (
    <div
        style={{
            display: "flex",
            alignItems: "center",
            gap: "20px",
            padding: "16px 20px",
            backgroundColor: "#fff",
            borderRadius: "12px",
            border: `0.5px solid ${BORDER}`,
            marginBottom: "4px",
        }}
    >
        <div
            style={{
                width: "56px",
                height: "56px",
                borderRadius: "12px",
                backgroundColor: "#fdf0f1",
                border: "2px solid #eee",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
            }}
        >
            <span style={{ fontSize: "20px", fontWeight: 700, color: CRIMSON }}>
                {getInitials(user)}
            </span>
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ margin: 0, fontSize: "15px", fontWeight: 700, color: INK }}>
                {getFullName(user) || user?.username || "Unnamed User"}
            </p>
            <p style={{ margin: "2px 0 0", fontSize: "13px", color: MUTED }}>
                @{user?.username || "-"}
            </p>
        </div>

        <StatusPill active={!!user?.is_active} />
    </div>
);

/**
 * Shared modal frame: same header, divider, scrolling body and footer
 * as EditProfileModal.
 */
export const ModalShell = ({
    title,
    icon,
    onClose,
    closeDisabled = false,
    compact = false,
    children,
    footer,
}) => (
    <Modal
        show
        onHide={closeDisabled ? undefined : onClose}
        centered
        dialogClassName={compact ? undefined : "edit-profile-modal"}
        backdrop="static"
    >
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
                    {icon}
                    {title}
                </h2>

                <button
                    type="button"
                    onClick={onClose}
                    disabled={closeDisabled}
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
                {children}
            </div>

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
                {footer}
            </div>
        </div>
    </Modal>
);
