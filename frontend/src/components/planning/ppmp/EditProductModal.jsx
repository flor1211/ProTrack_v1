import { useEffect, useMemo, useState } from "react";
import { Modal, Form } from "react-bootstrap";

import {
    editProduct,
    getProductEditOptions,
} from "../../../services/planningService";
import BudgetObjectCell from "../../procurement/BudgetObjectCell";
import { useAlert } from "../../../contexts/useAlert";

const CRIMSON = "var(--brand-primary)";
const INK = "#1A1A1A";
const MUTED = "#8A8A8A";
const BORDER = "#E5E1DC";

const fontFamily =
    'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';

const emptyForm = {
    name: "",
    procurement_category: "",
    item_category: "",
    standardized_item: "",
    unit: "",
};

const getValueId = (value) => {
    if (!value) return "";

    if (typeof value === "object") {
        return value?.id || "";
    }

    return value;
};

const getValueName = (value) => {
    if (!value) return "";

    if (typeof value === "object") {
        return value?.name || value?.code || "";
    }

    return value;
};

const findOptionId = (options, value, extraMatcher = null) => {
    const directId = getValueId(value);

    if (directId && options.some((option) => String(option.id) === String(directId))) {
        return directId;
    }

    const name = getValueName(value).trim().toLowerCase();

    if (!name) return "";

    const match = options.find((option) => {
        if (extraMatcher && !extraMatcher(option)) {
            return false;
        }

        return String(option.name || "")
            .trim()
            .toLowerCase() === name;
    });

    return match?.id || "";
};

const EditProductModal = ({
    show,
    product,
    onClose,
    onSaved,
}) => {
    const { showAlert } = useAlert();
    const [loadingOptions, setLoadingOptions] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const [options, setOptions] = useState({
        procurement_categories: [],
        item_categories: [],
        standardized_items: [],
    });

    const [formData, setFormData] = useState(emptyForm);

    useEffect(() => {
        if (!show) return;

        loadOptions();
    }, [show]);

    useEffect(() => {
        if (!show || !product) return;

        const procurementCategories =
            options.procurement_categories || [];
        const itemCategories =
            options.item_categories || [];
        const standardizedItems =
            options.standardized_items || [];

        // The PPMP details response may return these fields as names,
        // while the edit endpoint requires IDs. Resolve by ID first,
        // then fall back to name matching.
        const procurementCategoryId = findOptionId(
            procurementCategories,
            product.procurement_category ||
            product.procurement_category_id
        );

        const itemCategoryId = findOptionId(
            itemCategories,
            product.item_category ||
            product.item_category_id,
            (option) =>
                !procurementCategoryId ||
                String(option.procurement_category_id) ===
                String(procurementCategoryId)
        );

        const standardizedItemId = findOptionId(
            standardizedItems,
            product.standardized_item ||
            product.standardized_item_id,
            (option) =>
                !itemCategoryId ||
                String(option.item_category_id) ===
                String(itemCategoryId)
        );

        setFormData({
            name:
                product.name ||
                product.product_name ||
                "",
            procurement_category: procurementCategoryId,
            item_category: itemCategoryId,
            standardized_item: standardizedItemId,
            unit: product.unit || "",
        });

        setError("");
    }, [show, product, options]);

    const loadOptions = async () => {
        try {
            setLoadingOptions(true);
            setError("");

            const response = await getProductEditOptions();

            if (response?.data?.success === false) {
                throw new Error(
                    response?.data?.message ||
                    "Failed to load product edit options."
                );
            }

            setOptions(
                response?.data?.data || {
                    procurement_categories: [],
                    item_categories: [],
                    standardized_items: [],
                }
            );
        } catch (err) {
            console.error(
                "Failed to load product edit options:",
                err
            );

            setError(
                err?.response?.data?.message ||
                err?.message ||
                "Failed to load product edit options."
            );
        } finally {
            setLoadingOptions(false);
        }
    };

    const availableItemCategories = useMemo(() => {
        return (options.item_categories || []).filter(
            (category) =>
                !formData.procurement_category ||
                String(category.procurement_category_id) ===
                String(formData.procurement_category)
        );
    }, [
        options.item_categories,
        formData.procurement_category,
    ]);

    const availableStandardizedItems = useMemo(() => {
        return (options.standardized_items || []).filter(
            (item) =>
                !formData.item_category ||
                String(item.item_category_id) ===
                String(formData.item_category)
        );
    }, [
        options.standardized_items,
        formData.item_category,
    ]);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
            ...(name === "procurement_category"
                ? {
                    item_category: "",
                    standardized_item: "",
                }
                : {}),
            ...(name === "item_category"
                ? {
                    standardized_item: "",
                }
                : {}),
        }));
    };

    const handleClose = () => {
        if (saving) return;

        setError("");
        setFormData(emptyForm);
        onClose?.();
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!product?.id) {
            setError("Product ID is missing.");
            return;
        }

        const name = formData.name.trim();
        const unit = formData.unit.trim();

        if (!name) {
            setError("Product name is required.");
            return;
        }

        if (!formData.procurement_category) {
            setError("Please select a procurement category.");
            return;
        }

        if (!formData.item_category) {
            setError("Please select an item category.");
            return;
        }

        if (!formData.standardized_item) {
            setError("Please select a standardized item.");
            return;
        }

        if (!unit) {
            setError("Unit is required.");
            return;
        }

        try {
            setSaving(true);
            setError("");

            await editProduct(product.id, {
                name,
                procurement_category:
                    formData.procurement_category,
                item_category: formData.item_category,
                standardized_item:
                    formData.standardized_item,
                unit,
            });

            showAlert({ type: "success", message: "Product updated successfully." });

            await onSaved?.();
        } catch (err) {
            console.error(
                "Failed to update product:",
                err
            );

            setError(
                err?.response?.data?.message ||
                err?.response?.data?.detail ||
                "Failed to update product."
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <Modal
            show={show}
            onHide={handleClose}
            centered
            size="lg"
            backdrop="static"
        >
            <Modal.Header
                closeButton={!saving}
                style={{
                    borderBottom:
                        `1px solid ${BORDER}`,
                }}
            >
                <Modal.Title
                    className="fw-bold"
                    style={{
                        color: CRIMSON,
                        fontSize: "1.1rem",
                    }}
                >
                    Edit Product
                </Modal.Title>
            </Modal.Header>

            <Form onSubmit={handleSubmit}>
                <Modal.Body>
                    <div
                        className="small text-muted mb-4"
                        style={{ fontFamily }}
                    >
                        Update the product master information before
                        Procurement Head approval. PPMP specification,
                        quantity, cost, purpose, and quarter allocation
                        are not changed here.
                    </div>

                    {error && (
                        <div className="alert alert-danger mb-4">
                            {error}
                        </div>
                    )}

                    {loadingOptions ? (
                        <div
                            className="d-flex justify-content-center align-items-center py-5"
                            style={{ fontFamily }}
                        >
                            <div
                                className="spinner-border"
                                style={{ color: CRIMSON }}
                            />
                        </div>
                    ) : (
                        <>
                            <div className="mb-4">
                                <Form.Label className="fw-semibold">Budget Object</Form.Label>
                                <BudgetObjectCell
                                    code={product?.budget_object_code}
                                    name={product?.budget_object_name}
                                    source={product?.budget_object_source}
                                    confidence={product?.budget_object_confidence}
                                    reasoning={product?.budget_object_reasoning}
                                    reviewRequired={product?.budget_object_review_required}
                                    variant="detailed"
                                />
                            </div>

                            <div className="mb-4">
                                <Form.Label className="fw-semibold">
                                    Product Name
                                </Form.Label>
                                <Form.Control
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="Enter product name"
                                    disabled={saving}
                                />
                            </div>

                            <div className="row">
                                <div className="col-md-6 mb-4">
                                    <Form.Label className="fw-semibold">
                                        Procurement Category
                                    </Form.Label>
                                    <Form.Select
                                        name="procurement_category"
                                        value={
                                            formData.procurement_category
                                        }
                                        onChange={handleChange}
                                        disabled={saving}
                                    >
                                        <option value="">
                                            Select procurement category
                                        </option>

                                        {options.procurement_categories.map(
                                            (category) => (
                                                <option
                                                    key={category.id}
                                                    value={category.id}
                                                >
                                                    {category.name}
                                                </option>
                                            )
                                        )}
                                    </Form.Select>
                                </div>

                                <div className="col-md-6 mb-4">
                                    <Form.Label className="fw-semibold">
                                        Item Category
                                    </Form.Label>
                                    <Form.Select
                                        name="item_category"
                                        value={
                                            formData.item_category
                                        }
                                        onChange={handleChange}
                                        disabled={
                                            saving ||
                                            !formData.procurement_category
                                        }
                                    >
                                        <option value="">
                                            Select item category
                                        </option>

                                        {availableItemCategories.map(
                                            (category) => (
                                                <option
                                                    key={category.id}
                                                    value={category.id}
                                                >
                                                    {category.name}
                                                </option>
                                            )
                                        )}
                                    </Form.Select>
                                </div>
                            </div>

                            <div className="row">
                                <div className="col-md-8 mb-2">
                                    <Form.Label className="fw-semibold">
                                        Standardized Item
                                    </Form.Label>
                                    <Form.Select
                                        name="standardized_item"
                                        value={
                                            formData.standardized_item
                                        }
                                        onChange={handleChange}
                                        disabled={
                                            saving ||
                                            !formData.item_category
                                        }
                                    >
                                        <option value="">
                                            Select standardized item
                                        </option>

                                        {availableStandardizedItems.map(
                                            (item) => (
                                                <option
                                                    key={item.id}
                                                    value={item.id}
                                                >
                                                    {item.name}
                                                </option>
                                            )
                                        )}
                                    </Form.Select>
                                </div>

                                <div className="col-md-4 mb-2">
                                    <Form.Label className="fw-semibold">
                                        Unit
                                    </Form.Label>
                                    <Form.Control
                                        type="text"
                                        name="unit"
                                        value={formData.unit}
                                        onChange={handleChange}
                                        placeholder="e.g. unit"
                                        disabled={saving}
                                    />
                                </div>
                            </div>
                        </>
                    )}
                </Modal.Body>

                <Modal.Footer
                    style={{
                        borderTop:
                            `1px solid ${BORDER}`,
                    }}
                >
                    <button
                        type="button"
                        className="btn btn-light"
                        onClick={handleClose}
                        disabled={saving}
                        style={{
                            border:
                                `1px solid ${BORDER}`,
                        }}
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        className="btn"
                        disabled={
                            saving || loadingOptions
                        }
                        style={{
                            backgroundColor: CRIMSON,
                            borderColor: CRIMSON,
                            color: "var(--brand-primary-foreground)",
                            fontWeight: 600,
                        }}
                    >
                        {saving
                            ? "Saving..."
                            : "Save Changes"}
                    </button>
                </Modal.Footer>
            </Form>
        </Modal>
    );
};

export default EditProductModal;
