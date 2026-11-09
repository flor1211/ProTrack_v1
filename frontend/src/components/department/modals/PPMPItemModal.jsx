import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

import { useAlert } from "../../../contexts/useAlert";

import {
    addPPMPItem,
    updatePPMPItem,
    getApprovedProducts,
} from "../../../services/planningService";

const CRIMSON = "var(--brand-primary)";
const CRIMSON_DARK = "var(--brand-primary-hover)";
const SEMANTIC_RED = "#C0392B";
const BORDER = "#e8e6e1";
const MUTED = "#6b7280";
const INK = "#1a1a1a";
const LIGHT_BG = "#f8f8f7";

const fontFamily =
    "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";

const HoverButton = ({
    style,
    variant = "outline",
    children,
    type = "button",
    ...props
}) => {
    const [hover, setHover] = useState(false);

    const hoverStyle =
        variant === "solid"
            ? {
                backgroundColor: hover
                    ? CRIMSON_DARK
                    : style.backgroundColor,
            }
            : {
                backgroundColor: hover ? "#f4f4f4" : style.backgroundColor,
                border: style.border,
            };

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

const readOnlyStyle = {
    ...inputStyle,
    backgroundColor: LIGHT_BG,
    color: "#555",
    cursor: "not-allowed",
};

const emptyForm = {
    product: "",
    requested_product_name: "",
    specification: "",
    reason: "",
    quantity: "",
    unit: "",
    estimated_unit_cost: "",
    quarter_allocations: {
        Q1: "",
        Q2: "",
        Q3: "",
        Q4: "",
    },
};

export default function PPMPItemModal({
    show,
    onClose,
    onSuccess,
    ppmpId,
    item,
}) {
    const isEdit = !!item;

    const { showAlert } = useAlert();

    const [formData, setFormData] = useState(emptyForm);

    const [products, setProducts] = useState([]);
    const [loadingProducts, setLoadingProducts] = useState(false);
    const [loading, setLoading] = useState(false);

    /*
     * Determines whether the user is adding a new Product
     * instead of selecting from the existing Product List.
     */
    const [isNewProduct, setIsNewProduct] = useState(false);

    /*
     * Load approved Product List whenever modal opens.
     */
    useEffect(() => {
        if (!show) return;

        const loadProducts = async () => {
            setLoadingProducts(true);

            try {
                const response = await getApprovedProducts();

                const data = response.data?.data || [];

                setProducts(data);
            } catch (err) {
                console.error(err);

                showAlert({
                    type: "failed",
                    title: "Failed to load products",
                    message:
                        err.response?.data?.message ||
                        "Unable to load the approved Product List.",
                });
            } finally {
                setLoadingProducts(false);
            }
        };

        loadProducts();
    }, [show]);

    /*
     * Populate form for Add/Edit.
     */
    useEffect(() => {
        if (!show) return;

        if (item) {
            const quarterAllocations = {
                Q1: "",
                Q2: "",
                Q3: "",
                Q4: "",
            };

            if (Array.isArray(item.quarter_allocations)) {
                item.quarter_allocations.forEach((allocation) => {
                    if (
                        Object.prototype.hasOwnProperty.call(
                            quarterAllocations,
                            allocation.quarter
                        )
                    ) {
                        quarterAllocations[allocation.quarter] =
                            allocation.quantity;
                    }
                });
            }

            const editingNewProduct =
                !item.product &&
                (item.status === "FOR_REVIEW" ||
                    item.status === "REJECTED");

            setIsNewProduct(editingNewProduct);

            setFormData({
                product: item.product || "",
                requested_product_name:
                    item.requested_product_name || "",
                specification: item.specification || "",
                reason: item.reason || "",
                quantity: item.quantity || "",
                unit: item.unit || "",
                estimated_unit_cost: item.estimated_unit_cost || "",
                quarter_allocations: quarterAllocations,
            });
        } else {
            setIsNewProduct(false);

            setFormData({
                ...emptyForm,
                quarter_allocations: {
                    Q1: "",
                    Q2: "",
                    Q3: "",
                    Q4: "",
                },
            });
        }
    }, [show, item]);

    /*
     * Selected Product.
     */
    const selectedProduct = useMemo(() => {
        return products.find(
            (product) => String(product.id) === String(formData.product)
        );
    }, [products, formData.product]);

    /*
     * Automatically calculate total item cost.
     */
    const estimatedTotalCost = useMemo(() => {
        const quantity = Number(formData.quantity) || 0;
        const unitCost = Number(formData.estimated_unit_cost) || 0;

        return quantity * unitCost;
    }, [formData.quantity, formData.estimated_unit_cost]);

    /*
     * Calculate total quarter allocation.
     */
    const quarterTotal = useMemo(() => {
        return Object.values(formData.quarter_allocations).reduce(
            (total, value) => total + (Number(value) || 0),
            0
        );
    }, [formData.quarter_allocations]);

    const itemQuantity = Number(formData.quantity) || 0;

    const quarterAllocationValid =
        itemQuantity > 0 && quarterTotal === itemQuantity;

    /*
     * Switch to New Product mode.
     */
    const handleAddNewProduct = () => {
        setIsNewProduct(true);

        setFormData((prev) => ({
            ...prev,
            product: "",
            unit: "",
        }));
    };

    /*
     * Switch back to Product List mode.
     */
    const handleUseProductList = () => {
        setIsNewProduct(false);

        setFormData((prev) => ({
            ...prev,
            requested_product_name: "",
            product: "",
            unit: "",
        }));
    };

    /*
     * Existing Product selection.
     */
    const handleProductChange = (e) => {
        const productId = e.target.value;

        if (productId === "__NEW_PRODUCT__") {
            handleAddNewProduct();
            return;
        }

        const product = products.find(
            (product) => String(product.id) === String(productId)
        );

        setIsNewProduct(false);

        setFormData((prev) => ({
            ...prev,
            product: productId,
            requested_product_name: "",
            unit: product?.unit || "",
        }));
    };

    /*
     * Normal fields.
     */
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    /*
     * Quarter fields.
     */
    const handleQuarterChange = (quarter, value) => {
        setFormData((prev) => ({
            ...prev,
            quarter_allocations: {
                ...prev.quarter_allocations,
                [quarter]: value,
            },
        }));
    };

    /*
     * Submit.
     */
    const handleSubmit = async (e) => {
        e.preventDefault();

        /*
         * Existing Product validation.
         */
        if (!isNewProduct && !formData.product) {
            showAlert({
                type: "failed",
                title: "Product Required",
                message: "Please select a product from the Product List.",
            });

            return;
        }

        /*
         * New Product validation.
         */
        if (
            isNewProduct &&
            !formData.requested_product_name.trim()
        ) {
            showAlert({
                type: "failed",
                title: "Product Name Required",
                message: "Please enter the name of the product you need.",
            });

            return;
        }

        /*
         * Specification validation.
         */
        if (!formData.specification.trim()) {
            showAlert({
                type: "failed",
                title: "Specification Required",
                message:
                    "Please enter the confirmed product specification.",
            });

            return;
        }

        /*
         * Reason / Purpose validation.
         *
         * The current backend requires this field when creating
         * a PPMP item, so it is required for both existing and
         * new products.
         */
        if (!formData.reason.trim()) {
            showAlert({
                type: "failed",
                title: "Reason / Purpose Required",
                message:
                    "Please provide the reason or purpose for this PPMP item.",
            });

            return;
        }

        /*
         * Unit validation for New Product.
         */
        if (isNewProduct && !formData.unit.trim()) {
            showAlert({
                type: "failed",
                title: "Unit Required",
                message: "Please enter the unit for the new product.",
            });

            return;
        }

        /*
         * Quantity validation.
         */
        const quantity = Number(formData.quantity);

        if (!Number.isInteger(quantity) || quantity <= 0) {
            showAlert({
                type: "failed",
                title: "Invalid Quantity",
                message:
                    "Quantity must be a whole number greater than zero.",
            });

            return;
        }

        /*
         * Unit Cost validation.
         */
        const unitCost = Number(formData.estimated_unit_cost);

        if (!unitCost || unitCost <= 0) {
            showAlert({
                type: "failed",
                title: "Invalid Unit Cost",
                message:
                    "Estimated unit cost must be greater than zero.",
            });

            return;
        }

        /*
         * Quarter allocation validation.
         */
        if (!quarterAllocationValid) {
            showAlert({
                type: "failed",
                title: "Invalid Quarter Allocation",
                message:
                    "The total quantity allocated to the quarters must equal the PPMP item quantity.",
            });

            return;
        }

        /*
         * Convert the UI object:
         *
         * {
         *   Q1: "10",
         *   Q2: "",
         *   Q3: "5",
         *   Q4: ""
         * }
         *
         * into the backend format:
         *
         * [
         *   { quarter: "Q1", quantity: 10 },
         *   { quarter: "Q3", quantity: 5 }
         * ]
         */
        const quarter_allocations = Object.entries(
            formData.quarter_allocations
        )
            .filter(([, value]) => Number(value) > 0)
            .map(([quarter, value]) => ({
                quarter,
                quantity: Number(value),
            }));

        /*
         * Prepare payload.
         *
         * Existing Product:
         * product = Product UUID
         * requested_product_name = null
         *
         * New Product:
         * product = null
         * requested_product_name = entered product name
         */
        const payload = {
            product: isNewProduct ? null : formData.product,

            requested_product_name: isNewProduct
                ? formData.requested_product_name.trim()
                : null,

            specification: formData.specification.trim(),

            reason: formData.reason.trim(),

            quantity,

            unit: isNewProduct
                ? formData.unit.trim()
                : selectedProduct?.unit || formData.unit,

            estimated_unit_cost: unitCost,

            quarter_allocations,
        };

        setLoading(true);

        try {
            if (isEdit) {
                await updatePPMPItem(item.id, payload);

                showAlert({
                    type: "success",
                    title: "Success",
                    message: "PPMP item updated successfully.",
                });
            } else {
                await addPPMPItem(ppmpId, payload);

                showAlert({
                    type: "success",
                    title: "Success",
                    message: isNewProduct
                        ? "PPMP item added and submitted for product review."
                        : "PPMP item added successfully.",
                });
            }

            onSuccess();
            onClose();
        } catch (err) {
            console.error(err);

            showAlert({
                type: "failed",
                title: "Unable to Save Item",
                message:
                    err.response?.data?.message ||
                    "Failed to save the PPMP item. Please try again.",
            });
        } finally {
            setLoading(false);
        }
    };

    if (!show) return null;

    const quarterDifference = itemQuantity - quarterTotal;

    const modal = (
        <div
            className="department-ppmp-item-modal"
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
            onClick={(e) =>
                e.target === e.currentTarget &&
                !loading &&
                onClose()
            }
        >
            <style>
                {`
                    @keyframes protrackSpin {
                        to {
                            transform: rotate(360deg);
                        }
                    }
                    .department-ppmp-item-modal input:focus:not(.is-invalid):not(.is-valid),
                    .department-ppmp-item-modal select:focus:not(.is-invalid):not(.is-valid),
                    .department-ppmp-item-modal textarea:focus:not(.is-invalid):not(.is-valid) {
                        border-color: var(--brand-primary) !important;
                        box-shadow: 0 0 0 3px var(--brand-primary-soft) !important;
                    }
                `}
            </style>

            <div
                style={{
                    backgroundColor: "#fff",
                    borderRadius: "16px",
                    width: "100%",
                    maxWidth: "680px",
                    boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
                    maxHeight: "90vh",
                    display: "flex",
                    flexDirection: "column",
                }}
            >
                <form
                    onSubmit={handleSubmit}
                    style={{
                        display: "flex",
                        flexDirection: "column",
                        minHeight: 0,
                    }}
                >
                    {/* Header */}
                    <div style={{ padding: "24px 24px 0" }}>
                        <div
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                marginBottom: "16px",
                            }}
                        >
                            <div>
                                <h2
                                    style={{
                                        margin: 0,
                                        fontSize: "17px",
                                        fontWeight: 700,
                                        color: CRIMSON,
                                    }}
                                >
                                    {isEdit
                                        ? "Edit PPMP Item"
                                        : "Add PPMP Item"}
                                </h2>

                                <p
                                    style={{
                                        margin: "5px 0 0",
                                        fontSize: "12px",
                                        color: MUTED,
                                    }}
                                >
                                    {isNewProduct
                                        ? "Request a new product for this PPMP item."
                                        : "Select an approved product and provide its planned details."}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={onClose}
                                disabled={loading}
                                style={{
                                    background: "none",
                                    border: "none",
                                    cursor: loading
                                        ? "not-allowed"
                                        : "pointer",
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

                        <div
                            style={{
                                height: "0.5px",
                                backgroundColor: BORDER,
                            }}
                        />
                    </div>

                    {/* Body */}
                    <div
                        style={{
                            padding: "20px 24px",
                            overflowY: "auto",
                        }}
                    >
                        {/* Product */}
                        <div style={{ marginBottom: "16px" }}>
                            <div
                                style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                    marginBottom: "6px",
                                }}
                            >
                                <label
                                    style={{
                                        ...fieldLabelStyle,
                                        marginBottom: 0,
                                    }}
                                >
                                    Product *
                                </label>

                                {!isNewProduct && (
                                    <button
                                        type="button"
                                        onClick={handleAddNewProduct}
                                        disabled={
                                            loading ||
                                            loadingProducts
                                        }
                                        style={{
                                            border: "none",
                                            background: "none",
                                            color: CRIMSON,
                                            fontSize: "12px",
                                            fontWeight: 700,
                                            cursor:
                                                loading ||
                                                    loadingProducts
                                                    ? "not-allowed"
                                                    : "pointer",
                                            padding: 0,
                                        }}
                                    >
                                        + Add New Product
                                    </button>
                                )}
                            </div>

                            {isNewProduct ? (
                                <div>
                                    <input
                                        type="text"
                                        name="requested_product_name"
                                        value={
                                            formData.requested_product_name
                                        }
                                        onChange={handleChange}
                                        style={inputStyle}
                                        placeholder="Enter the product name"
                                        disabled={loading}
                                        autoFocus
                                        required
                                    />

                                    <div
                                        style={{
                                            marginTop: "7px",
                                            padding: "10px 11px",
                                            borderRadius: "8px",
                                            backgroundColor: "var(--brand-primary-soft)",
                                            border: "1px solid var(--brand-primary-border)",
                                            color: CRIMSON,
                                            fontSize: "11px",
                                            lineHeight: 1.5,
                                        }}
                                    >
                                        This product is not yet in the
                                        approved Product List. It will be
                                        submitted for review by the
                                        Procurement Office.
                                    </div>

                                    <button
                                        type="button"
                                        onClick={handleUseProductList}
                                        disabled={loading}
                                        style={{
                                            marginTop: "8px",
                                            border: "none",
                                            background: "none",
                                            padding: 0,
                                            color: MUTED,
                                            fontSize: "12px",
                                            cursor: loading
                                                ? "not-allowed"
                                                : "pointer",
                                            textDecoration:
                                                "underline",
                                        }}
                                    >
                                        Select from Product List instead
                                    </button>
                                </div>
                            ) : (
                                <select
                                    style={{
                                        ...inputStyle,
                                        backgroundColor: "#fff",
                                        cursor: loadingProducts
                                            ? "wait"
                                            : "pointer",
                                    }}
                                    value={formData.product}
                                    onChange={handleProductChange}
                                    disabled={
                                        loading ||
                                        loadingProducts
                                    }
                                    required
                                >
                                    <option value="">
                                        {loadingProducts
                                            ? "Loading approved products..."
                                            : "Select Product"}
                                    </option>

                                    {products.map((product) => (
                                        <option
                                            key={product.id}
                                            value={product.id}
                                        >
                                            {product.name}
                                        </option>
                                    ))}

                                    <option value="__NEW_PRODUCT__">
                                        + Add New Product
                                    </option>
                                </select>
                            )}
                        </div>

                        {/* Product Classification */}
                        {!isNewProduct && selectedProduct && (
                            <div
                                style={{
                                    backgroundColor: LIGHT_BG,
                                    border: `1px solid ${BORDER}`,
                                    borderRadius: "10px",
                                    padding: "12px",
                                    marginBottom: "16px",
                                }}
                            >
                                <div
                                    style={{
                                        display: "grid",
                                        gridTemplateColumns:
                                            "repeat(3, 1fr)",
                                        gap: "12px",
                                    }}
                                >
                                    <div>
                                        <div style={fieldLabelStyle}>
                                            Procurement Category
                                        </div>

                                        <div
                                            style={{
                                                fontSize: "13px",
                                                fontWeight: 600,
                                                color: INK,
                                            }}
                                        >
                                            {selectedProduct.procurement_category ||
                                                "—"}
                                        </div>
                                    </div>

                                    <div>
                                        <div style={fieldLabelStyle}>
                                            Item Category
                                        </div>

                                        <div
                                            style={{
                                                fontSize: "13px",
                                                fontWeight: 600,
                                                color: INK,
                                            }}
                                        >
                                            {selectedProduct.item_category ||
                                                "—"}
                                        </div>
                                    </div>

                                    <div>
                                        <div style={fieldLabelStyle}>
                                            Standardized Item
                                        </div>

                                        <div
                                            style={{
                                                fontSize: "13px",
                                                fontWeight: 600,
                                                color: INK,
                                            }}
                                        >
                                            {selectedProduct.standardized_item ||
                                                "—"}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* New Product Information */}
                        {isNewProduct && (
                            <div
                                style={{
                                    backgroundColor: LIGHT_BG,
                                    border: `1px solid ${BORDER}`,
                                    borderRadius: "10px",
                                    padding: "12px",
                                    marginBottom: "16px",
                                }}
                            >
                                <div
                                    style={{
                                        fontSize: "12px",
                                        fontWeight: 700,
                                        color: INK,
                                        marginBottom: "4px",
                                    }}
                                >
                                    New Product Request
                                </div>

                                <div
                                    style={{
                                        fontSize: "11px",
                                        color: MUTED,
                                        lineHeight: 1.5,
                                    }}
                                >
                                    The Procurement Office will review this
                                    requested product and determine its
                                    appropriate classification before it can
                                    become part of the approved Product List.
                                </div>
                            </div>
                        )}

                        {/* Specification */}
                        <div style={{ marginBottom: "16px" }}>
                            <label style={fieldLabelStyle}>
                                Specification *
                            </label>

                            <textarea
                                style={{
                                    ...inputStyle,
                                    height: "auto",
                                    minHeight: "85px",
                                    padding: "10px",
                                    resize: "vertical",
                                }}
                                rows="3"
                                name="specification"
                                value={formData.specification}
                                onChange={handleChange}
                                placeholder="Enter the confirmed specification for this PPMP item"
                                disabled={loading}
                                required
                            />

                            <div
                                style={{
                                    marginTop: "5px",
                                    fontSize: "11px",
                                    color: MUTED,
                                }}
                            >
                                Enter the specification confirmed by the
                                appropriate office outside the system.
                            </div>
                        </div>

                        {/* Reason / Purpose */}
                        <div style={{ marginBottom: "16px" }}>
                            <label style={fieldLabelStyle}>
                                Reason / Purpose *
                            </label>

                            <textarea
                                style={{
                                    ...inputStyle,
                                    height: "auto",
                                    minHeight: "75px",
                                    padding: "10px",
                                    resize: "vertical",
                                }}
                                rows="3"
                                name="reason"
                                value={formData.reason}
                                onChange={handleChange}
                                placeholder={
                                    isNewProduct
                                        ? "Explain why this product is needed."
                                        : "Explain the purpose or intended use of this item."
                                }
                                disabled={loading}
                                required
                            />

                            <div
                                style={{
                                    marginTop: "5px",
                                    fontSize: "11px",
                                    color: MUTED,
                                }}
                            >
                                {isNewProduct
                                    ? "This information will help the Procurement Office review and classify the new product."
                                    : "Provide the purpose or intended use of the planned item."}
                            </div>
                        </div>

                        {/* Quantity / Unit */}
                        <div
                            style={{
                                display: "flex",
                                gap: "14px",
                                marginBottom: "16px",
                            }}
                        >
                            <div style={{ flex: 1 }}>
                                <label style={fieldLabelStyle}>
                                    Quantity *
                                </label>

                                <input
                                    type="number"
                                    min="1"
                                    step="1"
                                    style={inputStyle}
                                    name="quantity"
                                    value={formData.quantity}
                                    onChange={handleChange}
                                    disabled={loading}
                                    required
                                />
                            </div>

                            <div style={{ flex: 1 }}>
                                <label style={fieldLabelStyle}>
                                    Unit *
                                </label>

                                {isNewProduct ? (
                                    <input
                                        type="text"
                                        name="unit"
                                        value={formData.unit}
                                        onChange={handleChange}
                                        style={inputStyle}
                                        placeholder="e.g. piece, set, unit"
                                        disabled={loading}
                                        required
                                    />
                                ) : (
                                    <input
                                        style={readOnlyStyle}
                                        value={
                                            selectedProduct?.unit ||
                                            formData.unit ||
                                            ""
                                        }
                                        readOnly
                                    />
                                )}
                            </div>
                        </div>

                        {/* Cost */}
                        <div
                            style={{
                                display: "flex",
                                gap: "14px",
                                marginBottom: "20px",
                            }}
                        >
                            <div style={{ flex: 1 }}>
                                <label style={fieldLabelStyle}>
                                    Estimated Unit Cost *
                                </label>

                                <input
                                    type="number"
                                    min="0.01"
                                    step="0.01"
                                    style={inputStyle}
                                    name="estimated_unit_cost"
                                    value={
                                        formData.estimated_unit_cost
                                    }
                                    onChange={handleChange}
                                    disabled={loading}
                                    placeholder="0.00"
                                    required
                                />
                            </div>

                            <div style={{ flex: 1 }}>
                                <label style={fieldLabelStyle}>
                                    Estimated Total Cost
                                </label>

                                <div
                                    style={{
                                        ...readOnlyStyle,
                                        display: "flex",
                                        alignItems: "center",
                                        fontWeight: 700,
                                    }}
                                >
                                    ₱
                                    {estimatedTotalCost.toLocaleString(
                                        "en-PH",
                                        {
                                            minimumFractionDigits: 2,
                                            maximumFractionDigits: 2,
                                        }
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Quarter Allocation */}
                        <div
                            style={{
                                borderTop: `1px solid ${BORDER}`,
                                paddingTop: "18px",
                            }}
                        >
                            <div
                                style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                    marginBottom: "12px",
                                }}
                            >
                                <div>
                                    <div style={fieldLabelStyle}>
                                        Procurement Schedule
                                    </div>

                                    <div
                                        style={{
                                            fontSize: "12px",
                                            color: MUTED,
                                        }}
                                    >
                                        Distribute the total quantity across
                                        the procurement quarters.
                                    </div>
                                </div>

                                <div
                                    style={{
                                        fontSize: "12px",
                                        fontWeight: 700,
                                        color: quarterAllocationValid
                                            ? "#26734d"
                                            : SEMANTIC_RED,
                                    }}
                                >
                                    {quarterTotal} /{" "}
                                    {itemQuantity || 0}
                                </div>
                            </div>

                            <div
                                style={{
                                    display: "grid",
                                    gridTemplateColumns:
                                        "repeat(2, 1fr)",
                                    gap: "12px",
                                }}
                            >
                                {["Q1", "Q2", "Q3", "Q4"].map(
                                    (quarter) => (
                                        <div key={quarter}>
                                            <label
                                                style={{
                                                    ...fieldLabelStyle,
                                                    marginBottom: "5px",
                                                }}
                                            >
                                                {quarter}
                                            </label>

                                            <input
                                                type="number"
                                                min="0"
                                                step="1"
                                                style={inputStyle}
                                                value={
                                                    formData
                                                        .quarter_allocations[
                                                    quarter
                                                    ]
                                                }
                                                onChange={(e) =>
                                                    handleQuarterChange(
                                                        quarter,
                                                        e.target.value
                                                    )
                                                }
                                                disabled={loading}
                                            />
                                        </div>
                                    )
                                )}
                            </div>

                            <div
                                style={{
                                    marginTop: "10px",
                                    padding: "9px 11px",
                                    borderRadius: "8px",
                                    backgroundColor:
                                        quarterAllocationValid
                                            ? "#f0f8f3"
                                            : "#faf2f3",
                                    color:
                                        quarterAllocationValid
                                            ? "#26734d"
                                            : SEMANTIC_RED,
                                    fontSize: "12px",
                                    fontWeight: 600,
                                }}
                            >
                                {quarterAllocationValid
                                    ? "Quarter allocation matches the item quantity."
                                    : itemQuantity === 0
                                        ? "Enter the item quantity first."
                                        : quarterDifference > 0
                                            ? `${quarterDifference} unit(s) still need to be allocated.`
                                            : `${Math.abs(
                                                quarterDifference
                                            )} unit(s) exceed the item quantity.`}
                            </div>
                        </div>
                    </div>

                    {/* Footer */}
                    <div style={{ padding: "0 24px 24px" }}>
                        <div
                            style={{
                                height: "0.5px",
                                backgroundColor: BORDER,
                                margin: "0 0 18px",
                            }}
                        />

                        <div
                            style={{
                                display: "flex",
                                justifyContent: "flex-end",
                                gap: "10px",
                            }}
                        >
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
                                    cursor: loading
                                        ? "not-allowed"
                                        : "pointer",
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
                                    minWidth: "120px",
                                    height: "40px",
                                    borderRadius: "8px",
                                    border: "none",
                                    backgroundColor: loading
                                        ? "var(--brand-primary-border)"
                                        : CRIMSON,
                                    fontSize: "14px",
                                    fontWeight: 600,
                                    color: "var(--brand-primary-foreground)",
                                    cursor: loading
                                        ? "not-allowed"
                                        : "pointer",
                                    fontFamily,
                                    padding: "0 16px",
                                }}
                                variant="solid"
                                disabled={
                                    loading || loadingProducts
                                }
                            >
                                {loading && <Spinner />}

                                {loading
                                    ? "Saving..."
                                    : isEdit
                                        ? "Save Changes"
                                        : ""}
                            </HoverButton>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );

    return createPortal(modal, document.body);
}
