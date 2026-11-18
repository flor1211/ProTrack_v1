import { useEffect, useMemo, useState } from "react";
import { PackagePlus, Search, RefreshCw, X } from "lucide-react";

import DepartmentLayout from "../../../layouts/DepartmentLayout";
import PageHeader from "../../../components/department/PageHeader";
import BudgetObjectCell from "../../../components/procurement/BudgetObjectCell";


import { getApprovedProducts } from "../../../services/planningService";
import { useAlert } from "../../../contexts/useAlert";

const ProductList = () => {
    const { showAlert } = useAlert();

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");

    const [showRequestModal, setShowRequestModal] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [requestError, setRequestError] = useState("");

    const [formData, setFormData] = useState({
        product_name: "",
        suggested_unit: "",
        specification: "",
        reason: "",
    });

    const loadProducts = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getApprovedProducts();

            setProducts(response.data?.data || []);
        } catch (err) {
            console.error("Failed to load products:", err);

            setError(
                err.response?.data?.message ||
                "Failed to load the Product List."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadProducts();
    }, []);

    // =========================================================
    // SEARCH
    // =========================================================

    const filteredProducts = useMemo(() => {
        const keyword = search.trim().toLowerCase();

        if (!keyword) {
            return products;
        }

        return products.filter((product) =>
            [
                product.name,
                product.procurement_category,
                product.item_category,
                product.standardized_item,
                product.unit,
                product.budget_object_code,
                product.budget_object_name,
            ]
                .filter(Boolean)
                .some((value) =>
                    value.toLowerCase().includes(keyword)
                )
        );
    }, [products, search]);

    // =========================================================
    // REQUEST FORM
    // =========================================================

    const handleFormChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const openRequestModal = () => {
        setRequestError("");

        setFormData({
            product_name: "",
            suggested_unit: "",
            specification: "",
            reason: "",
        });

        setShowRequestModal(true);
    };

    const closeRequestModal = () => {
        if (submitting) return;

        setShowRequestModal(false);
        setRequestError("");
    };

    // =========================================================
    // SUBMIT PRODUCT REQUEST
    // =========================================================

    const handleSubmitRequest = async (e) => {
        e.preventDefault();

        setRequestError("");

        if (!formData.product_name.trim()) {
            setRequestError("Product name is required.");
            return;
        }

        if (!formData.suggested_unit.trim()) {
            setRequestError("Unit is required.");
            return;
        }

        try {
            setSubmitting(true);

            await api.post(
                "/procurement/product-requests/create/",
                {
                    product_name: formData.product_name.trim(),
                    suggested_unit: formData.suggested_unit.trim(),
                    specification: formData.specification.trim(),
                    reason: formData.reason.trim(),
                }
            );

            setShowRequestModal(false);

            setFormData({
                product_name: "",
                suggested_unit: "",
                specification: "",
                reason: "",
            });

            showAlert({ type: "success", message: "Product request submitted successfully." });

        } catch (err) {
            console.error("Failed to submit product request:", err);

            setRequestError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                "Failed to submit product request."
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <DepartmentLayout>

            <PageHeader
                title="Product List"
                subtitle="Select from approved products when preparing your PPMP."
                buttonText={
                    <>
                        <PackagePlus size={18} /> Request New Product
                    </>
                }
                onButtonClick={() => openRequestModal(true)}
            />


            {/* =====================================================
                SEARCH + REFRESH
            ====================================================== */}

            <div className="card border-0 shadow-sm mb-4">
                <div className="card-body">

                    <div className="row g-3 align-items-center">

                        <div className="col-md-8">
                            <div className="position-relative">

                                <Search
                                    size={18}
                                    className="position-absolute top-50 translate-middle-y text-muted"
                                    style={{ left: "14px" }}
                                />

                                <input
                                    type="text"
                                    className="form-control ps-5"
                                    placeholder="Search products, categories, or units..."
                                    value={search}
                                    onChange={(e) =>
                                        setSearch(e.target.value)
                                    }
                                />

                            </div>
                        </div>

                        <div className="col-md-4 d-flex justify-content-md-end">

                            <button
                                type="button"
                                className="btn btn-outline-secondary d-flex align-items-center gap-2"
                                onClick={loadProducts}
                                disabled={loading}
                            >
                                <RefreshCw
                                    size={16}
                                    className={loading ? "spin" : ""}
                                />
                                Refresh
                            </button>

                        </div>

                    </div>

                </div>
            </div>

            {/* =====================================================
                ERROR
            ====================================================== */}

            {error && (
                <div className="alert alert-danger d-flex justify-content-between align-items-center">
                    <span>{error}</span>

                    <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={loadProducts}
                    >
                        Try Again
                    </button>
                </div>
            )}

            {/* =====================================================
                PRODUCT TABLE
            ====================================================== */}

            <div className="card border-0 shadow-sm">

                <div className="card-header bg-white border-0 py-3">

                    <div className="d-flex justify-content-between align-items-center">

                        <div>
                            <h6 className="fw-bold mb-1">
                                Approved Products
                            </h6>

                            <small className="text-muted">
                                {filteredProducts.length} product
                                {filteredProducts.length !== 1 ? "s" : ""}
                            </small>
                        </div>

                    </div>

                </div>

                <div className="card-body p-0">

                    {loading ? (

                        <div className="text-center py-5">
                            <div
                                className="spinner-border text-danger mb-3"
                                role="status"
                            />

                            <p className="text-muted mb-0">
                                Loading products...
                            </p>
                        </div>

                    ) : filteredProducts.length === 0 ? (

                        <div className="text-center py-5 px-3">

                            <PackagePlus
                                size={42}
                                className="text-muted mb-3"
                            />

                            <h6 className="fw-semibold">
                                {search
                                    ? "No products found"
                                    : "No approved products yet"}
                            </h6>

                            <p className="text-muted mb-3">
                                {search
                                    ? "Try using a different search term."
                                    : "You can request a new product if the item you need is not available."}
                            </p>

                            {!search && (
                                <button
                                    type="button"
                                    className="btn btn-primary"
                                    onClick={openRequestModal}
                                >
                                    <PackagePlus
                                        size={17}
                                        className="me-2"
                                    />
                                    Request New Product
                                </button>
                            )}

                        </div>

                    ) : (

                        <div className="table-responsive">

                            <table className="table table-hover align-middle mb-0">

                                <thead className="table-light">

                                    <tr>
                                        <th className="px-4">
                                            Product
                                        </th>

                                        <th>
                                            Procurement Category
                                        </th>

                                        <th>
                                            Item Category
                                        </th>

                                        <th>
                                            Standardized Item
                                        </th>

                                        <th>
                                            Budget Object
                                        </th>

                                        <th>
                                            Unit
                                        </th>
                                    </tr>

                                </thead>

                                <tbody>

                                    {filteredProducts.map((product) => (

                                        <tr key={product.id}>

                                            <td className="px-4">
                                                <span className="fw-semibold">
                                                    {product.name}
                                                </span>
                                            </td>

                                            <td>
                                                {product.procurement_category || "—"}
                                            </td>

                                            <td>
                                                {product.item_category || "—"}
                                            </td>

                                            <td>
                                                {product.standardized_item || "—"}
                                            </td>

                                            <td>
                                                <BudgetObjectCell
                                                    code={product.budget_object_code}
                                                    name={product.budget_object_name}
                                                    source={product.budget_object_source}
                                                    confidence={product.budget_object_confidence}
                                                    reasoning={product.budget_object_reasoning}
                                                    variant="detailed"
                                                />
                                            </td>

                                            <td>
                                                <span className="badge bg-light text-dark border">
                                                    {product.unit || "—"}
                                                </span>
                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        </div>

                    )}

                </div>

            </div>

            {/* =====================================================
                REQUEST NEW PRODUCT MODAL
            ====================================================== */}

            {showRequestModal && (
                <div
                    className="modal fade show d-block"
                    tabIndex="-1"
                    role="dialog"
                    style={{
                        backgroundColor: "rgba(0, 0, 0, 0.5)",
                    }}
                >

                    <div className="modal-dialog modal-dialog-centered modal-lg">

                        <div className="modal-content border-0 shadow">

                            {/* Modal Header */}

                            <div className="modal-header">

                                <div>
                                    <h5 className="modal-title fw-bold mb-1">
                                        Request New Product
                                    </h5>

                                    <small className="text-muted">
                                        Request a product that is not currently
                                        available in the Product List.
                                    </small>
                                </div>

                                <button
                                    type="button"
                                    className="btn-close"
                                    onClick={closeRequestModal}
                                    disabled={submitting}
                                />

                            </div>

                            {/* Modal Body */}

                            <form onSubmit={handleSubmitRequest}>

                                <div className="modal-body">

                                    {requestError && (
                                        <div className="alert alert-danger">
                                            {requestError}
                                        </div>
                                    )}

                                    <div className="row g-3">

                                        {/* Product Name */}

                                        <div className="col-md-8">

                                            <label className="form-label fw-semibold">
                                                Product Name
                                                <span className="text-danger">
                                                    {" "}*
                                                </span>
                                            </label>

                                            <input
                                                type="text"
                                                name="product_name"
                                                className="form-control"
                                                placeholder="e.g. Laptop"
                                                value={formData.product_name}
                                                onChange={handleFormChange}
                                                disabled={submitting}
                                                required
                                            />

                                        </div>

                                        {/* Unit */}

                                        <div className="col-md-4">

                                            <label className="form-label fw-semibold">
                                                Unit
                                                <span className="text-danger">
                                                    {" "}*
                                                </span>
                                            </label>

                                            <input
                                                type="text"
                                                name="suggested_unit"
                                                className="form-control"
                                                placeholder="e.g. unit"
                                                value={formData.suggested_unit}
                                                onChange={handleFormChange}
                                                disabled={submitting}
                                                required
                                            />

                                        </div>

                                        {/* Specification */}

                                        <div className="col-12">

                                            <label className="form-label fw-semibold">
                                                Specification
                                            </label>

                                            <textarea
                                                name="specification"
                                                className="form-control"
                                                rows="4"
                                                placeholder="Enter the basic specification or requirements for the product..."
                                                value={formData.specification}
                                                onChange={handleFormChange}
                                                disabled={submitting}
                                            />

                                            <small className="text-muted">
                                                The specification can help the
                                                Procurement Staff understand and
                                                classify the requested product.
                                            </small>

                                        </div>

                                        {/* Reason */}

                                        <div className="col-12">

                                            <label className="form-label fw-semibold">
                                                Reason / Purpose
                                            </label>

                                            <textarea
                                                name="reason"
                                                className="form-control"
                                                rows="3"
                                                placeholder="Why is this product needed?"
                                                value={formData.reason}
                                                onChange={handleFormChange}
                                                disabled={submitting}
                                            />

                                        </div>

                                    </div>

                                </div>

                                {/* Modal Footer */}

                                <div className="modal-footer">

                                    <button
                                        type="button"
                                        className="btn btn-light"
                                        onClick={closeRequestModal}
                                        disabled={submitting}
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        className="btn btn-primary d-flex align-items-center gap-2"
                                        disabled={submitting}
                                    >

                                        {submitting && (
                                            <span
                                                className="spinner-border spinner-border-sm"
                                                role="status"
                                            />
                                        )}

                                        {submitting
                                            ? "Submitting..."
                                            : "Submit Request"}

                                    </button>

                                </div>

                            </form>

                        </div>

                    </div>

                </div>
            )}

        </DepartmentLayout >

    );
};

export default ProductList;
