
import { useMemo, useState } from "react";

const ItemsStep = ({
    availableItems = [],
    selectedItems = [],
    setSelectedItems,
}) => {

    const [search, setSearch] = useState("");

    const filteredItems = useMemo(() => {

        return availableItems.filter((item) =>
            item.item_name
                .toLowerCase()
                .includes(search.toLowerCase())
        );

    }, [availableItems, search]);

    const isSelected = (id) => {
        return selectedItems.some(
            (item) => item.ppmp_item_id === id
        );
    };

    const handleToggleItem = (item) => {

        if (isSelected(item.id)) {

            setSelectedItems(
                selectedItems.filter(
                    (selected) =>
                        selected.ppmp_item_id !== item.id
                )
            );

            return;
        }

        setSelectedItems([
            ...selectedItems,
            {
                ppmp_item_id: item.id,
                item_name: item.item_name,
                specification: item.specification,
                unit: item.unit,
                available_quantity: item.available_quantity,
                quantity: 1,
                unit_cost: item.unit_cost,
            },
        ]);

    };

    const updateQuantity = (id, quantity) => {

        setSelectedItems(
            selectedItems.map((item) => {

                if (item.ppmp_item_id !== id)
                    return item;

                return {
                    ...item,
                    quantity: Math.max(
                        1,
                        Math.min(
                            quantity,
                            item.available_quantity
                        )
                    ),
                };

            })
        );

    };

    const removeItem = (id) => {

        setSelectedItems(
            selectedItems.filter(
                (item) => item.ppmp_item_id !== id
            )
        );

    };

    const grandTotal = selectedItems.reduce(
        (sum, item) =>
            sum + item.quantity * item.unit_cost,
        0
    );

    const formatCurrency = (amount) =>
        Number(amount).toLocaleString("en-PH", {
            style: "currency",
            currency: "PHP",
        });

    return (
        <div className="row g-4">

            {/* Available Items */}

            <div className="col-lg-6">

                <div className="card shadow-sm border-0 h-100">

                    <div className="card-header bg-white">

                        <h5 className="mb-0">
                            Available Procurement Items
                        </h5>

                    </div>

                    <div className="card-body">

                        <input
                            className="form-control mb-3"
                            placeholder="Search item..."
                            value={search}
                            onChange={(e) =>
                                setSearch(e.target.value)
                            }
                        />

                        <div
                            style={{
                                maxHeight: "600px",
                                overflowY: "auto",
                            }}
                        >

                            {filteredItems.length === 0 && (

                                <div className="text-center text-muted py-5">

                                    No items found.

                                </div>

                            )}

                            {filteredItems.map((item) => (

                                <div
                                    key={item.id}
                                    className={`border rounded p-3 mb-3 ${isSelected(item.id)
                                        ? "border-danger bg-light"
                                        : ""
                                        }`}
                                    role="button"
                                    onClick={() =>
                                        handleToggleItem(item)
                                    }
                                >

                                    <div className="d-flex justify-content-between">

                                        <h6 className="mb-0">

                                            {item.item_name}

                                        </h6>

                                        <input
                                            type="checkbox"
                                            checked={isSelected(
                                                item.id
                                            )}
                                            readOnly
                                        />

                                    </div>

                                    <small className="text-muted">

                                        {item.specification}

                                    </small>

                                    <hr />

                                    <div className="row text-center mt-3">

                                        <div className="col">

                                            <small className="text-muted d-block">
                                                PPMP Qty
                                            </small>

                                            <span className="fw-bold">

                                                {item.ppmp_quantity}

                                            </span>

                                        </div>

                                        <div className="col">

                                            <small className="text-muted d-block">
                                                Reserved
                                            </small>

                                            <span className="fw-bold text-warning">

                                                {item.reserved_quantity}

                                            </span>

                                        </div>

                                        <div className="col">

                                            <small className="text-muted d-block">
                                                Available
                                            </small>

                                            <span className="fw-bold text-success">

                                                {item.available_quantity}

                                            </span>

                                        </div>

                                    </div>

                                    <hr />

                                    <div className="d-flex justify-content-between">

                                        <div>

                                            <small className="text-muted">

                                                Unit

                                            </small>

                                            <div className="fw-semibold">

                                                {item.unit}

                                            </div>

                                        </div>

                                        <div className="text-end">

                                            <small className="text-muted">

                                                Unit Cost

                                            </small>

                                            <div className="fw-semibold">

                                                {formatCurrency(item.unit_cost)}

                                            </div>

                                        </div>

                                    </div>

                                </div>

                            ))}

                        </div>

                    </div>

                </div>

            </div>

            {/* Selected */}

            <div className="col-lg-6">

                <div className="card shadow-sm border-0 h-100">

                    <div className="card-header bg-white">

                        <div className="d-flex justify-content-between align-items-center">

                            <h5 className="mb-0">
                                Selected Items
                            </h5>

                            <span className="badge bg-danger">

                                {selectedItems.length}

                            </span>

                        </div>

                    </div>

                    <div className="card-body">

                        {selectedItems.length === 0 ? (

                            <div className="text-center py-5">

                                <i
                                    className="bi bi-cart"
                                    style={{
                                        fontSize: 50,
                                    }}
                                />

                                <p className="text-muted mt-3">

                                    No selected items.

                                </p>

                            </div>

                        ) : (

                            <>
                                {selectedItems.map((item) => (

                                    <div
                                        key={item.ppmp_item_id}
                                        className="border rounded p-3 mb-3"
                                    >

                                        <div className="d-flex justify-content-between">

                                            <div>

                                                <h6>

                                                    {item.item_name}

                                                </h6>

                                                <small className="text-muted">

                                                    {item.specification}

                                                </small>

                                            </div>

                                            <button
                                                className="btn btn-sm btn-outline-danger"
                                                onClick={() =>
                                                    removeItem(
                                                        item.ppmp_item_id
                                                    )
                                                }
                                            >
                                                <i className="bi bi-trash"></i>
                                            </button>

                                        </div>

                                        <div className="row mt-3 align-items-center">

                                            <div className="col-md-4">

                                                <label className="form-label small">

                                                    Quantity

                                                </label>

                                                <input
                                                    type="number"
                                                    className="form-control"
                                                    min={1}
                                                    max={
                                                        item.available_quantity
                                                    }
                                                    value={item.quantity}
                                                    onChange={(e) =>
                                                        updateQuantity(
                                                            item.ppmp_item_id,
                                                            Number(
                                                                e.target.value
                                                            )
                                                        )
                                                    }
                                                />

                                            </div>

                                            <div className="col-md-4">

                                                <small className="text-muted">

                                                    Unit Cost

                                                </small>

                                                <h6>

                                                    {formatCurrency(
                                                        item.unit_cost
                                                    )}

                                                </h6>

                                            </div>

                                            <div className="col-md-4 text-end">

                                                <small className="text-muted">

                                                    Line Total

                                                </small>

                                                <h5 className="text-danger">

                                                    {formatCurrency(
                                                        item.quantity *
                                                        item.unit_cost
                                                    )}

                                                </h5>

                                            </div>

                                        </div>

                                    </div>

                                ))}

                                <hr />

                                <div className="d-flex justify-content-between">

                                    <h5>

                                        Grand Total

                                    </h5>

                                    <h4 className="text-danger">

                                        {formatCurrency(
                                            grandTotal
                                        )}

                                    </h4>

                                </div>

                            </>
                        )}

                    </div>

                </div>

            </div>

        </div>
    );
};

export default ItemsStep;