import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

import { useAlert } from "../../../contexts/useAlert";

import { addPPMPItem, updatePPMPItem } from "../../../services/planningService";

const CRIMSON = "#7a1620";
const CRIMSON_DARK = "#5e1018";
const BORDER = "#e8e6e1";
const MUTED = "#6b7280";
const INK = "#1a1a1a";
const fontFamily = "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";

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

const Spinner = ({ size = 14, color = "#fff", thickness = 2 }) => (
    <div
        style={{
            width: size,
            height: size,
            borderRadius: "50%",
            border: `${thickness}px solid ${color}33`,
            borderTopColor: color,
            animation: "protrackSpin 0.7s linear infinite",
            flexShrink: 0,
        }}
    />
);

const fieldLabelStyle = {
    display: "block",
    fontSize: "11px",
    fontWeight: 700,
    letterSpacing: "0.05em",
    color: MUTED,
    marginBottom: "6px",
    textTransform: "uppercase",
};

const inputStyle = {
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
};

export default function PPMPItemModal({ show, onClose, onSuccess, ppmpId, item }) {
    const isEdit = !!item;

    const { showAlert } = useAlert();

    const [formData, setFormData] = useState({
        item_name: "",
        description: "",
        quantity: "",
        unit: "",
        estimated_cost: "",
    });

    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!show) return;

        if (item) {
            setFormData({
                item_name: item.item_name,
                description: item.description,
                quantity: item.quantity,
                unit: item.unit,
                estimated_cost: item.estimated_cost,
            });
        } else {
            setFormData(emptyForm);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [show, item]);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setLoading(true);

        try {
            if (isEdit) {
                await updatePPMPItem(item.id, formData);
                showAlert({
                    type: "success",
                    title: "Success",
                    message: "PPMP item updated successfully."
                })
            } else {
                await addPPMPItem(ppmpId, formData);
                showAlert({
                    type: "success",
                    title: "Success",
                    message: "PPMP item added successfully."
                })
            }

            onSuccess();
            onClose();
        } catch (err) {
            console.error(err);
            showAlert({
                type: "failed",
                title: "An error occured",
                message: err.response?.data?.message || "Failed to update item. Please try again."
            })
        } finally {
            setLoading(false);
        }
    };

    if (!show) return null;

    const emptyForm = {
        item_name: "",
        description: "",
        quantity: "",
        unit: "",
        estimated_cost: "",
    };

    const modal = (
        <div
            style={{
                position: "fixed",
                inset: 0,
                zIndex: 9999,
                backgroundColor: "rgba(0,0,0,0.45)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily,
                padding: "16px",
            }}
            onClick={(e) => e.target === e.currentTarget && !loading && onClose()}
        >
            <style>
                {`@keyframes protrackSpin { to { transform: rotate(360deg); } }`}
            </style>

            <div
                style={{
                    backgroundColor: "#fff",
                    borderRadius: "16px",
                    width: "100%",
                    maxWidth: "560px",
                    boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
                    maxHeight: "90vh",
                    display: "flex",
                    flexDirection: "column",
                }}
            >
                <form
                    onSubmit={handleSubmit}
                    style={{ display: "flex", flexDirection: "column", minHeight: 0 }}
                >
                    {/* Header */}
                    <div style={{ padding: "24px 24px 0" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                            <h2 style={{ margin: 0, fontSize: "17px", fontWeight: 700, color: CRIMSON }}>
                                {isEdit ? "Edit Item" : "Add Item"}
                            </h2>
                            <button
                                type="button"
                                onClick={onClose}
                                disabled={loading}
                                style={{
                                    background: "none",
                                    border: "none",
                                    cursor: loading ? "not-allowed" : "pointer",
                                    color: MUTED,
                                    padding: "4px",
                                    borderRadius: "6px",
                                    display: "flex",
                                    opacity: loading ? 0.6 : 1,
                                }}
                            >
                                <X size={18} />
                            </button>
                        </div>
                        <div style={{ height: "0.5px", backgroundColor: BORDER }} />
                    </div>

                    {/* Body */}
                    <div style={{ padding: "20px 24px", overflowY: "auto" }}>
                        <div style={{ display: "flex", gap: "14px", marginBottom: "14px" }}>
                            <div style={{ flex: 1 }}>
                                <label style={fieldLabelStyle}>Item Name</label>
                                <input
                                    style={inputStyle}
                                    name="item_name"
                                    value={formData.item_name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div style={{ flex: 1 }}>
                                <label style={fieldLabelStyle}>Unit</label>
                                <input
                                    style={inputStyle}
                                    name="unit"
                                    value={formData.unit}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>

                        <div style={{ marginBottom: "14px" }}>
                            <label style={fieldLabelStyle}>Description</label>
                            <textarea
                                style={{
                                    ...inputStyle,
                                    height: "auto",
                                    minHeight: "80px",
                                    padding: "10px",
                                    resize: "vertical",
                                }}
                                rows="3"
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                            />
                        </div>

                        <div style={{ display: "flex", gap: "14px" }}>
                            <div style={{ flex: 1 }}>
                                <label style={fieldLabelStyle}>Quantity</label>
                                <input
                                    type="number"
                                    style={inputStyle}
                                    name="quantity"
                                    value={formData.quantity}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div style={{ flex: 1 }}>
                                <label style={fieldLabelStyle}>Estimated Cost</label>
                                <input
                                    type="number"
                                    style={inputStyle}
                                    name="estimated_cost"
                                    value={formData.estimated_cost}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    {/* Footer */}
                    <div style={{ padding: "0 24px 24px" }}>
                        <div style={{ height: "0.5px", backgroundColor: BORDER, margin: "0 0 18px" }} />
                        <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
                            <HoverButton
                                type="button"
                                style={{
                                    minWidth: "100px",
                                    height: "40px",
                                    borderRadius: "8px",
                                    border: `1px solid ${BORDER}`,
                                    backgroundColor: "#fff",
                                    fontSize: "14px",
                                    fontWeight: 600,
                                    color: INK,
                                    cursor: loading ? "not-allowed" : "pointer",
                                    fontFamily,
                                    padding: "0 16px",
                                    opacity: loading ? 0.6 : 1,
                                }}
                                variant="outline"
                                onClick={onClose}
                                disabled={loading}
                            >
                                Cancel
                            </HoverButton>

                            <HoverButton
                                type="submit"
                                style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    gap: "8px",
                                    minWidth: "110px",
                                    height: "40px",
                                    borderRadius: "8px",
                                    border: "none",
                                    backgroundColor: loading ? "#c9a0a4" : CRIMSON,
                                    fontSize: "14px",
                                    fontWeight: 600,
                                    color: "#fff",
                                    cursor: loading ? "not-allowed" : "pointer",
                                    fontFamily,
                                    padding: "0 16px",
                                }}
                                variant="solid"
                                disabled={loading}
                            >
                                {loading && <Spinner />}
                                {loading ? "Saving..." : "Save"}
                            </HoverButton>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );

    return createPortal(modal, document.body);
}