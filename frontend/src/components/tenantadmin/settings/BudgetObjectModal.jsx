import React, { useEffect, useState } from "react";
import { X, WalletCards } from "lucide-react";

const CRIMSON = "var(--brand-primary)";
const CRIMSON_LIGHT = "var(--brand-primary-soft)";
const INK = "#252525";
const MUTED = "#6B6B6B";
const BORDER = "#E5E5E5";
const WHITE = "#FFFFFF";

const BudgetObjectModal = ({
    show,
    budgetObject,
    onClose,
    onSave,
}) => {

    const [form, setForm] = useState({
        code: "",
        name: "",
        description: "",
        active: true,
    });

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const isEditing = Boolean(budgetObject);

    useEffect(() => {

        if (!show) return;

        setForm({
            code: budgetObject?.code || "",
            name: budgetObject?.name || "",
            description:
                budgetObject?.description || "",
            active:
                budgetObject?.active ?? true,
        });

        setError("");

    }, [show, budgetObject]);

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

        if (!form.code.trim()) {
            setError(
                "Budget object code is required."
            );
            return;
        }

        if (!form.name.trim()) {
            setError(
                "Budget object name is required."
            );
            return;
        }

        try {

            setSaving(true);
            setError("");

            await onSave({
                code: form.code.trim(),
                name: form.name.trim(),
                description:
                    form.description.trim(),
                active: form.active,
            });

        } catch (err) {

            console.error(
                "Failed to save budget object:",
                err
            );

            setError(
                err?.response?.data?.code?.[0] ||
                err?.response?.data?.message ||
                err?.message ||
                "Failed to save budget object."
            );

        } finally {

            setSaving(false);
        }
    };

    if (!show) return null;

    return (
        <div
            className="budget-object-modal-overlay"
            onMouseDown={(e) => {

                if (
                    e.target === e.currentTarget &&
                    !saving
                ) {
                    onClose();
                }

            }}
        >

            <div className="budget-object-modal">

                {/* Header */}
                <div className="budget-object-modal-header">

                    <div className="budget-object-modal-title">

                        <div className="budget-object-modal-icon">
                            <WalletCards
                                size={18}
                                strokeWidth={2}
                            />
                        </div>

                        <div>

                            <h2>
                                {isEditing
                                    ? "Edit Budget Object"
                                    : "Add Budget Object"}
                            </h2>

                            <p>
                                {isEditing
                                    ? "Update the budget object details."
                                    : "Create a budget object for your institution."}
                            </p>

                        </div>

                    </div>

                    <button
                        type="button"
                        className="budget-object-modal-close"
                        onClick={onClose}
                        disabled={saving}
                    >
                        <X size={19} />
                    </button>

                </div>

                {/* Body */}
                <form
                    onSubmit={handleSubmit}
                    className="budget-object-modal-body"
                >

                    {error && (
                        <div className="budget-object-modal-error">
                            {error}
                        </div>
                    )}

                    {/* Code */}
                    <div className="budget-object-form-group">

                        <label>
                            Budget Object Code
                            <span>*</span>
                        </label>

                        <input
                            type="text"
                            name="code"
                            value={form.code}
                            onChange={handleChange}
                            placeholder="e.g. 5010101001"
                            maxLength={20}
                            disabled={saving}
                        />

                        <small>
                            Enter the official budget object code used by your institution.
                        </small>

                    </div>

                    {/* Name */}
                    <div className="budget-object-form-group">

                        <label>
                            Name
                            <span>*</span>
                        </label>

                        <input
                            type="text"
                            name="name"
                            value={form.name}
                            onChange={handleChange}
                            placeholder="e.g. Office Supplies"
                            maxLength={255}
                            disabled={saving}
                        />

                    </div>

                    {/* Description */}
                    <div className="budget-object-form-group">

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
                    <div className="budget-object-toggle-row">

                        <div>

                            <div className="budget-object-toggle-title">
                                Active Budget Object
                            </div>

                            <div className="budget-object-toggle-description">
                                Inactive budget objects will not be available for new procurement classifications.
                            </div>

                        </div>

                        <button
                            type="button"
                            className={
                                form.active
                                    ? "budget-object-toggle active"
                                    : "budget-object-toggle"
                            }
                            onClick={handleToggle}
                            disabled={saving}
                            aria-label="Toggle budget object status"
                        >
                            <span />
                        </button>

                    </div>

                    {/* Footer */}
                    <div className="budget-object-modal-footer">

                        <button
                            type="button"
                            className="budget-object-cancel"
                            onClick={onClose}
                            disabled={saving}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="budget-object-save"
                            disabled={saving}
                        >
                            {saving
                                ? "Saving..."
                                : isEditing
                                    ? "Save Changes"
                                    : "Add Budget Object"}
                        </button>

                    </div>

                </form>

            </div>

            <style>{`

                .budget-object-modal-overlay {
                    position: fixed;
                    inset: 0;
                    z-index: 2000;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 20px;
                    background: rgba(20, 20, 20, 0.45);
                }

                .budget-object-modal {
                    width: 100%;
                    max-width: 520px;
                    background: ${WHITE};
                    border-radius: 10px;
                    box-shadow: 0 18px 50px rgba(0, 0, 0, 0.16);
                    overflow: hidden;
                }

                .budget-object-modal-header {
                    display: flex;
                    align-items: flex-start;
                    justify-content: space-between;
                    padding: 20px 22px;
                    border-bottom: 1px solid ${BORDER};
                }

                .budget-object-modal-title {
                    display: flex;
                    align-items: flex-start;
                    gap: 12px;
                }

                .budget-object-modal-icon {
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

                .budget-object-modal-title h2 {
                    margin: 0;
                    color: ${INK};
                    font-size: 16px;
                    font-weight: 700;
                    line-height: 1.3;
                }

                .budget-object-modal-title p {
                    margin: 4px 0 0;
                    color: ${MUTED};
                    font-size: 11.5px;
                    line-height: 1.4;
                }

                .budget-object-modal-close {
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

                .budget-object-modal-close:hover {
                    background: #F5F5F5;
                    color: ${INK};
                }

                .budget-object-modal-body {
                    padding: 22px;
                }

                .budget-object-modal-error {
                    margin-bottom: 16px;
                    padding: 10px 12px;
                    border-radius: 6px;
                    background: #FDECEC;
                    border: 1px solid #F3CACA;
                    color: #9B1C1C;
                    font-size: 12px;
                }

                .budget-object-form-group {
                    margin-bottom: 18px;
                }

                .budget-object-form-group label {
                    display: block;
                    margin-bottom: 7px;
                    color: ${INK};
                    font-size: 12px;
                    font-weight: 600;
                }

                .budget-object-form-group label span {
                    margin-left: 3px;
                    color: ${CRIMSON};
                }

                .budget-object-form-group input,
                .budget-object-form-group textarea {
                    width: 100%;
                    border: 1px solid ${BORDER};
                    border-radius: 7px;
                    padding: 10px 11px;
                    color: ${INK};
                    background: ${WHITE};
                    font-family: inherit;
                    font-size: 12.5px;
                    outline: none;
                    box-sizing: border-box;
                }

                .budget-object-form-group input {
                    height: 40px;
                }

                .budget-object-form-group textarea {
                    resize: vertical;
                    min-height: 95px;
                }

                .budget-object-form-group input:focus,
                .budget-object-form-group textarea:focus {
                    border-color: ${CRIMSON};
                }

                .budget-object-form-group input::placeholder,
                .budget-object-form-group textarea::placeholder {
                    color: #A5A5A5;
                }

                .budget-object-form-group small {
                    display: block;
                    margin-top: 5px;
                    color: ${MUTED};
                    font-size: 10px;
                    line-height: 1.4;
                }

                .budget-object-toggle-row {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 20px;
                    padding: 14px;
                    border: 1px solid ${BORDER};
                    border-radius: 8px;
                    background: #FCFCFC;
                }

                .budget-object-toggle-title {
                    color: ${INK};
                    font-size: 12px;
                    font-weight: 700;
                }

                .budget-object-toggle-description {
                    max-width: 350px;
                    margin-top: 3px;
                    color: ${MUTED};
                    font-size: 10.5px;
                    line-height: 1.4;
                }

                .budget-object-toggle {
                    position: relative;
                    width: 42px;
                    height: 23px;
                    flex-shrink: 0;
                    padding: 0;
                    border: none;
                    border-radius: 20px;
                    background: #D6D6D6;
                    cursor: pointer;
                }

                .budget-object-toggle span {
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

                .budget-object-toggle.active {
                    background: ${CRIMSON};
                }

                .budget-object-toggle.active span {
                    transform: translateX(19px);
                }

                .budget-object-modal-footer {
                    display: flex;
                    justify-content: flex-end;
                    gap: 9px;
                    margin-top: 22px;
                    padding-top: 17px;
                    border-top: 1px solid ${BORDER};
                }

                .budget-object-cancel,
                .budget-object-save {
                    height: 36px;
                    padding: 0 15px;
                    border-radius: 6px;
                    font-family: inherit;
                    font-size: 11.5px;
                    font-weight: 600;
                    cursor: pointer;
                }

                .budget-object-cancel {
                    border: 1px solid ${BORDER};
                    background: ${WHITE};
                    color: ${INK};
                }

                .budget-object-cancel:hover {
                    background: #F7F7F7;
                }

                .budget-object-save {
                    border: 1px solid ${CRIMSON};
                    background: ${CRIMSON};
                    color: var(--brand-primary-foreground);
                }

                .budget-object-save:hover {
                    background: var(--brand-primary-hover);
                }

                @media (max-width: 576px) {

                    .budget-object-modal-overlay {
                        padding: 12px;
                    }

                    .budget-object-modal-header,
                    .budget-object-modal-body {
                        padding: 17px;
                    }

                    .budget-object-toggle-row {
                        align-items: flex-start;
                    }

                }

            `}</style>

        </div>
    );
};

export default BudgetObjectModal;
