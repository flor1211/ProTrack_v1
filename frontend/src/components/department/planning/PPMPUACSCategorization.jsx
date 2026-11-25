
import { useCallback, useEffect, useRef, useState } from "react";
import { CheckCircle2, Clock3, Search, Sparkles, Trash2 } from "lucide-react";

import {
    analyzePPMPUACS,
    getPPMPUACSAnalysis,
    searchUACSObjectCodes,
    setPPMPUACSObjectCode,
} from "../../../services/planningService";
import { useAlert } from "../../../contexts/useAlert";

const formatDate = (value) =>
    value
        ? new Date(value).toLocaleString()
        : "—";

const getErrorMessage = (error, fallback) => (
    error?.response?.data?.message
    || error?.response?.data?.detail
    || fallback
);

const cardStyle = {
    border: "1px solid #E5E1DC",
    background: "#FFFFFF",
};

const primaryButtonStyle = {
    background: "var(--brand-primary)",
    color: "var(--brand-primary-foreground)",
    border: "1px solid var(--brand-primary-border)",
};

const savedBadgeStyle = {
    background: "#E8F5E9",
    color: "#26734D",
};

function CategoryDetails({ record }) {
    if (!record) return null;

    return (
        <div className="row g-3">
            <div className="col-12 col-lg-5">
                <div className="small text-uppercase fw-bold text-muted mb-1">
                    Budget Category
                </div>
                <div className="fw-semibold" style={{ fontSize: "1rem" }}>
                    {record.object_code || "Not available"}
                </div>
            </div>

            <div className="col-12 col-lg-7">
                <div className="small text-uppercase fw-bold text-muted mb-1">
                    Expense Group
                </div>
                <div className="fw-semibold">
                    {record.group || record.sub_class || "Not specified"}
                </div>
            </div>

            {record.classification && (
                <div className="col-12">
                    <span
                        className="badge rounded-pill"
                        style={{
                            background: "#FBE7E7",
                            color: "#7A1620",
                        }}
                    >
                        {record.classification}
                    </span>
                </div>
            )}
        </div>
    );
}

function AnalysisRecord({
    record,
    isLatest = false,
    editable = false,
    accepting = false,
    onAccept,
}) {
    const recommendation = record?.recommended_uacs_object_code;
    const subObjectRecommendation = record?.recommended_uacs_sub_object_code;

    const recommendedDescription =
        subObjectRecommendation?.description ||
        subObjectRecommendation?.sub_object_code ||
        "";

    const hasCompletePair = Boolean(
        recommendation?.id &&
        recommendation?.object_code &&
        recommendation?.uacs_code &&
        subObjectRecommendation?.id &&
        recommendedDescription &&
        subObjectRecommendation?.uacs_code
    );

    const noRecommendation =
        record?.recommendation_status === "NO_RECOMMENDATION" ||
        !hasCompletePair;

    return (
        <article
            className="rounded-3 p-3"
            style={{
                border: "1px solid #E5E1DC",
                background: isLatest ? "#FBF8F8" : "#FFFFFF",
            }}
        >
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                <div className="d-flex align-items-center gap-2">
                    <span
                        className="badge rounded-pill"
                        style={{
                            background: noRecommendation ? "#FFF3CD" : "#E8F5E9",
                            color: noRecommendation ? "#8A6D00" : "#26734D",
                        }}
                    >
                        {noRecommendation ? "No Recommendation" : "Recommended"}
                    </span>

                    {isLatest && (
                        <span className="small fw-semibold text-muted">
                            Latest analysis
                        </span>
                    )}
                </div>

                <span className="small text-muted d-inline-flex align-items-center gap-1">
                    <Clock3 size={14} />
                    {formatDate(record?.analyzed_at)}
                </span>
            </div>

            {noRecommendation ? (
                <div className="alert alert-light border mb-0" role="status">
                    No suitable budget category was found for this PPMP.
                </div>
            ) : (
                <>
                    <div
                        className="rounded-3 p-3"
                        style={{
                            background: "#F8F6F4",
                            border: "1px solid #EAE5DF",
                        }}
                    >
                        <div className="small text-uppercase fw-bold text-muted mb-2">
                            Recommended Budget Category
                        </div>

                        <div className="fw-semibold" style={{ color: "#1A1A1A" }}>
                            {recommendedDescription}
                        </div>
                    </div>

                    {editable && isLatest && (
                        <button
                            type="button"
                            className="btn btn-sm mt-3 d-inline-flex align-items-center gap-2"
                            onClick={() =>
                                onAccept(recommendation, subObjectRecommendation)
                            }
                            disabled={accepting}
                            style={{
                                background: "#26734D",
                                color: "#FFFFFF",
                                border: "1px solid #1E643F",
                            }}
                        >
                            {accepting ? (
                                <>
                                    <span
                                        className="spinner-border spinner-border-sm"
                                        role="status"
                                    />
                                    Verifying recommendation…
                                </>
                            ) : (
                                <>
                                    <CheckCircle2 size={15} />
                                    Use this Recommendation
                                </>
                            )}
                        </button>
                    )}
                </>
            )}

            {record?.reasoning && (
                <div className="mt-3">
                    <div className="small text-uppercase fw-bold text-muted mb-1">
                        Why this was recommended
                    </div>

                    <p className="mb-0" style={{ lineHeight: 1.6 }}>
                        {record.reasoning}
                    </p>
                </div>
            )}
        </article>
    );
}

export default function PPMPUACSCategorization({
    ppmp,
    editable,
    onPPMPUpdate,
}) {
    const savedSelection = ppmp.selected_uacs_object_code || null;

    const [selectionDraftId, setSelectionDraftId] = useState(null);
    const [selectionDraftResultId, setSelectionDraftResultId] = useState(null);

    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [page, setPage] = useState(1);

    const [catalogue, setCatalogue] = useState([]);
    const [recordCache, setRecordCache] = useState({});
    const [catalogueMeta, setCatalogueMeta] = useState({
        totalPages: 0,
        count: 0,
    });

    const [catalogueLoading, setCatalogueLoading] = useState(false);
    const [catalogueError, setCatalogueError] = useState("");
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [activeResultIndex, setActiveResultIndex] = useState(-1);

    const [saving, setSaving] = useState(false);
    const [selectionError, setSelectionError] = useState("");

    const [analysis, setAnalysis] = useState(null);
    const [analysisLoading, setAnalysisLoading] = useState(true);
    const [analysisError, setAnalysisError] = useState("");
    const [analyzing, setAnalyzing] = useState(false);
    const [accepting, setAccepting] = useState(false);

    const requestSequence = useRef(0);
    const saveLock = useRef(false);
    const analysisLock = useRef(false);
    const dropdownRef = useRef(null);

    const { showAlert } = useAlert();

    const loadAnalysis = useCallback(async () => {
        setAnalysisLoading(true);
        setAnalysisError("");

        try {
            const response = await getPPMPUACSAnalysis(ppmp.id);

            setAnalysis(
                response.data?.data || {
                    latest: null,
                    history: [],
                }
            );
        } catch (error) {
            setAnalysisError(
                getErrorMessage(
                    error,
                    "Unable to load the category suggestions."
                )
            );
        } finally {
            setAnalysisLoading(false);
        }
    }, [ppmp.id]);

    const selectedId = selectionDraftId === null
        ? (savedSelection?.id || "")
        : selectionDraftId;

    const selectedResultId = selectionDraftResultId === null
        ? (savedSelection?.id || "")
        : selectionDraftResultId;

    const draftObject = recordCache[selectedId]
        || (savedSelection?.id === selectedId ? savedSelection : null);

    const isSelectionChanged =
        selectedId !== (savedSelection?.id || "");

    useEffect(() => {
        const timeout = window.setTimeout(() => {
            setDebouncedSearch(search.trim());
            setPage(1);
        }, 300);

        return () => window.clearTimeout(timeout);
    }, [search]);

    useEffect(() => {
        const sequence = ++requestSequence.current;
        let active = true;

        const request = window.setTimeout(() => {
            setCatalogueLoading(true);
            setCatalogueError("");

            searchUACSObjectCodes({
                search: debouncedSearch,
                page,
                includeSubObjectCodes: true,
            })
                .then((response) => {
                    if (!active || sequence !== requestSequence.current) return;

                    const records = response.data?.data || [];

                    setCatalogue(records);
                    setActiveResultIndex(records.length ? 0 : -1);

                    setRecordCache((current) => ({
                        ...current,
                        ...Object.fromEntries(
                            records.map((record) => [record.id, record])
                        ),
                    }));

                    setCatalogueMeta({
                        totalPages: response.data?.total_pages || 0,
                        count: response.data?.count || 0,
                    });
                })
                .catch((error) => {
                    if (!active || sequence !== requestSequence.current) return;

                    setCatalogueError(
                        getErrorMessage(
                            error,
                            "Unable to load available budget categories."
                        )
                    );

                    setCatalogue([]);
                })
                .finally(() => {
                    if (active && sequence === requestSequence.current) {
                        setCatalogueLoading(false);
                    }
                });
        }, 0);

        return () => {
            active = false;
            window.clearTimeout(request);
        };
    }, [debouncedSearch, page]);

    useEffect(() => {
        const request = window.setTimeout(() => void loadAnalysis(), 0);

        return () => window.clearTimeout(request);
    }, [loadAnalysis]);

    useEffect(() => {
        const handleOutsidePointer = (event) => {
            if (!dropdownRef.current?.contains(event.target)) {
                setDropdownOpen(false);
            }
        };

        document.addEventListener("pointerdown", handleOutsidePointer);

        return () => {
            document.removeEventListener("pointerdown", handleOutsidePointer);
        };
    }, []);

    const chooseCatalogueResult = (record) => {
        setSelectionDraftId(record.id);
        setSelectionDraftResultId(record.result_id);

        setDropdownOpen(false);
        setActiveResultIndex(-1);
        setSearch("");
        setPage(1);
    };

    const handleSearchKeyDown = (event) => {
        if (event.key === "ArrowDown") {
            event.preventDefault();
            setDropdownOpen(true);

            if (catalogue.length) {
                setActiveResultIndex((current) =>
                    Math.min(
                        current < 0 ? 0 : current + 1,
                        catalogue.length - 1
                    )
                );
            }
        } else if (event.key === "ArrowUp") {
            event.preventDefault();
            setDropdownOpen(true);

            if (catalogue.length) {
                setActiveResultIndex((current) =>
                    Math.max(current <= 0 ? 0 : current - 1, 0)
                );
            }
        } else if (
            event.key === "Enter"
            && dropdownOpen
            && activeResultIndex >= 0
        ) {
            event.preventDefault();

            const activeResult = catalogue[activeResultIndex];

            if (activeResult) {
                chooseCatalogueResult(activeResult);
            }
        } else if (event.key === "Escape") {
            setDropdownOpen(false);
            setActiveResultIndex(-1);
        }
    };

    const persistSelection = async (objectCodeId, subObjectCodeId) => {
        if (saveLock.current) return false;

        if (objectCodeId && !subObjectCodeId) {
            const message = "Please select a Sub-Object Code before saving.";
            setSelectionError(message);
            return false;
        }

        saveLock.current = true;
        setSaving(true);
        setSelectionError("");

        try {
            const response = await setPPMPUACSObjectCode(
                ppmp.id,
                objectCodeId,
                subObjectCodeId
            );

            const updatedPPMP = response.data?.data;

            if (!updatedPPMP) {
                throw new Error(
                    "The server did not return the saved selection."
                );
            }

            onPPMPUpdate(updatedPPMP);

            setSelectionDraftId(null);
            setSelectionDraftResultId(null);

            showAlert({
                type: "success",
                title: "Budget Category Saved",
                message: objectCodeId
                    ? "The final budget category was successfully updated."
                    : "The budget category selection was cleared.",
            });

            return true;
        } catch (error) {
            const message = getErrorMessage(
                error,
                "Unable to save the budget category."
            );

            setSelectionError(message);

            showAlert({
                type: "error",
                title: "Unable to Save Selection",
                message,
            });

            return false;
        } finally {
            saveLock.current = false;
            setSaving(false);
        }
    };

    const handleAnalyze = async () => {
        if (analysisLock.current || !editable) return;

        analysisLock.current = true;
        setAnalyzing(true);
        setAnalysisError("");

        try {
            const response = await analyzePPMPUACS(ppmp.id);
            const newAnalysis = response.data?.data;

            if (!newAnalysis) {
                throw new Error(
                    "The server did not return an analysis result."
                );
            }

            setAnalysis((current) => ({
                latest: newAnalysis,
                history: [
                    newAnalysis,
                    ...(current?.history || []).filter(
                        (record) => record.id !== newAnalysis.id
                    ),
                ],
            }));

            // Refresh analysis history only.
            // The saved selection changes exclusively through the save operation.
            await loadAnalysis();

            showAlert({
                type: "success",
                title: "Analysis Complete",
                message: "A new category suggestion is ready for your review. Your saved selection has not changed.",
            });
        } catch (error) {
            const message = getErrorMessage(
                error,
                "The category analysis failed. Your saved selection was not changed."
            );

            setAnalysisError(message);

            showAlert({
                type: "error",
                title: "Analysis Unavailable",
                message,
            });
        } finally {
            analysisLock.current = false;
            setAnalyzing(false);
        }
    };

    const latest = analysis?.latest || null;

    const previousAnalyses =
        analysis?.history?.filter(
            (record) => record.id !== latest?.id
        ) || [];

    return (
        <section
            aria-labelledby={`budget-category-${ppmp.id}`}
            className="col-12 rounded-3 p-3 p-md-4"
            style={{
                border: "1px solid #D9C5C7",
                background: "linear-gradient(135deg, #FFFCFC 0%, #FFFFFF 78%)",
            }}
        >
            {/* HEADER */}
            <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-4">
                <div>
                    <h5
                        id={`budget-category-${ppmp.id}`}
                        className="mb-1 fw-bold"
                        style={{
                            color: "var(--brand-primary)",
                            fontSize: "1rem",
                        }}
                    >
                        Budget Category
                    </h5>

                    <p className="mb-0 small text-muted">
                        The budget category assigned to this procurement plan and its items.
                    </p>
                </div>

                <span
                    className="badge rounded-pill px-3 py-2"
                    style={{
                        background: "#FBE7E7",
                        color: "#7A1620",
                    }}
                >
                    PPMP Level
                </span>
            </div>

            {/* FINAL SAVED SELECTION */}
            <div
                className="rounded-3 p-3 p-md-4 mb-4"
                style={cardStyle}
            >
                <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
                    <div>
                        <h6 className="mb-1 fw-bold">
                            Selected Budget Category
                        </h6>

                        <p className="small text-muted mb-0">
                            The category saved for this procurement plan.
                        </p>
                    </div>

                    {savedSelection && (
                        <span
                            className="badge rounded-pill"
                            style={savedBadgeStyle}
                        >
                            Saved
                        </span>
                    )}
                </div>

                {/* CATEGORY SEARCH */}
                {editable && (
                    <>
                        <label
                            htmlFor={`budget-search-${ppmp.id}`}
                            className="form-label fw-semibold mb-1"
                        >
                            Find a Budget Category
                        </label>

                        <div
                            className="position-relative mb-2"
                            ref={dropdownRef}
                        >
                            <div className="input-group">
                                <span className="input-group-text bg-white">
                                    <Search size={16} aria-hidden="true" />
                                </span>

                                <input
                                    id={`budget-search-${ppmp.id}`}
                                    className="form-control"
                                    type="search"
                                    role="combobox"
                                    aria-autocomplete="list"
                                    aria-expanded={dropdownOpen}
                                    aria-controls={`budget-results-${ppmp.id}`}
                                    aria-activedescendant={
                                        activeResultIndex >= 0 && catalogue[activeResultIndex]
                                            ? `budget-option-${ppmp.id}-${catalogue[activeResultIndex].result_id}`
                                            : undefined
                                    }
                                    value={search}
                                    onFocus={() => setDropdownOpen(true)}
                                    onKeyDown={handleSearchKeyDown}
                                    onChange={(event) => {
                                        setSearch(event.target.value);
                                        setDropdownOpen(true);
                                    }}
                                    placeholder="Search by category name or description"
                                    autoComplete="off"
                                    disabled={saving}
                                />
                            </div>

                            {dropdownOpen && (
                                <div
                                    id={`budget-results-${ppmp.id}`}
                                    role="listbox"
                                    aria-label="Available budget categories"
                                    className="position-absolute bg-white rounded-2 shadow-sm"
                                    style={{
                                        zIndex: 20,
                                        top: "100%",
                                        left: 0,
                                        right: 0,
                                        maxHeight: 360,
                                        overflowY: "auto",
                                        border: "1px solid #D9D5D0",
                                    }}
                                >
                                    {catalogueLoading ? (
                                        <div
                                            className="p-3 small text-muted d-flex align-items-center gap-2"
                                            role="status"
                                        >
                                            <span className="spinner-border spinner-border-sm" />
                                            Loading categories…
                                        </div>
                                    ) : catalogueError ? (
                                        <div
                                            className="p-3 small text-danger"
                                            role="alert"
                                        >
                                            {catalogueError}
                                        </div>
                                    ) : catalogue.length === 0 ? (
                                        <div
                                            className="p-3 small text-muted"
                                            role="status"
                                        >
                                            No matching budget categories found.
                                        </div>
                                    ) : (
                                        catalogue.map((record, index) => {
                                            const isSubObject =
                                                record.result_type === "SUB_OBJECT_CODE";

                                            const primaryDescription = isSubObject
                                                ? record.sub_object_code
                                                : record.object_code;

                                            const secondaryDescription = isSubObject
                                                ? `${record.sub_class || "—"} – ${record.object_code || "—"}`
                                                : `${record.sub_class || "—"} – ${record.group || "—"}`;

                                            const optionId =
                                                `budget-option-${ppmp.id}-${record.result_id}`;

                                            const active = index === activeResultIndex;

                                            return (
                                                <div
                                                    key={record.result_id}
                                                    id={optionId}
                                                    role="option"
                                                    aria-selected={
                                                        selectedResultId === record.result_id
                                                    }
                                                    className="px-3 py-2"
                                                    onMouseDown={(event) =>
                                                        event.preventDefault()
                                                    }
                                                    onMouseEnter={() =>
                                                        setActiveResultIndex(index)
                                                    }
                                                    onClick={() =>
                                                        chooseCatalogueResult(record)
                                                    }
                                                    style={{
                                                        cursor: "pointer",
                                                        borderBottom: "1px solid #F0EDE9",
                                                        background: active
                                                            ? "#F8F1F2"
                                                            : "#FFFFFF",
                                                    }}
                                                >
                                                    <div
                                                        className="fw-semibold"
                                                        style={{ color: "#1A1A1A" }}
                                                    >
                                                        {primaryDescription || "Unnamed category"}
                                                    </div>

                                                    <div className="small text-muted mt-1">
                                                        {secondaryDescription}
                                                    </div>
                                                </div>
                                            );
                                        })
                                    )}

                                    <div
                                        className="d-flex flex-wrap justify-content-between align-items-center gap-2 px-3 py-2 small text-muted"
                                        style={{ background: "#FAF9F7" }}
                                    >
                                        <span>
                                            {catalogueMeta.count} available categor
                                            {catalogueMeta.count === 1 ? "y" : "ies"}
                                        </span>

                                        <div className="d-flex align-items-center gap-2">
                                            <button
                                                type="button"
                                                className="btn btn-sm btn-outline-secondary"
                                                onMouseDown={(event) =>
                                                    event.preventDefault()
                                                }
                                                onClick={() =>
                                                    setPage((current) =>
                                                        Math.max(1, current - 1)
                                                    )
                                                }
                                                disabled={page <= 1 || catalogueLoading}
                                            >
                                                Previous
                                            </button>

                                            <span>
                                                Page {page}
                                                {catalogueMeta.totalPages
                                                    ? ` of ${catalogueMeta.totalPages}`
                                                    : ""}
                                            </span>

                                            <button
                                                type="button"
                                                className="btn btn-sm btn-outline-secondary"
                                                onMouseDown={(event) =>
                                                    event.preventDefault()
                                                }
                                                onClick={() =>
                                                    setPage((current) => current + 1)
                                                }
                                                disabled={
                                                    catalogueLoading
                                                    || !catalogueMeta.totalPages
                                                    || page >= catalogueMeta.totalPages
                                                }
                                            >
                                                Next
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="d-flex flex-wrap gap-2 align-items-center">
                            <button
                                type="button"
                                className="btn btn-outline-secondary"
                                onClick={() => {
                                    setSelectionDraftId("");
                                    setSelectionDraftResultId("");
                                }}
                                disabled={!selectedId || saving}
                                title="Clear selection"
                            >
                                <Trash2 size={15} className="me-1" />
                                Clear
                            </button>

                            <button
                                type="button"
                                className="btn"
                                onClick={() => persistSelection(
                                    selectedId || null,
                                    selectedId ? selectedResultId : null
                                )}
                                disabled={
                                    !isSelectionChanged
                                    || saving
                                    || Boolean(selectedId && !draftObject)
                                }
                                style={primaryButtonStyle}
                            >
                                {saving ? (
                                    <>
                                        <span
                                            className="spinner-border spinner-border-sm me-2"
                                            role="status"
                                        />
                                        Saving…
                                    </>
                                ) : (
                                    "Save Selection"
                                )}
                            </button>
                        </div>

                        {catalogueError && (
                            <div
                                className="alert alert-danger py-2 mt-3 mb-0"
                                role="alert"
                            >
                                {catalogueError}
                            </div>
                        )}

                        {selectionError && (
                            <div
                                className="alert alert-danger py-2 mt-3 mb-0"
                                role="alert"
                            >
                                {selectionError}
                            </div>
                        )}
                    </>
                )}

                {/* SAVED CATEGORY DISPLAY */}
                {!editable && !savedSelection && (
                    <p className="small text-muted mb-0">
                        No budget category has been selected yet.
                    </p>
                )}

                {draftObject ? (
                    <div
                        className="rounded-3 p-3 mt-3"
                        style={{
                            background: "#F8F6F4",
                            border: "1px solid #EAE5DF",
                        }}
                    >
                        <CategoryDetails record={draftObject} />

                        {!isSelectionChanged && ppmp.selected_uacs_sub_object_code && (
                            <div className="mt-3 pt-3 border-top">
                                <div className="small text-uppercase fw-bold text-muted mb-1">
                                    Selected Sub-Object Code
                                </div>
                                <div className="fw-semibold">
                                    {ppmp.selected_uacs_sub_object_code.description || "Not available"}
                                </div>
                                <div className="small text-muted mt-1">
                                    UACS Code: <span className="font-monospace">{ppmp.selected_uacs_sub_object_code.uacs_code}</span>
                                </div>
                            </div>
                        )}

                        {isSelectionChanged && (
                            <div className="small text-warning-emphasis mt-2">
                                You have an unsaved change. Save your selection to update this procurement plan.
                            </div>
                        )}
                    </div>
                ) : savedSelection ? (
                    <div
                        className="rounded-3 p-3 mt-3"
                        style={{
                            background: "#F8F6F4",
                            border: "1px solid #EAE5DF",
                        }}
                    >
                        <CategoryDetails record={savedSelection} />

                        {ppmp.selected_uacs_sub_object_code && (
                            <div className="mt-3 pt-3 border-top">
                                <div className="small text-uppercase fw-bold text-muted mb-1">
                                    Selected Sub-Object Code
                                </div>
                                <div className="fw-semibold">
                                    {ppmp.selected_uacs_sub_object_code.description || "Not available"}
                                </div>
                                <div className="small text-muted mt-1">
                                    UACS Code: <span className="font-monospace">{ppmp.selected_uacs_sub_object_code.uacs_code}</span>
                                </div>
                            </div>
                        )}

                        <div className="small text-muted mt-2">
                            Previously saved selection
                        </div>

                        {isSelectionChanged && (
                            <div className="small text-warning-emphasis mt-2">
                                Clear the saved selection, then save to remove it from this plan.
                            </div>
                        )}
                    </div>
                ) : !editable && (
                    <div className="small text-muted">
                        No budget category has been selected.
                    </div>
                )}
            </div>

            {/* AI SUGGESTION */}
            <div
                className="rounded-3 p-3 p-md-4"
                style={cardStyle}
            >
                <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
                    <div>
                        <h6 className="mb-1 fw-bold">
                            AI Suggested Category
                        </h6>

                        <p className="small text-muted mb-0">
                            A suggestion to help you choose. It will not change your saved selection automatically.
                        </p>
                    </div>

                    {editable && (
                        <button
                            type="button"
                            className="btn d-inline-flex align-items-center gap-2"
                            onClick={handleAnalyze}
                            disabled={analyzing || analysisLoading}
                            style={primaryButtonStyle}
                        >
                            {analyzing ? (
                                <>
                                    <span
                                        className="spinner-border spinner-border-sm"
                                        role="status"
                                    />
                                    Analyzing…
                                </>
                            ) : (
                                <>
                                    <Sparkles size={16} />
                                    Get AI Suggestion
                                </>
                            )}
                        </button>
                    )}
                </div>

                {analysisLoading ? (
                    <div
                        className="small text-muted d-flex align-items-center gap-2"
                        role="status"
                    >
                        <span className="spinner-border spinner-border-sm" />
                        Loading suggestions…
                    </div>
                ) : (
                    <>
                        {analysisError && (
                            <div
                                className="alert alert-danger py-2"
                                role="alert"
                            >
                                {analysisError}
                            </div>
                        )}

                        {latest ? (
                            <AnalysisRecord
                                record={latest}
                                isLatest
                                editable={editable}
                                accepting={accepting}
                                onAccept={async (record, subObjectRecord) => {
                                    if (accepting) return;

                                    setAccepting(true);

                                    try {
                                        await persistSelection(
                                            record.id,
                                            subObjectRecord?.id
                                        );
                                    } finally {
                                        setAccepting(false);
                                    }
                                }}
                            />
                        ) : (
                            <div
                                className="rounded-3 p-3 small text-muted"
                                style={{ background: "#F8F6F4" }}
                            >
                                No suggestion is available yet. Get an AI suggestion to review a recommended budget category.
                            </div>
                        )}

                        {previousAnalyses.length > 0 && (
                            <details className="mt-3">
                                <summary
                                    className="fw-semibold"
                                    style={{ cursor: "pointer" }}
                                >
                                    Previous Suggestions ({previousAnalyses.length})
                                </summary>

                                <div className="d-grid gap-2 mt-3">
                                    {previousAnalyses.map((record) => (
                                        <AnalysisRecord
                                            key={record.id}
                                            record={record}
                                        />
                                    ))}
                                </div>
                            </details>
                        )}
                    </>
                )}
            </div>
        </section>
    );
}
