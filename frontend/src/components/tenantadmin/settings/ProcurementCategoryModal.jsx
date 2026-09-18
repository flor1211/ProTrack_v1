import React, { useEffect, useState } from "react";
import { X, Tag } from "lucide-react";

const CRIMSON = "#8B0000";
const CRIMSON_LIGHT = "#FBEAEA";
const INK = "#252525";
const MUTED = "#6B6B6B";
const BORDER = "#E5E5E5";
const WHITE = "#FFFFFF";

const ProcurementCategoryModal = ({
    show,
    category,
    onClose,
    onSave,
}) => {

    const [form, setForm] = useState({
        name: "",
        description: "",
        active: true,
    });

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const isEditing = Boolean(category);

    useEffect(() => {

        if (!show) return;

        setForm({
            name: category?.name || "",
            description: category?.description || "",
            active: category?.active ?? true,
        });

        setError("");

    }, [show, category]);

    const handleChange = (e) => {

        const {
            name,
            value,
        } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleToggle = () => {

        setForm((prev) => ({
            ...prev,
            active: !prev.active,
        }));
    };

    const handleSubmit = async (e) => {

        e.preventDefault();

        if (!form.name.trim()) {
            setError(
                "Procurement category name is required."
            );
            return;
        }

        try {

            setSaving(true);
            setError("");

            await onSave({
                name: form.name.trim(),
                description:
                    form.description.trim(),
                active: form.active,
            });

        } catch (err) {

            console.error(
                "Failed to save procurement category:",
                err
            );

            setError(
                err?.response?.data?.name?.[0] ||
                err?.response?.data?.message ||
                err?.message ||
                "Failed to save procurement category."
            );

        } finally {

            setSaving(false);
        }
    };

    if (!show) return null;

    return (
        <div
            className="procurement-category-modal-overlay"
            onMouseDown={(e) => {
                if (
                    e.target === e.currentTarget &&
                    !saving
                ) {
                    onClose();
                }
            }}
        >

            <div className="procurement-category-modal">

                {/* Header */}
                <div className="procurement-category-modal-header">

                    <div className="procurement-category-modal-title">

                        <div className="procurement-category-modal-icon">
                            <Tag
                                size={18}
                                strokeWidth={2}
                            />
                        </div>

                        <div>
                            <h2>
                                {isEditing
                                    ? "Edit Procurement Category"
                                    : "Add Procurement Category"}
                            </h2>

                            <p>
                                {isEditing
                                    ? "Update the procurement category details."
                                    : "Create a procurement category for your institution."}
                            </p>
                        </div>

                    </div>

                    <button
                        type="button"
                        className="procurement-category-modal-close"
                        onClick={onClose}
                        disabled={saving}
                    >
                        <X size={19} />
                    </button>

                </div>

                {/* Body */}
                <form
                    onSubmit={handleSubmit}
                    className="procurement-category-modal-body"
                >

                    {error && (
                        <div className="procurement-category-modal-error">
                            {error}
                        </div>
                    )}

                    {/* Name */}
                    <div className="procurement-category-form-group">

                        <label>
                            Category Name
                            <span>*</span>
                        </label>

                        <input
                            type="text"
                            name="name"
                            value={form.name}
                            onChange={handleChange}
                            placeholder="e.g. Goods"
                            maxLength={100}
                            disabled={saving}
                        />

                    </div>

                    {/* Description */}
                    <div className="procurement-category-form-group">

                        <label>
                            Description
                        </label>

                        <textarea
                            name="description"
                            value={form.description}
                            onChange={handleChange}
                            placeholder="Enter a short description..."
                            rows={4}
                            disabled={saving}
                        />

                    </div>

                    {/* Active */}
                    <div className="procurement-category-toggle-row">

                        <div>
                            <div className="procurement-category-toggle-title">
                                Active Category
                            </div>

                            <div className="procurement-category-toggle-description">
                                Inactive categories will not be available for new procurement classifications.
                            </div>
                        </div>

                        <button
                            type="button"
                            className={
                                form.active
                                    ? "procurement-category-toggle active"
                                    : "procurement-category-toggle"
                            }
                            onClick={handleToggle}
                            disabled={saving}
                            aria-label="Toggle category status"
                        >
                            <span />
                        </button>

                    </div>

                    {/* Footer */}
                    <div className="procurement-category-modal-footer">

                        <button
                            type="button"
                            className="procurement-category-cancel"
                            onClick={onClose}
                            disabled={saving}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="procurement-category-save"
                            disabled={saving}
                        >
                            {saving
                                ? "Saving..."
                                : isEditing
                                    ? "Save Changes"
                                    : "Add Category"}
                        </button>

                    </div>

                </form>

            </div>

            <style>{`

                .procurement-category-modal-overlay {
                    position: fixed;
                    inset: 0;
                    z-index: 2000;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 20px;
                    background: rgba(20, 20, 20, 0.45);
                }

                .procurement-category-modal {
                    width: 100%;
                    max-width: 520px;
                    background: ${WHITE};
                    border-radius: 10px;
                    box-shadow: 0 18px 50px rgba(0, 0, 0, 0.16);
                    overflow: hidden;
                }

                .procurement-category-modal-header {
                    display: flex;
                    align-items: flex-start;
                    justify-content: space-between;
                    padding: 20px 22px;
                    border-bottom: 1px solid ${BORDER};
                }

                .procurement-category-modal-title {
                    display: flex;
                    align-items: flex-start;
                    gap: 12px;
                }

                .procurement-category-modal-icon {
                    width: 36px;
                    height: 36px;
                    flex-shrink: 0;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 8px;
                    background: ${CRIMSON_LIGHT};
                    color: ${CRIMSON};
                }

                .procurement-category-modal-title h2 {
                    margin: 0;
                    color: ${INK};
                    font-size: 16px;
                    font-weight: 700;
                    line-height: 1.3;
                }

                .procurement-category-modal-title p {
                    margin: 4px 0 0;
                    color: ${MUTED};
                    font-size: 11.5px;
                    line-height: 1.4;
                }

                .procurement-category-modal-close {
                    width: 32px;
                    height: 32px;
                    border: none;
                    border-radius: 6px;
                    background: transparent;
                    color: ${MUTED};
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    cursor: pointer;
                }

                .procurement-category-modal-close:hover {
                    background: #F5F5F5;
                    color: ${INK};
                }

                .procurement-category-modal-body {
                    padding: 22px;
                }

                .procurement-category-modal-error {
                    margin-bottom: 16px;
                    padding: 10px 12px;
                    border-radius: 6px;
                    background: #FDECEC;
                    border: 1px solid #F3CACA;
                    color: #9B1C1C;
                    font-size: 12px;
                }

                .procurement-category-form-group {
                    margin-bottom: 18px;
                }

                .procurement-category-form-group label {
                    display: block;
                    margin-bottom: 7px;
                    color: ${INK};
                    font-size: 12px;
                    font-weight: 600;
                }

                .procurement-category-form-group label span {
                    margin-left: 3px;
                    color: ${CRIMSON};
                }

                .procurement-category-form-group input,
                .procurement-category-form-group textarea {
                    width: 100%;
                    border: 1px solid ${BORDER};
                    border-radius: 7px;
                    padding: 10px 11px;
                    color: ${INK};
                    background: ${WHITE};
                    font-family: inherit;
                    font-size: 12.5px;
                    outline: none;
                    transition: border-color 0.15s ease;
                    box-sizing: border-box;
                }

                .procurement-category-form-group input {
                    height: 40px;
                }

                .procurement-category-form-group textarea {
                    resize: vertical;
                    min-height: 95px;
                }

                .procurement-category-form-group input:focus,
                .procurement-category-form-group textarea:focus {
                    border-color: ${CRIMSON};
                }

                .procurement-category-form-group input::placeholder,
                .procurement-category-form-group textarea::placeholder {
                    color: #A5A5A5;
                }

                .procurement-category-toggle-row {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 20px;
                    padding: 14px;
                    border: 1px solid ${BORDER};
                    border-radius: 8px;
                    background: #FCFCFC;
                }

                .procurement-category-toggle-title {
                    color: ${INK};
                    font-size: 12px;
                    font-weight: 700;
                }

                .procurement-category-toggle-description {
                    max-width: 350px;
                    margin-top: 3px;
                    color: ${MUTED};
                    font-size: 10.5px;
                    line-height: 1.4;
                }

                .procurement-category-toggle {
                    position: relative;
                    width: 42px;
                    height: 23px;
                    flex-shrink: 0;
                    padding: 0;
                    border: none;
                    border-radius: 20px;
                    background: #D6D6D6;
                    cursor: pointer;
                    transition: background 0.15s ease;
                }

                .procurement-category-toggle span {
                    position: absolute;
                    top: 3px;
                    left: 3px;
                    width: 17px;
                    height: 17px;
                    border-radius: 50%;
                    background: ${WHITE};
                    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.18);
                    transition: transform 0.15s ease;
                }

                .procurement-category-toggle.active {
                    background: ${CRIMSON};
                }

                .procurement-category-toggle.active span {
                    transform: translateX(19px);
                }

                .procurement-category-modal-footer {
                    display: flex;
                    justify-content: flex-end;
                    gap: 9px;
                    margin-top: 22px;
                    padding-top: 17px;
                    border-top: 1px solid ${BORDER};
                }

                .procurement-category-cancel,
                .procurement-category-save {
                    height: 36px;
                    padding: 0 15px;
                    border-radius: 6px;
                    font-family: inherit;
                    font-size: 11.5px;
                    font-weight: 600;
                    cursor: pointer;
                }

                .procurement-category-cancel {
                    border: 1px solid ${BORDER};
                    background: ${WHITE};
                    color: ${INK};
                }

                .procurement-category-cancel:hover {
                    background: #F7F7F7;
                }

                .procurement-category-save {
                    border: 1px solid ${CRIMSON};
                    background: ${CRIMSON};
                    color: ${WHITE};
                }

                .procurement-category-save:hover {
                    background: #700000;
                }

                @media (max-width: 576px) {

                    .procurement-category-modal-overlay {
                        padding: 12px;
                    }

                    .procurement-category-modal-header,
                    .procurement-category-modal-body {
                        padding: 17px;
                    }

                    .procurement-category-toggle-row {
                        align-items: flex-start;
                    }

                }

            `}</style>

        </div>
    );
};

export default ProcurementCategoryModal;