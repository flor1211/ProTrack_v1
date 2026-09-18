import { useEffect, useState } from "react";

import {
    BookOpen,
    X,
    Save,
    FileText,
    Layers,
    Link2,
    ToggleLeft,
} from "lucide-react";


const CRIMSON = "#19167a";
const CRIMSON_DARK = "#10105e";
const CRIMSON_LIGHT = "#e9e8fb";

const BORDER = "#e0dfe8";
const MUTED = "#6e6d77";
const INK = "#232229";
const WHITE = "#ffffff";

const fontFamily = "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";


const ProcurementKnowledgeModal = ({
    show,
    editingKnowledge,
    onClose,
    onSave,
}) => {

    const [form, setForm] = useState({
        title: "",
        knowledge_type: "",
        scope: "GENERAL",
        content: "",
        source_reference: "",
        active: true,
    });

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");


    useEffect(() => {

        if (!show) {
            return;
        }

        if (editingKnowledge) {

            setForm({
                title: editingKnowledge.title || "",
                knowledge_type: editingKnowledge.knowledge_type || "",
                content: editingKnowledge.content || "",
                source_reference: editingKnowledge.source_reference || "",
                active: editingKnowledge.active !== undefined ? editingKnowledge.active : true,
            });

        } else {

            setForm({
                title: "",
                knowledge_type: "",
                content: "",
                source_reference: "",
                active: true,
            });

        }

        setError("");

    }, [show, editingKnowledge]);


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

        const title = form.title.trim();
        const content = form.content.trim();
        const sourceReference =
            form.source_reference.trim();

        if (!title) {

            setError(
                "Knowledge title cannot be empty."
            );

            return;
        }

        if (!form.knowledge_type) {

            setError(
                "Please select a knowledge type."
            );

            return;
        }

        if (!content) {

            setError(
                "Knowledge content cannot be empty."
            );

            return;
        }

        try {

            setSaving(true);

            await onSave({
                title,
                knowledge_type: form.knowledge_type,
                scope: form.scope,
                content,
                source_reference: sourceReference || null,
                active: form.active,
            });

        } catch (err) {

            console.error(
                "Failed to save procurement knowledge:",
                err
            );

            setError(
                err?.response?.data?.message ||
                err?.message ||
                "Unable to save procurement knowledge."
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


    return (
        <>
            <style>
                {`

                    .knowledge-modal-overlay {
                        position: fixed;
                        inset: 0;
                        z-index: 1050;
                        background: rgba(41, 35, 34, 0.48);
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        padding: 20px;
                        box-sizing: border-box;
                    }


                    .knowledge-modal {
                        width: 100%;
                        max-width: 620px;
                        max-height: calc(100vh - 40px);
                        background: ${WHITE};
                        border-radius: 12px;
                        border: 1px solid ${BORDER};
                        box-shadow:
                            0 20px 50px rgba(41, 35, 34, 0.18);
                        display: flex;
                        flex-direction: column;
                        overflow: hidden;
                        font-family: ${fontFamily};
                    }


                    /* =====================================================
                       HEADER
                    ===================================================== */

                    .knowledge-modal-header {
                        display: flex;
                        align-items: center;
                        justify-content: space-between;
                        gap: 15px;
                        padding: 19px 22px;
                        border-bottom: 1px solid ${BORDER};
                        flex-shrink: 0;
                    }


                    .knowledge-modal-title-wrapper {
                        display: flex;
                        align-items: center;
                        gap: 11px;
                        min-width: 0;
                    }


                    .knowledge-modal-icon {
                        width: 34px;
                        height: 34px;
                        min-width: 34px;
                        border-radius: 8px;
                        background: ${CRIMSON_LIGHT};
                        color: ${CRIMSON};
                        display: flex;
                        align-items: center;
                        justify-content: center;
                    }


                    .knowledge-modal-title {
                        min-width: 0;
                    }


                    .knowledge-modal-title h2 {
                        margin: 0;
                        color: ${INK};
                        font-size: 16px;
                        font-weight: 700;
                        line-height: 1.3;
                    }


                    .knowledge-modal-title p {
                        margin: 3px 0 0;
                        color: ${MUTED};
                        font-size: 11.5px;
                        line-height: 1.4;
                    }


                    .knowledge-modal-close {
                        width: 32px;
                        height: 32px;
                        border: none;
                        border-radius: 7px;
                        background: transparent;
                        color: ${MUTED};
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        cursor: pointer;
                        flex-shrink: 0;
                        transition: all 0.15s ease;
                    }


                    .knowledge-modal-close:hover {
                        background: ${CRIMSON_LIGHT};
                        color: ${CRIMSON};
                    }


                    /* =====================================================
                       BODY
                    ===================================================== */

                    .knowledge-modal-body {
                        padding: 22px;
                        overflow-y: auto;
                    }


                    .knowledge-form-group {
                        margin-bottom: 17px;
                    }


                    .knowledge-form-group:last-child {
                        margin-bottom: 0;
                    }


                    .knowledge-form-label {
                        display: flex;
                        align-items: center;
                        gap: 6px;
                        margin-bottom: 7px;
                        color: ${INK};
                        font-size: 12.5px;
                        font-weight: 700;
                    }


                    .knowledge-form-label svg {
                        color: ${CRIMSON};
                        flex-shrink: 0;
                    }


                    .knowledge-required {
                        color: ${CRIMSON};
                    }


                    .knowledge-form-input,
                    .knowledge-form-select,
                    .knowledge-form-textarea {
                        width: 100%;
                        border: 1px solid ${BORDER};
                        border-radius: 7px;
                        background: ${WHITE};
                        color: ${INK};
                        font-family: ${fontFamily};
                        font-size: 12.5px;
                        outline: none;
                        box-sizing: border-box;
                        transition:
                            border-color 0.15s ease,
                            box-shadow 0.15s ease;
                    }


                    .knowledge-form-input,
                    .knowledge-form-select {
                        height: 40px;
                        padding: 0 11px;
                    }


                    .knowledge-form-textarea {
                        min-height: 150px;
                        padding: 11px;
                        resize: vertical;
                        line-height: 1.5;
                    }


                    .knowledge-form-input::placeholder,
                    .knowledge-form-textarea::placeholder {
                        color: #A8A19E;
                    }


                    .knowledge-form-input:focus,
                    .knowledge-form-select:focus,
                    .knowledge-form-textarea:focus {
                        border-color: ${CRIMSON};
                        box-shadow:
                            0 0 0 3px rgba(122, 22, 32, 0.08);
                    }


                    .knowledge-form-help {
                        margin-top: 5px;
                        color: ${MUTED};
                        font-size: 11px;
                        line-height: 1.4;
                    }


                    /* =====================================================
                       TWO COLUMN
                    ===================================================== */

                    .knowledge-form-row {
                        display: grid;
                        grid-template-columns: 1fr 1fr;
                        gap: 14px;
                    }


                    /* =====================================================
                       ACTIVE TOGGLE
                    ===================================================== */

                    .knowledge-active-box {
                        min-height: 40px;
                        padding: 8px 11px;
                        border: 1px solid ${BORDER};
                        border-radius: 7px;
                        display: flex;
                        align-items: center;
                        justify-content: space-between;
                        gap: 10px;
                        box-sizing: border-box;
                    }


                    .knowledge-active-info {
                        display: flex;
                        align-items: center;
                        gap: 8px;
                    }


                    .knowledge-active-icon {
                        color: ${CRIMSON};
                        display: flex;
                        align-items: center;
                    }


                    .knowledge-active-text {
                        color: ${INK};
                        font-size: 12px;
                        font-weight: 600;
                    }


                    .knowledge-active-description {
                        color: ${MUTED};
                        font-size: 10.5px;
                    }


                    .knowledge-switch {
                        position: relative;
                        width: 38px;
                        height: 21px;
                        flex-shrink: 0;
                    }


                    .knowledge-switch input {
                        opacity: 0;
                        width: 0;
                        height: 0;
                    }


                    .knowledge-switch-slider {
                        position: absolute;
                        inset: 0;
                        background: #D9D4D2;
                        border-radius: 20px;
                        cursor: pointer;
                        transition: 0.2s ease;
                    }


                    .knowledge-switch-slider::before {
                        content: "";
                        position: absolute;
                        width: 15px;
                        height: 15px;
                        left: 3px;
                        top: 3px;
                        background: ${WHITE};
                        border-radius: 50%;
                        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.15);
                        transition: 0.2s ease;
                    }


                    .knowledge-switch input:checked
                        + .knowledge-switch-slider {
                        background: ${CRIMSON};
                    }


                    .knowledge-switch input:checked
                        + .knowledge-switch-slider::before {
                        transform: translateX(17px);
                    }


                    /* =====================================================
                       ERROR
                    ===================================================== */

                    .knowledge-modal-error {
                        margin-bottom: 17px;
                        padding: 11px 13px;
                        border-radius: 7px;
                        background: #FFF1F2;
                        border: 1px solid #F2C7CC;
                        color: #8B1E2B;
                        font-size: 12px;
                        line-height: 1.45;
                    }


                    /* =====================================================
                       FOOTER
                    ===================================================== */

                    .knowledge-modal-footer {
                        display: flex;
                        align-items: center;
                        justify-content: flex-end;
                        gap: 9px;
                        padding: 15px 22px;
                        border-top: 1px solid ${BORDER};
                        background: #FEFCFC;
                        flex-shrink: 0;
                    }


                    .knowledge-cancel-button {
                        height: 38px;
                        padding: 0 15px;
                        border: 1px solid ${BORDER};
                        border-radius: 7px;
                        background: ${WHITE};
                        color: ${INK};
                        font-family: ${fontFamily};
                        font-size: 12px;
                        font-weight: 600;
                        cursor: pointer;
                        transition: all 0.15s ease;
                    }


                    .knowledge-cancel-button:hover {
                        border-color: #C9C2BF;
                        background: #FAF8F7;
                    }


                    .knowledge-save-button {
                        height: 38px;
                        padding: 0 16px;
                        border: none;
                        border-radius: 7px;
                        background: ${CRIMSON};
                        color: ${WHITE};
                        display: inline-flex;
                        align-items: center;
                        justify-content: center;
                        gap: 7px;
                        font-family: ${fontFamily};
                        font-size: 12px;
                        font-weight: 600;
                        cursor: pointer;
                        transition: all 0.15s ease;
                    }


                    .knowledge-save-button:hover {
                        background: ${CRIMSON_DARK};
                    }


                    .knowledge-save-button:disabled,
                    .knowledge-cancel-button:disabled {
                        opacity: 0.6;
                        cursor: not-allowed;
                    }


                    .knowledge-save-spinner {
                        width: 14px;
                        height: 14px;
                        border: 2px solid rgba(255, 255, 255, 0.35);
                        border-top-color: ${WHITE};
                        border-radius: 50%;
                        animation: knowledgeModalSpin 0.7s linear infinite;
                    }


                    @keyframes knowledgeModalSpin {
                        to {
                            transform: rotate(360deg);
                        }
                    }


                    /* =====================================================
                       RESPONSIVE
                    ===================================================== */

                    @media (max-width: 600px) {

                        .knowledge-modal-overlay {
                            padding: 12px;
                        }


                        .knowledge-modal {
                            max-height: calc(100vh - 24px);
                        }


                        .knowledge-modal-header {
                            padding: 16px 17px;
                        }


                        .knowledge-modal-body {
                            padding: 17px;
                        }


                        .knowledge-modal-footer {
                            padding: 13px 17px;
                        }


                        .knowledge-form-row {
                            grid-template-columns: 1fr;
                            gap: 0;
                        }


                        .knowledge-form-group {
                            margin-bottom: 15px;
                        }


                        .knowledge-modal-title h2 {
                            font-size: 15px;
                        }
                    }

                `}
            </style>


            <div
                className="knowledge-modal-overlay"
                onMouseDown={(event) => {

                    if (
                        event.target === event.currentTarget
                    ) {
                        handleClose();
                    }

                }}
            >

                <div
                    className="knowledge-modal"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="knowledge-modal-title"
                    onMouseDown={(event) =>
                        event.stopPropagation()
                    }
                >

                    <div className="knowledge-modal-header">

                        <div className="knowledge-modal-title-wrapper">

                            <div className="knowledge-modal-icon">

                                <BookOpen
                                    size={17}
                                    strokeWidth={2}
                                />

                            </div>


                            <div className="knowledge-modal-title">

                                <h2 id="knowledge-modal-title">

                                    {editingKnowledge
                                        ? "Edit Knowledge"
                                        : "Add Knowledge"}

                                </h2>

                                <p>
                                    {editingKnowledge
                                        ? "Update this procurement knowledge entry."
                                        : "Add procurement knowledge for ProTrack AI."}
                                </p>

                            </div>

                        </div>


                        <button
                            type="button"
                            className="knowledge-modal-close"
                            onClick={handleClose}
                            disabled={saving}
                            aria-label="Close modal"
                        >
                            <X size={17} />
                        </button>

                    </div>


                    <form onSubmit={handleSubmit}>

                        <div className="knowledge-modal-body">

                            {error && (
                                <div className="knowledge-modal-error">
                                    {error}
                                </div>
                            )}


                            <div className="knowledge-form-group">

                                <label
                                    className="knowledge-form-label"
                                    htmlFor="knowledge-title"
                                >

                                    <FileText size={14} />

                                    Knowledge Title

                                    <span className="knowledge-required">
                                        *
                                    </span>

                                </label>


                                <input
                                    id="knowledge-title"
                                    type="text"
                                    name="title"
                                    className="knowledge-form-input"
                                    placeholder="e.g. Common-Use Supplies and Equipment"
                                    value={form.title}
                                    onChange={handleChange}
                                    maxLength={255}
                                    disabled={saving}
                                />

                            </div>

                            <div className="knowledge-form-row">

                                {/* Type */}

                                <div className="knowledge-form-group">

                                    <label
                                        className="knowledge-form-label"
                                        htmlFor="knowledge-type"
                                    >

                                        <Layers size={14} />

                                        Knowledge Type

                                        <span className="knowledge-required">
                                            *
                                        </span>

                                    </label>


                                    <select
                                        id="knowledge-type"
                                        name="knowledge_type"
                                        className="knowledge-form-select"
                                        value={
                                            form.knowledge_type
                                        }
                                        onChange={handleChange}
                                        disabled={saving}
                                    >

                                        <option value="">
                                            Select type
                                        </option>

                                        <option value="CATEGORY">
                                            Category
                                        </option>

                                        <option value="METHOD">
                                            Method
                                        </option>

                                        <option value="THRESHOLD">
                                            Threshold
                                        </option>

                                        <option value="DOCUMENT">
                                            Required Document
                                        </option>

                                        <option value="RULE">
                                            Rule
                                        </option>

                                        <option value="DEFINITION">
                                            Definition
                                        </option>

                                    </select>

                                </div>

                            </div>

                            <div className="knowledge-form-group">

                                <label
                                    className="knowledge-form-label"
                                    htmlFor="knowledge-content"
                                >

                                    <BookOpen size={14} />

                                    Knowledge Content

                                    <span className="knowledge-required">
                                        *
                                    </span>

                                </label>


                                <textarea
                                    id="knowledge-content"
                                    name="content"
                                    className="knowledge-form-textarea"
                                    placeholder="Enter the procurement rule, definition, guideline, or other knowledge that ProTrack AI should use..."
                                    value={form.content}
                                    onChange={handleChange}
                                    disabled={saving}
                                />


                                <div className="knowledge-form-help">

                                    Keep the knowledge focused and
                                    specific. This content will be
                                    provided to ProTrack AI as reference
                                    knowledge.

                                </div>

                            </div>

                            <div className="knowledge-form-group">

                                <label
                                    className="knowledge-form-label"
                                    htmlFor="knowledge-reference"
                                >

                                    <Link2 size={14} />

                                    Source Reference

                                </label>


                                <input
                                    id="knowledge-reference"
                                    type="text"
                                    name="source_reference"
                                    className="knowledge-form-input"
                                    placeholder="e.g. RA 12009, Section 5 / GPPB Resolution No. 02-2025"
                                    value={
                                        form.source_reference
                                    }
                                    onChange={handleChange}
                                    maxLength={500}
                                    disabled={saving}
                                />


                                <div className="knowledge-form-help">

                                    Indicate the law, IRR section,
                                    GPPB resolution, guideline, or
                                    official source.

                                </div>

                            </div>

                            <div className="knowledge-form-group">

                                <label className="knowledge-form-label">

                                    <ToggleLeft size={14} />

                                    Status

                                </label>


                                <div className="knowledge-active-box">

                                    <div className="knowledge-active-info">

                                        <div className="knowledge-active-icon">

                                            <BookOpen size={15} />

                                        </div>


                                        <div>

                                            <div className="knowledge-active-text">

                                                {form.active
                                                    ? "Knowledge is active"
                                                    : "Knowledge is inactive"}

                                            </div>


                                            <div className="knowledge-active-description">

                                                {form.active
                                                    ? "ProTrack AI can use this knowledge."
                                                    : "ProTrack AI will ignore this knowledge."}

                                            </div>

                                        </div>

                                    </div>


                                    <label className="knowledge-switch">

                                        <input
                                            type="checkbox"
                                            name="active"
                                            checked={form.active}
                                            onChange={handleChange}
                                            disabled={saving}
                                        />

                                        <span className="knowledge-switch-slider" />

                                    </label>

                                </div>

                            </div>

                        </div>

                        <div className="knowledge-modal-footer">

                            <button
                                type="button"
                                className="knowledge-cancel-button"
                                onClick={handleClose}
                                disabled={saving}
                            >
                                Cancel
                            </button>


                            <button
                                type="submit"
                                className="knowledge-save-button"
                                disabled={saving}
                            >

                                {saving ? (

                                    <>
                                        <span className="knowledge-save-spinner" />
                                        Saving...
                                    </>

                                ) : (

                                    <>
                                        <Save size={14} />

                                        {editingKnowledge
                                            ? "Save Changes"
                                            : "Add Knowledge"}
                                    </>

                                )}

                            </button>

                        </div>

                    </form>

                </div>

            </div>
        </>
    );
};


export default ProcurementKnowledgeModal;