import React, { useEffect, useState } from "react";
import { X, Gavel } from "lucide-react";

const CRIMSON = "var(--brand-primary)";
const CRIMSON_LIGHT = "var(--brand-primary-soft)";
const INK = "#252525";
const MUTED = "#6B6B6B";
const BORDER = "#E5E5E5";
const WHITE = "#FFFFFF";

const ProcurementRuleModal = ({
    show,
    rule,
    procurementCategories,
    onClose,
    onSave,
}) => {

    const [form, setForm] = useState({
        procurement_category: "",
        procurement_method: "",
        rule_type: "AMOUNT_BASED",
        minimum_amount: "",
        maximum_amount: "",
        legal_reference: "",
        applicability_conditions: "",
        rule_description: "",
        require_public_posting: false,
        requires_bac: true,
        requires_bid_security: false,
        priority: 1,
        active: true,
    });

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const isEditing = Boolean(rule);

    useEffect(() => {

        if (!show) return;
        setForm({
            procurement_category: rule?.procurement_category || "",
            procurement_method: rule?.procurement_method || "",
            rule_type: rule?.rule_type || "AMOUNT_BASED",
            minimum_amount: rule?.minimum_amount ?? "",
            maximum_amount: rule?.maximum_amount ?? "",
            legal_reference: rule?.legal_reference || "",
            applicability_conditions: rule?.applicability_conditions || "",
            rule_description: rule?.rule_description || "",
            require_public_posting: rule?.require_public_posting ?? false,
            requires_bac: rule?.requires_bac ?? true,
            requires_bid_security: rule?.requires_bid_security ?? false,
            priority: rule?.priority ?? 1,
            active: rule?.active ?? true,
        });

        setError("");

    }, [show, rule]);

    const handleChange = (e) => {

        const {
            name,
            value,
            type,
        } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: type === "number" ? value : value,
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
        setError("");
        if (!form.procurement_category) {
            setError(
                "Please select a procurement category."
            );
            return;
        }

        if (!form.procurement_method.trim()) {
            setError(
                "Procurement method is required."
            );
            return;
        }

        if (
            form.minimum_amount === "" ||
            form.minimum_amount === null
        ) {
            setError(
                "Minimum amount is required."
            );
            return;
        }

        if (
            form.maximum_amount === "" ||
            form.maximum_amount === null
        ) {
            setError(
                "Maximum amount is required."
            );
            return;
        }

        const minimum = Number(
            form.minimum_amount
        );

        const maximum = Number(
            form.maximum_amount
        );

        if (
            Number.isNaN(minimum) ||
            Number.isNaN(maximum)
        ) {
            setError(
                "Please enter valid amount values."
            );
            return;
        }

        if (minimum < 0) {
            setError(
                "Minimum amount cannot be negative."
            );
            return;
        }

        if (maximum < 0) {
            setError(
                "Maximum amount cannot be negative."
            );
            return;
        }

        if (minimum > maximum) {
            setError(
                "Maximum amount must be greater than or equal to the minimum amount."
            );
            return;
        }

        if (
            !form.priority ||
            Number(form.priority) < 1
        ) {
            setError(
                "Priority must be at least 1."
            );
            return;
        }

        if (form.rule_type === "AMOUNT_AND_CONDITION") {
            if (!form.legal_reference.trim()) {
                setError(
                    "Legal reference is required for conditional rules."
                );
                return;
            }

            if (!form.applicability_conditions.trim()) {
                setError(
                    "Applicability conditions are required for conditional rules."
                );
                return;
            }
        }

        try {
            setSaving(true);
            await onSave({
                procurement_category: form.procurement_category,
                procurement_method: form.procurement_method.trim(),
                rule_type: form.rule_type,
                minimum_amount: form.minimum_amount,
                maximum_amount: form.maximum_amount,
                legal_reference: form.legal_reference.trim(),
                applicability_conditions: form.applicability_conditions.trim(),
                rule_description: form.rule_description.trim(),
                require_public_posting: form.require_public_posting,
                requires_bac: form.requires_bac,
                requires_bid_security: form.requires_bid_security,
                priority: Number(form.priority),
                active: form.active,
            });
        } catch (err) {

            console.error("Failed to save procurement rule:", err);
            const responseData = err?.response?.data;
            let backendError = responseData?.message || responseData?.detail;

            if (
                !backendError &&
                responseData &&
                typeof responseData === "object"
            ) {

                const firstField =
                    Object.values(responseData)
                        .flat()
                        .find(
                            (value) =>
                                typeof value === "string"
                        );

                backendError = firstField;
            }
            setError(backendError || err?.message || "Failed to save procurement rule.");

        } finally {
            setSaving(false);
        }
    };

    if (!show) return null;

    return (
        <div
            className="procurement-rule-modal-overlay"
            onMouseDown={(e) => {
                if (e.target === e.currentTarget && !saving
                ) {
                    onClose();
                }

            }}
        >

            <div className="procurement-rule-modal">

                {/* Header */}
                <div className="procurement-rule-modal-header">

                    <div className="procurement-rule-modal-title">

                        <div className="procurement-rule-modal-icon">
                            <Gavel
                                size={18}
                                strokeWidth={2}
                            />
                        </div>

                        <div>

                            <h2>
                                {isEditing
                                    ? "Edit Procurement Rule"
                                    : "Add Procurement Rule"}
                            </h2>

                            <p>
                                {isEditing
                                    ? "Update the procurement rule configuration."
                                    : "Define a procurement rule for your institution."}
                            </p>

                        </div>

                    </div>

                    <button
                        type="button"
                        className="procurement-rule-modal-close"
                        onClick={onClose}
                        disabled={saving}
                    >
                        <X size={19} />
                    </button>

                </div>

                {/* Body */}
                <form
                    onSubmit={handleSubmit}
                    className="procurement-rule-modal-body"
                >
                    {error && (
                        <div className="procurement-rule-modal-error">
                            {error}
                        </div>
                    )}

                    <div className="procurement-rule-two-column">

                        {/* LEFT COLUMN */}
                        <div className="procurement-rule-column">

                            <div className="procurement-rule-column-title">
                                Procurement Configuration
                            </div>

                            {/* Procurement Category */}
                            <div className="procurement-rule-form-group">

                                <label>
                                    Procurement Category
                                    <span>*</span>
                                </label>

                                <select
                                    name="procurement_category"
                                    value={form.procurement_category}
                                    onChange={handleChange}
                                    disabled={saving}
                                >
                                    <option value="">
                                        Select procurement category
                                    </option>

                                    {(procurementCategories || [])
                                        .filter(
                                            (category) =>
                                                category.active ||
                                                category.id ===
                                                form.procurement_category
                                        )
                                        .map((category) => (
                                            <option
                                                key={category.id}
                                                value={category.id}
                                            >
                                                {category.name}
                                            </option>
                                        ))}
                                </select>

                            </div>

                            {/* Procurement Method */}
                            <div className="procurement-rule-form-group">

                                <label>
                                    Procurement Method
                                    <span>*</span>
                                </label>

                                <input
                                    type="text"
                                    name="procurement_method"
                                    value={form.procurement_method}
                                    onChange={handleChange}
                                    placeholder="e.g. Competitive Bidding"
                                    maxLength={100}
                                    disabled={saving}
                                />

                            </div>

                            {/* Rule Type */}
                            <div className="procurement-rule-form-group">
                                <label>
                                    Rule Type
                                    <span>*</span>
                                </label>

                                <select
                                    name="rule_type"
                                    value={form.rule_type}
                                    onChange={handleChange}
                                    disabled={saving}
                                >
                                    <option value="AMOUNT_BASED">
                                        Amount Based
                                    </option>
                                    <option value="AMOUNT_AND_CONDITION">
                                        Amount + Conditions
                                    </option>
                                </select>

                                <small>
                                    Use Amount + Conditions when the amount threshold
                                    alone does not determine whether the procurement
                                    method applies.
                                </small>
                            </div>

                            {/* Amount Range */}
                            <div className="procurement-rule-amount-grid">

                                <div className="procurement-rule-form-group">

                                    <label>
                                        Minimum Amount
                                        <span>*</span>
                                    </label>

                                    <div className="procurement-rule-amount-input">

                                        <span>₱</span>

                                        <input
                                            type="number"
                                            name="minimum_amount"
                                            value={form.minimum_amount}
                                            onChange={handleChange}
                                            min="0"
                                            step="0.01"
                                            placeholder="0.00"
                                            disabled={saving}
                                        />

                                    </div>

                                </div>

                                <div className="procurement-rule-form-group">

                                    <label>
                                        Maximum Amount
                                        <span>*</span>
                                    </label>

                                    <div className="procurement-rule-amount-input">

                                        <span>₱</span>

                                        <input
                                            type="number"
                                            name="maximum_amount"
                                            value={form.maximum_amount}
                                            onChange={handleChange}
                                            min="0"
                                            step="0.01"
                                            placeholder="0.00"
                                            disabled={saving}
                                        />

                                    </div>

                                </div>

                            </div>

                            {/* Priority */}
                            <div className="procurement-rule-form-group">

                                <label>
                                    Priority
                                    <span>*</span>
                                </label>

                                <input
                                    type="number"
                                    name="priority"
                                    value={form.priority}
                                    onChange={handleChange}
                                    min="1"
                                    step="1"
                                    disabled={saving}
                                />

                                <small>
                                    Lower priority numbers are evaluated first when multiple rules apply.
                                </small>

                            </div>

                            {/* Legal Reference */}
                            <div className="procurement-rule-form-group">
                                <label>
                                    Legal Reference
                                    {form.rule_type === "AMOUNT_AND_CONDITION" && (
                                        <span>*</span>
                                    )}
                                </label>

                                <input
                                    type="text"
                                    name="legal_reference"
                                    value={form.legal_reference}
                                    onChange={handleChange}
                                    placeholder="e.g. RA 12009 / IRR Sec. 32"
                                    maxLength={255}
                                    disabled={saving}
                                />

                                <small>
                                    Cite the applicable RA 12009 / IRR section,
                                    GPPB issuance, or other governing reference.
                                </small>
                            </div>

                            {/* Applicability Conditions */}
                            <div className="procurement-rule-form-group">
                                <label>
                                    Applicability Conditions
                                    {form.rule_type === "AMOUNT_AND_CONDITION" && (
                                        <span>*</span>
                                    )}
                                </label>

                                <textarea
                                    name="applicability_conditions"
                                    value={form.applicability_conditions}
                                    onChange={handleChange}
                                    placeholder="State the conditions that must be satisfied before this rule can apply..."
                                    rows={5}
                                    disabled={saving}
                                />

                                <small>
                                    These conditions are for procurement personnel
                                    validation and should not be treated as a
                                    substitute for the governing law or guidelines.
                                </small>
                            </div>

                            {/* Description */}
                            <div className="procurement-rule-form-group">

                                <label>
                                    Rule Description
                                </label>

                                <textarea
                                    name="rule_description"
                                    value={form.rule_description}
                                    onChange={handleChange}
                                    placeholder="Describe when this rule applies..."
                                    rows={4}
                                    disabled={saving}
                                />

                            </div>

                        </div>


                        {/* RIGHT COLUMN */}
                        <div className="procurement-rule-column">

                            <div className="procurement-rule-column-title">
                                Procurement Requirements
                            </div>

                            <div className="procurement-rule-requirements">

                                <ToggleRow
                                    title="Public Posting Required"
                                    description="Requires the procurement opportunity to be publicly posted."
                                    checked={
                                        form.require_public_posting
                                    }
                                    onClick={() =>
                                        handleToggle(
                                            "require_public_posting"
                                        )
                                    }
                                    disabled={saving}
                                />

                                <ToggleRow
                                    title="BAC Review Required"
                                    description="Requires review or action by the Bids and Awards Committee."
                                    checked={
                                        form.requires_bac
                                    }
                                    onClick={() =>
                                        handleToggle(
                                            "requires_bac"
                                        )
                                    }
                                    disabled={saving}
                                />

                                <ToggleRow
                                    title="Bid Security Required"
                                    description="Requires bid security for this procurement rule."
                                    checked={
                                        form.requires_bid_security
                                    }
                                    onClick={() =>
                                        handleToggle(
                                            "requires_bid_security"
                                        )
                                    }
                                    disabled={saving}
                                />

                            </div>

                            {/* Active Rule */}
                            <div className="procurement-rule-active-box">

                                <ToggleRow
                                    title="Active Rule"
                                    description="Inactive rules will not be used for new procurement classifications."
                                    checked={form.active}
                                    onClick={() =>
                                        handleToggle("active")
                                    }
                                    disabled={saving}
                                    standalone
                                />

                            </div>

                        </div>

                    </div>


                    {/* Footer */}
                    <div className="procurement-rule-modal-footer">

                        <button
                            type="button"
                            className="procurement-rule-cancel"
                            onClick={onClose}
                            disabled={saving}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="procurement-rule-save"
                            disabled={saving}
                        >
                            {saving
                                ? "Saving..."
                                : isEditing
                                    ? "Save Changes"
                                    : "Add Rule"}
                        </button>

                    </div>

                </form>

            </div>

            <style>{`

            .procurement-rule-modal-overlay {
                position: fixed;
                inset: 0;
                z-index: 2000;
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 20px;
                background: rgba(20, 20, 20, 0.45);
                overflow-y: auto;
            }

            .procurement-rule-modal {
                width: 100%;
                max-width: 760px;
                margin: auto;
                background: ${WHITE};
                border-radius: 10px;
                box-shadow: 0 18px 50px rgba(0, 0, 0, 0.16);
                overflow: hidden;
            }

            /* ================================
            HEADER
            ================================= */

            .procurement-rule-modal-header {
                display: flex;
                align-items: flex-start;
                justify-content: space-between;
                padding: 20px 24px;
                border-bottom: 1px solid ${BORDER};
            }

            .procurement-rule-modal-title {
                display: flex;
                align-items: flex-start;
                gap: 12px;
            }

            .procurement-rule-modal-icon {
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

            .procurement-rule-modal-title h2 {
                margin: 0;
                color: ${INK};
                font-size: 16px;
                font-weight: 700;
                line-height: 1.3;
            }

            .procurement-rule-modal-title p {
                margin: 4px 0 0;
                color: ${MUTED};
                font-size: 11.5px;
                line-height: 1.4;
            }

            .procurement-rule-modal-close {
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
                transition: all 0.15s ease;
            }

            .procurement-rule-modal-close:hover {
                background: #F5F5F5;
                color: ${INK};
            }

            .procurement-rule-modal-close:disabled {
                opacity: 0.5;
                cursor: not-allowed;
            }


            /* ================================
            BODY
            ================================= */

            .procurement-rule-modal-body {
                padding: 24px;
            }

            .procurement-rule-two-column {
                display: grid;
                grid-template-columns:
                    minmax(0, 1fr)
                    minmax(0, 1fr);
                gap: 28px;
            }

            .procurement-rule-column {
                min-width: 0;
            }

            .procurement-rule-column-title {
                margin-bottom: 18px;
                padding-bottom: 10px;
                border-bottom: 1px solid ${BORDER};
                color: ${INK};
                font-size: 12.5px;
                font-weight: 700;
                line-height: 1.3;
            }


            /* ================================
            ERROR
            ================================= */

            .procurement-rule-modal-error {
                margin-bottom: 18px;
                padding: 10px 12px;
                border-radius: 6px;
                background: #FDECEC;
                border: 1px solid #F3CACA;
                color: #9B1C1C;
                font-size: 12px;
                line-height: 1.4;
            }


            /* ================================
            FORM GROUP
            ================================= */

            .procurement-rule-form-group {
                margin-bottom: 18px;
            }

            .procurement-rule-form-group label {
                display: block;
                margin-bottom: 7px;
                color: ${INK};
                font-size: 12px;
                font-weight: 600;
            }

            .procurement-rule-form-group label span {
                margin-left: 3px;
                color: ${CRIMSON};
            }

            .procurement-rule-form-group input,
            .procurement-rule-form-group select,
            .procurement-rule-form-group textarea {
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
                transition:
                    border-color 0.15s ease,
                    box-shadow 0.15s ease;
            }

            .procurement-rule-form-group input,
            .procurement-rule-form-group select {
                height: 40px;
            }

            .procurement-rule-form-group textarea {
                min-height: 96px;
                resize: vertical;
                line-height: 1.45;
            }

            .procurement-rule-form-group input:focus,
            .procurement-rule-form-group select:focus,
            .procurement-rule-form-group textarea:focus {
                border-color: ${CRIMSON};
                box-shadow: 0 0 0 2px ${CRIMSON_LIGHT};
            }

            .procurement-rule-form-group input::placeholder,
            .procurement-rule-form-group textarea::placeholder {
                color: #A5A5A5;
            }

            .procurement-rule-form-group input:disabled,
            .procurement-rule-form-group select:disabled,
            .procurement-rule-form-group textarea:disabled {
                background: #F7F7F7;
                cursor: not-allowed;
            }

            .procurement-rule-form-group small {
                display: block;
                margin-top: 5px;
                color: ${MUTED};
                font-size: 10px;
                line-height: 1.4;
            }


            /* ================================
            AMOUNT FIELDS
            ================================= */

            .procurement-rule-amount-grid {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 12px;
            }

            .procurement-rule-amount-input {
                position: relative;
                width: 100%;
            }

            .procurement-rule-amount-input > span {
                position: absolute;
                left: 11px;
                top: 50%;
                transform: translateY(-50%);
                color: ${MUTED};
                font-size: 12px;
                pointer-events: none;
                z-index: 1;
            }

            .procurement-rule-amount-input input {
                padding-left: 26px;
            }


            /* ================================
            REQUIREMENTS
            ================================= */

            .procurement-rule-requirements {
                padding: 4px 14px;
                border: 1px solid ${BORDER};
                border-radius: 8px;
                background: #FCFCFC;
            }

            .procurement-rule-toggle-row {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 18px;
                padding: 14px 0;
                border-bottom: 1px solid ${BORDER};
            }

            .procurement-rule-toggle-row:last-child {
                border-bottom: none;
            }

            .procurement-rule-toggle-row.standalone {
                padding: 14px;
                border: 1px solid ${BORDER};
                border-radius: 8px;
                background: #FCFCFC;
            }

            .procurement-rule-toggle-title {
                color: ${INK};
                font-size: 12px;
                font-weight: 700;
                line-height: 1.3;
            }

            .procurement-rule-toggle-description {
                max-width: 360px;
                margin-top: 4px;
                color: ${MUTED};
                font-size: 10.5px;
                line-height: 1.45;
            }

            .procurement-rule-toggle {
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

            .procurement-rule-toggle span {
                position: absolute;
                top: 3px;
                left: 3px;
                width: 17px;
                height: 17px;
                border-radius: 50%;
                background: ${WHITE};
                box-shadow:
                    0 1px 3px rgba(0, 0, 0, 0.18);
                transition: transform 0.15s ease;
            }

            .procurement-rule-toggle.active {
                background: ${CRIMSON};
            }

            .procurement-rule-toggle.active span {
                transform: translateX(19px);
            }

            .procurement-rule-toggle:disabled {
                opacity: 0.55;
                cursor: not-allowed;
            }

            .procurement-rule-active-box {
                margin-top: 16px;
            }


            /* ================================
            FOOTER
            ================================= */

            .procurement-rule-modal-footer {
                display: flex;
                align-items: center;
                justify-content: flex-end;
                gap: 9px;
                margin-top: 24px;
                padding-top: 18px;
                border-top: 1px solid ${BORDER};
            }

            .procurement-rule-cancel,
            .procurement-rule-save {
                height: 36px;
                padding: 0 16px;
                border-radius: 6px;
                font-family: inherit;
                font-size: 11.5px;
                font-weight: 600;
                cursor: pointer;
                transition: all 0.15s ease;
            }

            .procurement-rule-cancel {
                border: 1px solid ${BORDER};
                background: ${WHITE};
                color: ${INK};
            }

            .procurement-rule-cancel:hover {
                background: #F7F7F7;
                border-color: #D5D5D5;
            }

            .procurement-rule-save {
                border: 1px solid ${CRIMSON};
                background: ${CRIMSON};
                color: var(--brand-primary-foreground);
            }

            .procurement-rule-save:hover {
                background: var(--brand-primary-hover);
                border-color: var(--brand-primary-hover);
            }

            .procurement-rule-cancel:disabled,
            .procurement-rule-save:disabled {
                opacity: 0.6;
                cursor: not-allowed;
            }


            /* ================================
            TABLET
            ================================= */

            @media (max-width: 768px) {

                .procurement-rule-modal-overlay {
                    padding: 16px;
                    align-items: center;
                }

                .procurement-rule-modal {
                    max-width: 620px;
                }

                .procurement-rule-two-column {
                    grid-template-columns: 1fr;
                    gap: 24px;
                }

                .procurement-rule-column + .procurement-rule-column {
                    padding-top: 2px;
                }

            }


            /* ================================
            MOBILE
            ================================= */

            @media (max-width: 576px) {

                .procurement-rule-modal-overlay {
                    padding: 10px;
                    align-items: flex-start;
                }

                .procurement-rule-modal {
                    width: 100%;
                    max-height: calc(100vh - 20px);
                    margin: 10px 0;
                    border-radius: 9px;
                    overflow-y: auto;
                }

                .procurement-rule-modal-header {
                    padding: 17px;
                }

                .procurement-rule-modal-body {
                    padding: 17px;
                }

                .procurement-rule-modal-title {
                    gap: 10px;
                }

                .procurement-rule-modal-icon {
                    width: 34px;
                    height: 34px;
                }

                .procurement-rule-modal-title h2 {
                    font-size: 15px;
                }

                .procurement-rule-modal-title p {
                    font-size: 10.5px;
                }

                .procurement-rule-two-column {
                    gap: 22px;
                }

                .procurement-rule-column-title {
                    margin-bottom: 15px;
                }

                .procurement-rule-amount-grid {
                    grid-template-columns: 1fr;
                    gap: 0;
                }

                .procurement-rule-toggle-row {
                    align-items: flex-start;
                }

                .procurement-rule-toggle-description {
                    max-width: none;
                }

                .procurement-rule-modal-footer {
                    position: sticky;
                    bottom: 0;
                    margin-left: -17px;
                    margin-right: -17px;
                    margin-bottom: -17px;
                    padding: 14px 17px;
                    background: ${WHITE};
                    z-index: 2;
                }

            }


            /* ================================
            SMALL MOBILE
            ================================= */

            @media (max-width: 400px) {

                .procurement-rule-modal-header {
                    padding: 15px;
                }

                .procurement-rule-modal-body {
                    padding: 15px;
                }

                .procurement-rule-modal-title h2 {
                    font-size: 14px;
                }

                .procurement-rule-modal-title p {
                    font-size: 10px;
                }

                .procurement-rule-modal-footer {
                    margin-left: -15px;
                    margin-right: -15px;
                    margin-bottom: -15px;
                    padding-left: 15px;
                    padding-right: 15px;
                }

                .procurement-rule-cancel,
                .procurement-rule-save {
                    flex: 1;
                    padding: 0 10px;
                }

            }

            `}</style>

        </div>
    );
};


/* Toggle Component */

const ToggleRow = ({
    title,
    description,
    checked,
    onClick,
    disabled,
    standalone = false,
}) => {

    return (
        <div
            className={
                standalone
                    ? "procurement-rule-toggle-row standalone"
                    : "procurement-rule-toggle-row"
            }
        >

            <div>

                <div className="procurement-rule-toggle-title">
                    {title}
                </div>

                <div className="procurement-rule-toggle-description">
                    {description}
                </div>

            </div>

            <button
                type="button"
                className={
                    checked
                        ? "procurement-rule-toggle active"
                        : "procurement-rule-toggle"
                }
                onClick={onClick}
                disabled={disabled}
                aria-label={`Toggle ${title}`}
            >
                <span />
            </button>

        </div>
    );
};

export default ProcurementRuleModal;
