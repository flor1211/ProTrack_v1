import { useEffect, useState } from "react";
import {
    X,
    FileText,
    AlignLeft,
    Hash,
    CalendarDays,
    CheckCircle2,
} from "lucide-react";

const CRIMSON = "var(--brand-primary)";
const CRIMSON_DARK = "var(--brand-primary-hover)";
const CRIMSON_LIGHT = "var(--brand-primary-soft)";
const BORDER = "#E8E1DF";
const MUTED = "#77706D";
const INK = "#292322";

const DocumentRequirementModal = ({
    show,
    onClose,
    onSave,
    requirement = null,
}) => {

    const isEditing = Boolean(requirement);

    const [form, setForm] = useState({
        name: "",
        description: "",
        document_number_label: "",
        requires_expiration_date: false,
        is_required: true,
        is_active: true,
    });

    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (show) {
            setForm({
                name: requirement?.name || "",
                description: requirement?.description || "",
                document_number_label: requirement?.document_number_label || "",
                requires_expiration_date: requirement?.requires_expiration_date || false,
                is_required: requirement?.is_required ?? true,
                is_active: requirement?.is_active ?? true,
            });
        }
    }, [show, requirement]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleToggle = (field) => {
        setForm((prev) => ({
            ...prev,
            [field]: !prev[field],
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!form.name.trim()) {
            alert("Please enter a document name.");
            return;
        }

        try {
            setSaving(true);

            await onSave({
                name: form.name.trim(),
                description: form.description.trim() || null,
                document_number_label: form.document_number_label.trim() || null,
                requires_expiration_date: form.requires_expiration_date,
                is_required: form.is_required,
                is_active: form.is_active,
            });

        } catch (error) {
            console.error(
                "Failed to save document requirement:",
                error
            );
        } finally {
            setSaving(false);
        }
    };

    if (!show) return null;

    return (
        <div className="document-modal-backdrop">

            <div className="document-modal">

                {/* Header */}

                <div className="document-modal-header">

                    <div>
                        <h5>
                            {isEditing
                                ? "Edit Document Requirement"
                                : "Add Document Requirement"}
                        </h5>

                        <p>
                            {isEditing
                                ? "Update the supplier document requirement."
                                : "Add a document that suppliers must submit."}
                        </p>
                    </div>

                    <button
                        type="button"
                        className="document-modal-close"
                        onClick={onClose}
                        disabled={saving}
                    >
                        <X size={20} />
                    </button>

                </div>

                {/* Body */}

                <form onSubmit={handleSubmit}>

                    <div className="document-modal-body">

                        {/* Document Name */}

                        <div className="document-form-group">

                            <label>
                                Document Name
                                <span>*</span>
                            </label>

                            <div className="document-input-wrapper">

                                <FileText size={17} />

                                <input
                                    type="text"
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    placeholder="e.g. Business Permit"
                                    disabled={saving}
                                />

                            </div>

                        </div>

                        {/* Description */}

                        <div className="document-form-group">

                            <label>
                                Description
                            </label>

                            <div className="document-input-wrapper textarea-wrapper">

                                <AlignLeft size={17} />

                                <textarea
                                    name="description"
                                    value={form.description}
                                    onChange={handleChange}
                                    placeholder="Describe the document requirement..."
                                    rows={3}
                                    disabled={saving}
                                />

                            </div>

                        </div>

                        {/* Document Number */}

                        <div className="document-form-group">

                            <label>
                                Document Number Label
                            </label>

                            <div className="document-input-wrapper">

                                <Hash size={17} />

                                <input
                                    type="text"
                                    name="document_number_label"
                                    value={
                                        form.document_number_label
                                    }
                                    onChange={handleChange}
                                    placeholder="e.g. Permit No., TIN, Registration No."
                                    disabled={saving}
                                />

                            </div>

                            <small>
                                Label shown when the supplier enters
                                the document number.
                            </small>

                        </div>

                        {/* Options */}

                        <div className="document-options">

                            {/* Expiration */}

                            <div
                                className="document-option"
                                onClick={() =>
                                    handleToggle(
                                        "requires_expiration_date"
                                    )
                                }
                            >

                                <div className="document-option-icon">
                                    <CalendarDays size={17} />
                                </div>

                                <div className="document-option-content">
                                    <strong>
                                        Requires Expiration Date
                                    </strong>

                                    <span>
                                        Supplier must provide an
                                        expiration date.
                                    </span>
                                </div>

                                <div
                                    className={
                                        form.requires_expiration_date
                                            ? "document-toggle active"
                                            : "document-toggle"
                                    }
                                >
                                    <div />
                                </div>

                            </div>

                            {/* Required */}

                            <div
                                className="document-option"
                                onClick={() =>
                                    handleToggle(
                                        "is_required"
                                    )
                                }
                            >

                                <div className="document-option-icon">
                                    <CheckCircle2 size={17} />
                                </div>

                                <div className="document-option-content">
                                    <strong>
                                        Required Document
                                    </strong>

                                    <span>
                                        Supplier must submit this
                                        document.
                                    </span>
                                </div>

                                <div
                                    className={
                                        form.is_required
                                            ? "document-toggle active"
                                            : "document-toggle"
                                    }
                                >
                                    <div />
                                </div>

                            </div>

                            {/* Status */}
                            <div
                                className="document-option"
                                onClick={() =>
                                    handleToggle("is_active")
                                }
                            >
                                <div className="document-option-icon">
                                    <CheckCircle2 size={17} />
                                </div>

                                <div className="document-option-content">
                                    <strong>
                                        Active Requirement
                                    </strong>

                                    <span>
                                        Allow this document requirement to be
                                        used for supplier submissions.
                                    </span>
                                </div>

                                <div
                                    className={
                                        form.is_active
                                            ? "document-toggle active"
                                            : "document-toggle"
                                    }
                                >
                                    <div />
                                </div>
                            </div>

                        </div>

                    </div>

                    {/* Footer */}

                    <div className="document-modal-footer">

                        <button
                            type="button"
                            className="document-cancel-btn"
                            onClick={onClose}
                            disabled={saving}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="document-save-btn"
                            disabled={saving}
                        >
                            {saving ? (
                                <>
                                    <span className="document-spinner" />
                                    Saving...
                                </>
                            ) : (
                                isEditing
                                    ? "Save Changes"
                                    : "Add Document"
                            )}
                        </button>

                    </div>

                </form>

            </div>

            <style>{`

                .document-modal-backdrop {
                    position: fixed;
                    inset: 0;
                    z-index: 2000;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 20px;
                    background: rgba(0, 0, 0, 0.45);
                }

                .document-modal {
                    width: 100%;
                    max-width: 550px;
                    max-height: 90vh;
                    overflow-y: auto;
                    background: #ffffff;
                    border-radius: 12px;
                    box-shadow: 0 15px 45px rgba(0, 0, 0, 0.18);
                }

                .document-modal-header {
                    display: flex;
                    align-items: flex-start;
                    justify-content: space-between;
                    gap: 15px;
                    padding: 22px 24px;
                    border-bottom: 1px solid ${BORDER};
                }

                .document-modal-header h5 {
                    margin: 0;
                    color: ${INK};
                    font-size: 18px;
                    font-weight: 700;
                }

                .document-modal-header p {
                    margin: 5px 0 0;
                    color: ${MUTED};
                    font-size: 12.5px;
                }

                .document-modal-close {
                    width: 32px;
                    height: 32px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border: none;
                    border-radius: 6px;
                    background: transparent;
                    color: ${MUTED};
                    cursor: pointer;
                }

                .document-modal-close:hover {
                    background: #f7f5f4;
                    color: ${INK};
                }

                .document-modal-body {
                    padding: 24px;
                }

                .document-form-group {
                    margin-bottom: 19px;
                }

                .document-form-group label {
                    display: block;
                    margin-bottom: 7px;
                    color: ${INK};
                    font-size: 13px;
                    font-weight: 600;
                }

                .document-form-group label span {
                    margin-left: 3px;
                    color: ${CRIMSON};
                }

                .document-input-wrapper {
                    position: relative;
                }

                .document-input-wrapper svg {
                    position: absolute;
                    left: 12px;
                    top: 50%;
                    transform: translateY(-50%);
                    color: ${CRIMSON};
                }

                .document-input-wrapper input,
                .document-input-wrapper textarea {
                    width: 100%;
                    box-sizing: border-box;
                    border: 1px solid #ddd6d4;
                    border-radius: 7px;
                    outline: none;
                    color: ${INK};
                    background: #ffffff;
                    font-family: inherit;
                    font-size: 13px;
                    transition: 0.15s ease;
                }

                .document-input-wrapper input {
                    height: 43px;
                    padding: 0 12px 0 38px;
                }

                .document-input-wrapper textarea {
                    min-height: 85px;
                    padding: 11px 12px 11px 38px;
                    resize: vertical;
                }

                .document-input-wrapper input:focus,
                .document-input-wrapper textarea:focus {
                    border-color: ${CRIMSON};
                    box-shadow: 0 0 0 3px rgba(122, 22, 32, 0.08);
                }

                .document-input-wrapper textarea + svg {
                    top: 15px;
                    transform: none;
                }

                .document-form-group small {
                    display: block;
                    margin-top: 6px;
                    color: ${MUTED};
                    font-size: 11px;
                    line-height: 1.4;
                }

                .document-options {
                    display: flex;
                    flex-direction: column;
                    gap: 10px;
                    margin-top: 5px;
                }

                .document-option {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    padding: 13px;
                    border: 1px solid ${BORDER};
                    border-radius: 8px;
                    cursor: pointer;
                    transition: 0.15s ease;
                }

                .document-option:hover {
                    border-color: #d9b9bd;
                    background: #fffafa;
                }

                .document-option-icon {
                    width: 35px;
                    height: 35px;
                    min-width: 35px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 7px;
                    background: ${CRIMSON_LIGHT};
                    color: ${CRIMSON};
                }

                .document-option-content {
                    flex: 1;
                    min-width: 0;
                }

                .document-option-content strong {
                    display: block;
                    color: ${INK};
                    font-size: 12.5px;
                    font-weight: 700;
                }

                .document-option-content span {
                    display: block;
                    margin-top: 2px;
                    color: ${MUTED};
                    font-size: 11px;
                }

                .document-toggle {
                    width: 38px;
                    height: 21px;
                    padding: 2px;
                    flex-shrink: 0;
                    border-radius: 20px;
                    background: #d6d1cf;
                    transition: 0.2s ease;
                }

                .document-toggle div {
                    width: 17px;
                    height: 17px;
                    border-radius: 50%;
                    background: #ffffff;
                    transition: 0.2s ease;
                }

                .document-toggle.active {
                    background: ${CRIMSON};
                }

                .document-toggle.active div {
                    transform: translateX(17px);
                }

                .document-modal-footer {
                    display: flex;
                    justify-content: flex-end;
                    gap: 9px;
                    padding: 16px 24px;
                    border-top: 1px solid ${BORDER};
                }

                .document-cancel-btn,
                .document-save-btn {
                    height: 39px;
                    padding: 0 15px;
                    border-radius: 7px;
                    font-family: inherit;
                    font-size: 12.5px;
                    font-weight: 600;
                    cursor: pointer;
                }

                .document-cancel-btn {
                    border: 1px solid ${BORDER};
                    background: #ffffff;
                    color: ${INK};
                }

                .document-cancel-btn:hover {
                    background: #f7f5f4;
                }

                .document-save-btn {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    gap: 7px;
                    border: none;
                    background: ${CRIMSON};
                    color: var(--brand-primary-foreground);
                    min-width: 110px;
                }

                .document-save-btn:hover {
                    background: ${CRIMSON_DARK};
                }

                .document-save-btn:disabled,
                .document-cancel-btn:disabled {
                    opacity: 0.65;
                    cursor: not-allowed;
                }

                .document-spinner {
                    width: 14px;
                    height: 14px;
                    border: 2px solid color-mix(in srgb, var(--brand-primary-foreground) 40%, transparent);
                    border-top-color: var(--brand-primary-foreground);
                    border-radius: 50%;
                    animation: documentSpin 0.7s linear infinite;
                }

                @keyframes documentSpin {
                    to {
                        transform: rotate(360deg);
                    }
                }

                @media (max-width: 600px) {
                    .document-modal-backdrop {
                        padding: 10px;
                    }

                    .document-modal-header,
                    .document-modal-body {
                        padding: 19px;
                    }

                    .document-modal-footer {
                        padding: 14px 19px;
                    }
                }

            `}</style>
        </div>
    );
};

export default DocumentRequirementModal;
