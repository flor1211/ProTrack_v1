import { useEffect, useState } from "react";
import {
    getPPMPBudgetObjects,
    getPPMPItemReviewDetail,
    resolvePPMPItemBudgetObject,
} from "../../../services/planningService";

const AssignStandardizedItemModal = ({
    show,
    item,
    standardizedItems = [],
    loading = false,
    onClose,
    onAssign,
    onResolved,
}) => {

    const [mode, setMode] = useState("existing");
    const [selectedItemId, setSelectedItemId] = useState("");
    const [newItemName, setNewItemName] = useState("");
    const [aiReview, setAiReview] = useState(null);
    const [budgetObjects, setBudgetObjects] = useState([]);
    const [selectedBudgetObjectId, setSelectedBudgetObjectId] = useState("");
    const [budgetObjectLoading, setBudgetObjectLoading] = useState(false);
    const [budgetObjectSaving, setBudgetObjectSaving] = useState(false);
    const [budgetObjectError, setBudgetObjectError] = useState("");

    useEffect(() => {

        if (show) {
            setMode("existing");
            setSelectedItemId("");
            setNewItemName("");
            setAiReview(null);
            setBudgetObjects([]);
            setSelectedBudgetObjectId("");
            setBudgetObjectError("");
            if (item?.status === "REJECTED") {
                loadRejectedItemReview(item.id);
            }
        }

    }, [show]);

    const loadRejectedItemReview = async (itemId) => {
        setBudgetObjectLoading(true);
        setBudgetObjectError("");
        try {
            const reviewResponse = await getPPMPItemReviewDetail(itemId);
            const review = reviewResponse.data?.data?.ai_review || null;
            setAiReview(review);
            if (review?.budget_object_review_required) {
                const objectsResponse = await getPPMPBudgetObjects();
                setBudgetObjects(objectsResponse.data?.data || []);
            }
        } catch (error) {
            setBudgetObjectError(
                error.response?.data?.message ||
                "Unable to load the Budget Object review."
            );
        } finally {
            setBudgetObjectLoading(false);
        }
    };

    const handleResolveBudgetObject = async () => {
        if (!item?.id || !selectedBudgetObjectId) return;
        setBudgetObjectSaving(true);
        setBudgetObjectError("");
        try {
            await resolvePPMPItemBudgetObject(item.id, selectedBudgetObjectId);
            await loadRejectedItemReview(item.id);
            onResolved?.();
        } catch (error) {
            setBudgetObjectError(
                error.response?.data?.message ||
                "Unable to resolve this Budget Object."
            );
        } finally {
            setBudgetObjectSaving(false);
        }
    };


    if (!show || !item) {
        return null;
    }


    const handleAssign = () => {

        if (loading || !canSubmit) {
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
        (mode === "existing"
            ? Boolean(selectedItemId)
            : Boolean(newItemName.trim())) &&
        (item.status !== "REJECTED" || (
            !budgetObjectLoading &&
            !budgetObjectSaving &&
            !budgetObjectError &&
            Boolean(aiReview) &&
            !aiReview.budget_object_review_required
        ));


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

                            {item.status === "REJECTED" && (
                                <div
                                    className="mb-4 p-3"
                                    style={{
                                        backgroundColor: "#FFF8F2",
                                        border: "1px solid #E8C5C8",
                                        borderRadius: "12px",
                                    }}
                                >
                                    <div className="fw-semibold mb-2" style={{ color: "#9E1B32" }}>
                                        Budget Object
                                    </div>
                                    {budgetObjectLoading ? (
                                        <div className="small text-muted">Loading classification…</div>
                                    ) : aiReview ? (
                                        <>
                                            <div className="small mb-1">
                                                AI recommendation: {aiReview.ai_budget_object_code || "None"}
                                                {aiReview.budget_object_confidence != null
                                                    ? ` · ${Number(aiReview.budget_object_confidence).toFixed(1)}% confidence`
                                                    : " · no confidence returned"}
                                            </div>
                                            {aiReview.budget_object_reasoning && (
                                                <div className="small text-muted mb-2">
                                                    {aiReview.budget_object_reasoning}
                                                </div>
                                            )}
                                            {aiReview.budget_object_review_required ? (
                                                <div className="d-flex gap-2">
                                                    <select
                                                        className="form-select form-select-sm"
                                                        value={selectedBudgetObjectId}
                                                        onChange={(event) => setSelectedBudgetObjectId(event.target.value)}
                                                        disabled={budgetObjectSaving || budgetObjects.length === 0}
                                                        aria-label="Select active Budget Object"
                                                    >
                                                        <option value="">Select active Budget Object</option>
                                                        {budgetObjects.map((budgetObject) => (
                                                            <option key={budgetObject.id} value={budgetObject.id}>
                                                                {budgetObject.code} — {budgetObject.name}
                                                            </option>
                                                        ))}
                                                    </select>
                                                    <button
                                                        type="button"
                                                        className="btn btn-sm text-nowrap"
                                                        onClick={handleResolveBudgetObject}
                                                        disabled={budgetObjectSaving || !selectedBudgetObjectId}
                                                        style={{ backgroundColor: "#9E1B32", color: "#fff" }}
                                                    >
                                                        {budgetObjectSaving ? "Saving…" : "Resolve"}
                                                    </button>
                                                </div>
                                            ) : (
                                                <div className="small fw-semibold">
                                                Selected Budget Object: {aiReview.budget_object_code || aiReview.budget_object}
                                                    {aiReview.budget_object_name ? ` — ${aiReview.budget_object_name}` : ""}
                                                    {aiReview.budget_object_resolution_source === "MANUAL"
                                                        ? " · Manually resolved"
                                                        : " · AI recommendation"}
                                                </div>
                                            )}
                                            {budgetObjects.length === 0 && aiReview.budget_object_review_required && !budgetObjectLoading && (
                                                <div className="small text-danger mt-2">
                                                    No active Budget Objects are configured for this tenant.
                                                </div>
                                            )}
                                        </>
                                    ) : (
                                        <div className="small text-muted">
                                            {budgetObjectError || "No Budget Object analysis is available."}
                                        </div>
                                    )}
                                    {budgetObjectError && aiReview && (
                                        <div className="small text-danger mt-2">{budgetObjectError}</div>
                                    )}
                                    {aiReview?.budget_object_review_required && (
                                        <div className="small mt-2" style={{ color: "#9E1B32" }}>
                                            Resolve the Budget Object before assigning a standardized item.
                                        </div>
                                    )}
                                </div>
                            )}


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
                                className="btn btn-primary"
                                onClick={handleAssign}
                                disabled={
                                    !canSubmit ||
                                    loading
                                }
                                style={{
                                    minWidth: "160px",
                                    minHeight: "40px",
                                    borderRadius: "9px",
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
