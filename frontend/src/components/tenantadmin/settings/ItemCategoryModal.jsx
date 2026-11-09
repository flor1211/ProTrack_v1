import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

const CRIMSON = "var(--brand-primary)";
const CRIMSON_DARK = "var(--brand-primary-hover)";
const CRIMSON_LIGHT = "var(--brand-primary-soft)";

const BORDER = "#E8E1DF";
const MUTED = "#77706D";
const INK = "#292322";
const WHITE = "#FFFFFF";

const fontFamily =
    "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";

const ItemCategoryModal = ({
    show,
    category,
    procurementCategories,
    onClose,
    onSave,
}) => {
    const [form, setForm] = useState({
        procurement_category: "",
        name: "",
        description: "",
        active: true,
    });

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!show) {
            return;
        }

        if (category) {
            setForm({
                procurement_category:
                    category.procurement_category || "",
                name: category.name || "",
                description: category.description || "",
                active:
                    category.active !== undefined
                        ? category.active
                        : true,
            });
        } else {
            setForm({
                procurement_category: "",
                name: "",
                description: "",
                active: true,
            });
        }

        setError("");
    }, [show, category]);

    const handleChange = (event) => {
        const {
            name,
            value,
            type,
            checked,
        } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]:
                type === "checkbox"
                    ? checked
                    : value,
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError("");

        const name = form.name.trim();
        const description = form.description.trim();

        if (!form.procurement_category) {
            setError(
                "Please select a procurement category."
            );
            return;
        }

        if (!name) {
            setError(
                "Item category name cannot be empty."
            );
            return;
        }

        try {
            setSaving(true);

            await onSave({
                procurement_category:
                    form.procurement_category,
                name,
                description,
                active: form.active,
            });

        } catch (err) {
            console.error(
                "Failed to save item category:",
                err
            );

            setError(
                err?.response?.data?.message ||
                err?.message ||
                "Unable to save item category."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleClose = () => {
        if (saving) {
            return;
        }

        setError("");
        onClose();
    };

    if (!show) {
        return null;
    }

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
                padding: "16px",
                fontFamily,
            }}
            onClick={(event) => {
                if (
                    event.target === event.currentTarget &&
                    !saving
                ) {
                    handleClose();
                }
            }}
        >
            <div
                style={{
                    width: "100%",
                    maxWidth: "560px",
                    backgroundColor: WHITE,
                    borderRadius: "14px",
                    boxShadow:
                        "0 20px 60px rgba(0,0,0,0.15)",
                    overflow: "hidden",
                }}
            >
                <form onSubmit={handleSubmit}>
                    {/* Header */}
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            padding: "20px 24px",
                            borderBottom:
                                `1px solid ${BORDER}`,
                        }}
                    >
                        <div>
                            <div
                                style={{
                                    color: INK,
                                    fontSize: "17px",
                                    fontWeight: 700,
                                }}
                            >
                                {category
                                    ? "Edit Item Category"
                                    : "Add Item Category"}
                            </div>

                            <div
                                style={{
                                    marginTop: "4px",
                                    color: MUTED,
                                    fontSize: "12.5px",
                                }}
                            >
                                Configure an item category
                                under a procurement category.
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={handleClose}
                            disabled={saving}
                            style={{
                                width: "34px",
                                height: "34px",
                                border: "none",
                                borderRadius: "7px",
                                background:
                                    "transparent",
                                color: MUTED,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                cursor: saving
                                    ? "not-allowed"
                                    : "pointer",
                            }}
                        >
                            <X size={18} />
                        </button>
                    </div>

                    {/* Body */}
                    <div
                        style={{
                            padding: "22px 24px",
                        }}
                    >
                        {error && (
                            <div
                                style={{
                                    marginBottom: "16px",
                                    padding: "11px 13px",
                                    borderRadius: "8px",
                                    background:
                                        "#FFF1F1",
                                    border:
                                        "1px solid #F1CACA",
                                    color: "#9B2020",
                                    fontSize: "13px",
                                }}
                            >
                                {error}
                            </div>
                        )}

                        {/* Procurement Category */}
                        <div
                            style={{
                                marginBottom: "16px",
                            }}
                        >
                            <label
                                style={{
                                    display: "block",
                                    marginBottom: "7px",
                                    color: INK,
                                    fontSize: "13px",
                                    fontWeight: 600,
                                }}
                            >
                                Procurement Category{" "}
                                <span
                                    style={{
                                        color: "#B42318",
                                    }}
                                >
                                    *
                                </span>
                            </label>

                            <select
                                name="procurement_category"
                                value={
                                    form.procurement_category
                                }
                                onChange={handleChange}
                                disabled={saving}
                                style={{
                                    width: "100%",
                                    height: "42px",
                                    padding: "0 12px",
                                    border:
                                        `1px solid ${BORDER}`,
                                    borderRadius: "8px",
                                    background:
                                        WHITE,
                                    color: INK,
                                    fontSize: "13px",
                                    outline: "none",
                                }}
                            >
                                <option value="">
                                    Select procurement category
                                </option>

                                {procurementCategories.map(
                                    (item) => (
                                        <option
                                            key={item.id}
                                            value={item.id}
                                        >
                                            {item.name}
                                        </option>
                                    )
                                )}
                            </select>
                        </div>

                        {/* Item Category Name */}
                        <div
                            style={{
                                marginBottom: "16px",
                            }}
                        >
                            <label
                                style={{
                                    display: "block",
                                    marginBottom: "7px",
                                    color: INK,
                                    fontSize: "13px",
                                    fontWeight: 600,
                                }}
                            >
                                Item Category{" "}
                                <span
                                    style={{
                                        color: "#B42318",
                                    }}
                                >
                                    *
                                </span>
                            </label>

                            <input
                                type="text"
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                disabled={saving}
                                placeholder="e.g. Equipment"
                                style={{
                                    width: "100%",
                                    height: "42px",
                                    padding: "0 12px",
                                    border:
                                        `1px solid ${BORDER}`,
                                    borderRadius: "8px",
                                    color: INK,
                                    fontSize: "13px",
                                    outline: "none",
                                    boxSizing: "border-box",
                                }}
                            />
                        </div>

                        {/* Description */}
                        <div
                            style={{
                                marginBottom: "16px",
                            }}
                        >
                            <label
                                style={{
                                    display: "block",
                                    marginBottom: "7px",
                                    color: INK,
                                    fontSize: "13px",
                                    fontWeight: 600,
                                }}
                            >
                                Description
                            </label>

                            <textarea
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                disabled={saving}
                                rows={4}
                                placeholder="Brief description of this item category"
                                style={{
                                    width: "100%",
                                    padding: "11px 12px",
                                    border:
                                        `1px solid ${BORDER}`,
                                    borderRadius: "8px",
                                    color: INK,
                                    fontSize: "13px",
                                    resize: "vertical",
                                    outline: "none",
                                    boxSizing: "border-box",
                                    fontFamily,
                                }}
                            />
                        </div>

                        {/* Active */}
                        <label
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "9px",
                                color: INK,
                                fontSize: "13px",
                                fontWeight: 600,
                                cursor: saving
                                    ? "default"
                                    : "pointer",
                            }}
                        >
                            <input
                                type="checkbox"
                                name="active"
                                checked={form.active}
                                onChange={handleChange}
                                disabled={saving}
                            />
                            Active
                        </label>
                    </div>

                    {/* Footer */}
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "flex-end",
                            gap: "9px",
                            padding: "0 24px 22px",
                        }}
                    >
                        <button
                            type="button"
                            onClick={handleClose}
                            disabled={saving}
                            style={{
                                height: "38px",
                                padding: "0 16px",
                                border:
                                    `1px solid ${BORDER}`,
                                borderRadius: "8px",
                                background: WHITE,
                                color: MUTED,
                                fontSize: "13px",
                                fontWeight: 600,
                                cursor: saving
                                    ? "not-allowed"
                                    : "pointer",
                            }}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={saving}
                            style={{
                                height: "38px",
                                padding: "0 18px",
                                border: "none",
                                borderRadius: "8px",
                                background: saving
                                    ? "var(--brand-primary-soft)"
                                    : CRIMSON,
                                color: saving ? "var(--text-muted)" : "var(--brand-primary-foreground)",
                                fontSize: "13px",
                                fontWeight: 600,
                                cursor: saving
                                    ? "not-allowed"
                                    : "pointer",
                            }}
                        >
                            {saving
                                ? "Saving..."
                                : category
                                    ? "Save Changes"
                                    : "Add Item Category"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );

    return createPortal(modal, document.body);
};

export default ItemCategoryModal;
