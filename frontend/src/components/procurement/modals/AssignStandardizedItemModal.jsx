import { useEffect, useState } from "react";

const AssignStandardizedItemModal = ({
    show,
    item,
    standardizedItems = [],
    loading = false,
    onClose,
    onAssign,
}) => {
    const [selectedItemId, setSelectedItemId] = useState("");

    useEffect(() => {
        if (show) {
            setSelectedItemId("");
        }
    }, [show]);

    if (!show || !item) {
        return null;
    }

    const handleAssign = () => {
        if (!selectedItemId) {
            return;
        }

        onAssign(selectedItemId);
    };

    return (
        <>
            {/* Backdrop */}
            <div
                className="modal-backdrop fade show"
                style={{ zIndex: 1050 }}
            />

            {/* Modal */}
            <div
                className="modal fade show d-block"
                tabIndex="-1"
                role="dialog"
                aria-modal="true"
                style={{ zIndex: 1055 }}
            >
                <div className="modal-dialog modal-dialog-centered">
                    <div className="modal-content border-0 shadow">

                        {/* Header */}
                        <div
                            className="modal-header"
                            style={{
                                borderBottom: "1px solid #E5E1DC",
                            }}
                        >
                            <div>
                                <h5
                                    className="modal-title fw-bold mb-1"
                                    style={{ color: "#1A1A1A" }}
                                >
                                    Assign Standardized Item
                                </h5>

                                <small className="text-muted">
                                    Manually assign an existing standardized
                                    item to this PPMP item.
                                </small>
                            </div>

                            <button
                                type="button"
                                className="btn-close"
                                onClick={onClose}
                                disabled={loading}
                            />
                        </div>

                        {/* Body */}
                        <div className="modal-body">

                            {/* PPMP Item */}
                            <div
                                className="rounded-3 p-3 mb-4"
                                style={{
                                    backgroundColor: "#F8F6F3",
                                    border: "1px solid #E5E1DC",
                                }}
                            >
                                <small
                                    className="text-muted d-block mb-1"
                                >
                                    PPMP Item
                                </small>

                                <div
                                    className="fw-bold"
                                    style={{ color: "#1A1A1A" }}
                                >
                                    {item.item_name}
                                </div>

                                {item.description && (
                                    <small className="text-muted d-block mt-1">
                                        {item.description}
                                    </small>
                                )}
                            </div>

                            {/* Selection */}
                            <div>
                                <label
                                    className="form-label fw-semibold"
                                    htmlFor="standardized-item-select"
                                >
                                    Standardized Item
                                </label>

                                <select
                                    id="standardized-item-select"
                                    className="form-select"
                                    value={selectedItemId}
                                    onChange={(e) =>
                                        setSelectedItemId(e.target.value)
                                    }
                                    disabled={loading}
                                >
                                    <option value="">
                                        Select a standardized item
                                    </option>

                                    {standardizedItems.map((standardizedItem) => (
                                        <option
                                            key={standardizedItem.id}
                                            value={standardizedItem.id}
                                        >
                                            {standardizedItem.name}
                                            {" ("}
                                            {standardizedItem.category}
                                            {")"}
                                        </option>
                                    ))}
                                </select>

                                <small className="text-muted">
                                    Only active standardized items should be
                                    available for selection.
                                </small>
                            </div>

                            {/* Warning */}
                            <div
                                className="rounded-3 p-3 mt-4"
                                style={{
                                    backgroundColor: "#FFF8E1",
                                    border: "1px solid #F0D98C",
                                }}
                            >
                                <div
                                    className="fw-semibold mb-1"
                                    style={{ color: "#8A6D00" }}
                                >
                                    Manual Assignment
                                </div>

                                <small style={{ color: "#6F5A00" }}>
                                    Assigning an item will mark this
                                    standardization as approved and use the
                                    selected standardized item for future
                                    procurement processing.
                                </small>
                            </div>

                        </div>

                        {/* Footer */}
                        <div
                            className="modal-footer"
                            style={{
                                borderTop: "1px solid #E5E1DC",
                            }}
                        >
                            <button
                                type="button"
                                className="btn btn-light"
                                onClick={onClose}
                                disabled={loading}
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                className="btn"
                                onClick={handleAssign}
                                disabled={
                                    !selectedItemId || loading
                                }
                                style={{
                                    backgroundColor: "#8B0000",
                                    borderColor: "#8B0000",
                                    color: "#fff",
                                    fontWeight: 600,
                                }}
                            >
                                {loading
                                    ? "Assigning..."
                                    : "Assign Standardized Item"}
                            </button>
                        </div>

                    </div>
                </div>
            </div>
        </>
    );
};

export default AssignStandardizedItemModal;