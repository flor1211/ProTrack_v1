import { useEffect, useState } from "react";

const AssignStandardizedItemModal = ({
    show,
    item,
    standardizedItems = [],
    loading = false,
    onClose,
    onAssign,
}) => {

    const [mode, setMode] = useState("existing");
    const [selectedItemId, setSelectedItemId] = useState("");
    const [newItemName, setNewItemName] = useState("");

    useEffect(() => {

        if (show) {
            setMode("existing");
            setSelectedItemId("");
            setNewItemName("");
        }

    }, [show]);


    if (!show || !item) {
        return null;
    }


    const handleAssign = () => {

        if (loading) {
            return;
        }

        if (mode === "existing") {

            if (!selectedItemId) {
                return;
            }

            onAssign({
                standardized_item_id: selectedItemId,
            });

            return;
        }


        const trimmedName = newItemName.trim();

        if (!trimmedName) {
            return;
        }

        onAssign({
            new_standardized_item_name: trimmedName,
        });
    };


    const canSubmit =
        mode === "existing"
            ? Boolean(selectedItemId)
            : Boolean(newItemName.trim());


    return (
        <>
            {/* Backdrop */}
            <div
                className="modal-backdrop fade show"
                style={{
                    zIndex: 1050,
                    backgroundColor: "rgba(20, 16, 12, 0.68)",
                }}
            />


            {/* Modal */}
            <div
                className="modal fade show d-block"
                tabIndex="-1"
                role="dialog"
                aria-modal="true"
                style={{
                    zIndex: 1055,
                    fontFamily:
                        'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
                }}
            >
                <div
                    className="modal-dialog modal-dialog-centered"
                    style={{
                        maxWidth: "560px",
                    }}
                >

                    <div
                        className="modal-content border-0"
                        style={{
                            borderRadius: "18px",
                            overflow: "hidden",
                            boxShadow:
                                "0 24px 70px rgba(0, 0, 0, 0.22)",
                        }}
                    >

                        {/* HEADER */}
                        <div
                            className="px-4 pt-4 pb-3"
                            style={{
                                borderBottom: "1px solid #E7E3DE",
                                backgroundColor: "#FFFFFF",
                            }}
                        >

                            <div className="d-flex justify-content-between align-items-start gap-3">

                                <div>

                                    <h5
                                        className="fw-bold mb-1"
                                        style={{
                                            color: "#1A1A1A",
                                            fontSize: "1.05rem",
                                        }}
                                    >
                                        Assign Standardized Item
                                    </h5>

                                    <div
                                        style={{
                                            color: "#707070",
                                            fontSize: "0.84rem",
                                        }}
                                    >
                                        Choose an existing standardized item
                                        or create a new one.
                                    </div>

                                </div>

                                <button
                                    type="button"
                                    className="btn-close"
                                    onClick={onClose}
                                    disabled={loading}
                                />

                            </div>

                        </div>


                        {/* BODY */}
                        <div
                            className="px-4 py-4"
                            style={{
                                backgroundColor: "#FCFBF9",
                            }}
                        >

                            {/* CURRENT REQUEST */}
                            <div className="mb-4">

                                <div
                                    className="text-uppercase fw-semibold mb-2"
                                    style={{
                                        fontSize: "0.68rem",
                                        letterSpacing: "0.08em",
                                        color: "#707070",
                                    }}
                                >
                                    Current Request
                                </div>

                                <div
                                    className="p-3"
                                    style={{
                                        backgroundColor: "#FFFFFF",
                                        border: "1px solid #E7E3DE",
                                        borderRadius: "12px",
                                    }}
                                >

                                    <div
                                        className="fw-bold"
                                        style={{
                                            color: "#1A1A1A",
                                            fontSize: "0.95rem",
                                        }}
                                    >
                                        {item.requested_product_name ||
                                            item.product_name ||
                                            "Unnamed Item"}
                                    </div>

                                    {item.specification && (
                                        <div
                                            className="mt-2"
                                            style={{
                                                color: "#707070",
                                                fontSize: "0.8rem",
                                                lineHeight: 1.55,
                                            }}
                                        >
                                            {item.specification}
                                        </div>
                                    )}

                                </div>

                            </div>


                            {/* MODE */}
                            <div className="mb-3">

                                <div
                                    className="fw-semibold mb-2"
                                    style={{
                                        color: "#1A1A1A",
                                        fontSize: "0.84rem",
                                    }}
                                >
                                    Standardization Method
                                </div>


                                <div
                                    className="d-flex p-1"
                                    style={{
                                        backgroundColor: "#F1EFEC",
                                        borderRadius: "10px",
                                    }}
                                >

                                    <button
                                        type="button"
                                        className="btn flex-fill border-0"
                                        onClick={() => setMode("existing")}
                                        disabled={loading}
                                        style={{
                                            borderRadius: "8px",
                                            backgroundColor:
                                                mode === "existing"
                                                    ? "#FFFFFF"
                                                    : "transparent",
                                            color:
                                                mode === "existing"
                                                    ? "#1A1A1A"
                                                    : "#707070",
                                            fontWeight: 600,
                                            fontSize: "0.8rem",
                                            boxShadow:
                                                mode === "existing"
                                                    ? "0 1px 4px rgba(0,0,0,0.08)"
                                                    : "none",
                                        }}
                                    >
                                        Existing Item
                                    </button>


                                    <button
                                        type="button"
                                        className="btn flex-fill border-0"
                                        onClick={() => setMode("new")}
                                        disabled={loading}
                                        style={{
                                            borderRadius: "8px",
                                            backgroundColor:
                                                mode === "new"
                                                    ? "#FFFFFF"
                                                    : "transparent",
                                            color:
                                                mode === "new"
                                                    ? "#1A1A1A"
                                                    : "#707070",
                                            fontWeight: 600,
                                            fontSize: "0.8rem",
                                            boxShadow:
                                                mode === "new"
                                                    ? "0 1px 4px rgba(0,0,0,0.08)"
                                                    : "none",
                                        }}
                                    >
                                        Create New
                                    </button>

                                </div>

                            </div>


                            {/* EXISTING */}
                            {mode === "existing" && (

                                <div>

                                    <label
                                        className="form-label fw-semibold"
                                        style={{
                                            fontSize: "0.82rem",
                                            color: "#1A1A1A",
                                        }}
                                    >
                                        Select Standardized Item
                                    </label>

                                    <select
                                        className="form-select"
                                        value={selectedItemId}
                                        onChange={(e) =>
                                            setSelectedItemId(
                                                e.target.value
                                            )
                                        }
                                        disabled={
                                            loading ||
                                            standardizedItems.length === 0
                                        }
                                        style={{
                                            minHeight: "46px",
                                            borderRadius: "10px",
                                            border:
                                                "1px solid #E7E3DE",
                                            fontSize: "0.84rem",
                                        }}
                                    >

                                        <option value="">
                                            Select a standardized item
                                        </option>

                                        {standardizedItems.map(
                                            (standardizedItem) => (
                                                <option
                                                    key={
                                                        standardizedItem.id
                                                    }
                                                    value={
                                                        standardizedItem.id
                                                    }
                                                >
                                                    {standardizedItem.name}
                                                    {standardizedItem.category
                                                        ? ` — ${standardizedItem.category}`
                                                        : ""}
                                                </option>
                                            )
                                        )}

                                    </select>

                                    <small
                                        className="text-muted d-block mt-2"
                                        style={{
                                            fontSize: "0.75rem",
                                        }}
                                    >
                                        Only active standardized items from
                                        your institution are available.
                                    </small>

                                </div>

                            )}


                            {/* CREATE NEW */}
                            {mode === "new" && (

                                <div>

                                    <label
                                        className="form-label fw-semibold"
                                        style={{
                                            fontSize: "0.82rem",
                                            color: "#1A1A1A",
                                        }}
                                    >
                                        New Standardized Item
                                    </label>

                                    <input
                                        type="text"
                                        className="form-control"
                                        value={newItemName}
                                        onChange={(e) =>
                                            setNewItemName(
                                                e.target.value
                                            )
                                        }
                                        placeholder="Enter a generic item name"
                                        disabled={loading}
                                        style={{
                                            minHeight: "46px",
                                            borderRadius: "10px",
                                            border:
                                                "1px solid #E7E3DE",
                                            fontSize: "0.84rem",
                                        }}
                                    />

                                    <small
                                        className="text-muted d-block mt-2"
                                        style={{
                                            fontSize: "0.75rem",
                                            lineHeight: 1.5,
                                        }}
                                    >
                                        Use a generic name only. The item's
                                        current procurement classification
                                        will be used for the new standardized
                                        item.
                                    </small>

                                </div>

                            )}


                            {/* INFORMATION */}
                            <div
                                className="mt-4 p-3"
                                style={{
                                    backgroundColor: "#F6F7F8",
                                    border: "1px solid #E1E5E8",
                                    borderRadius: "12px",
                                }}
                            >

                                <div
                                    className="fw-semibold mb-1"
                                    style={{
                                        color: "#1A1A1A",
                                        fontSize: "0.8rem",
                                    }}
                                >
                                    After assignment
                                </div>

                                <div
                                    style={{
                                        color: "#707070",
                                        fontSize: "0.75rem",
                                        lineHeight: 1.55,
                                    }}
                                >
                                    The selected or newly created
                                    standardized item will be assigned to
                                    this PPMP item and the standardization
                                    will be marked as approved.
                                </div>

                            </div>

                        </div>


                        {/* FOOTER */}
                        <div
                            className="px-4 py-3 d-flex justify-content-end gap-2"
                            style={{
                                backgroundColor: "#FFFFFF",
                                borderTop: "1px solid #E7E3DE",
                            }}
                        >

                            <button
                                type="button"
                                className="btn"
                                onClick={onClose}
                                disabled={loading}
                                style={{
                                    minWidth: "92px",
                                    minHeight: "40px",
                                    borderRadius: "9px",
                                    border:
                                        "1px solid #E7E3DE",
                                    backgroundColor: "#FFFFFF",
                                    color: "#555555",
                                    fontWeight: 600,
                                    fontSize: "0.82rem",
                                }}
                            >
                                Cancel
                            </button>


                            <button
                                type="button"
                                className="btn"
                                onClick={handleAssign}
                                disabled={
                                    !canSubmit ||
                                    loading
                                }
                                style={{
                                    minWidth: "160px",
                                    minHeight: "40px",
                                    borderRadius: "9px",
                                    border:
                                        "1px solid #8B0000",
                                    backgroundColor:
                                        "#8B0000",
                                    color: "#FFFFFF",
                                    fontWeight: 600,
                                    fontSize: "0.82rem",
                                }}
                            >
                                {loading
                                    ? "Saving..."
                                    : mode === "existing"
                                        ? "Assign Item"
                                        : "Create & Assign"}
                            </button>

                        </div>

                    </div>

                </div>

            </div>
        </>
    );
};

export default AssignStandardizedItemModal;