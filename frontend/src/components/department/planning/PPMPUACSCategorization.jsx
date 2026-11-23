import { useCallback, useEffect, useRef, useState } from "react";
import { CheckCircle2, Clock3, Search, Sparkles, Trash2 } from "lucide-react";

import {
    analyzePPMPUACS,
    getPPMPUACSAnalysis,
    searchUACSObjectCodes,
    setPPMPUACSObjectCode,
} from "../../../services/planningService";
import { useAlert } from "../../../contexts/useAlert";

const formatDate = (value) => value
    ? new Date(value).toLocaleString()
    : "—";

const getErrorMessage = (error, fallback) => (
    error?.response?.data?.message
    || error?.response?.data?.detail
    || fallback
);

function ObjectCodeDetails({ record, compact = false }) {
    if (!record) return null;

    return (
        <div className="row g-3">
            <div className="col-6 col-lg-3">
                <div className="small text-uppercase fw-bold text-muted mb-1">Classification</div>
                <span className="badge rounded-pill" style={{ background: "#FBE7E7", color: "#7A1620" }}>
                    {record.classification || "Unmapped"}
                </span>
            </div>
            <div className="col-6 col-lg-3">
                <div className="small text-uppercase fw-bold text-muted mb-1">Sub-Class</div>
                <div className="fw-semibold">{record.sub_class || "—"}</div>
            </div>
            <div className="col-12 col-lg-3">
                <div className="small text-uppercase fw-bold text-muted mb-1">Group</div>
                <div className="fw-semibold">{record.group || "—"}</div>
            </div>
            <div className={compact ? "col-12 col-lg-3" : "col-12"}>
                <div className="small text-uppercase fw-bold text-muted mb-1">Object Code</div>
                <div className="fw-semibold">{record.object_code || "—"}</div>
                <div className="small text-muted mt-1">UACS Code: <span className="font-monospace">{record.uacs_code || "—"}</span></div>
            </div>
        </div>
    );
}

function AnalysisRecord({ record, isLatest = false, editable = false, accepting = false, onAccept }) {
    const recommendation = record?.recommended_uacs_object_code;
    const subObjectRecommendation = record?.recommended_uacs_sub_object_code;
    const hasCompletePair = Boolean(
        recommendation?.id
        && recommendation?.object_code
        && recommendation?.uacs_code
        && subObjectRecommendation?.id
        && (subObjectRecommendation?.description || subObjectRecommendation?.sub_object_code)
        && subObjectRecommendation?.uacs_code
    );
    const noRecommendation = record?.recommendation_status === "NO_RECOMMENDATION" || !hasCompletePair;

    return (
        <article
            className="rounded-3 p-3"
            style={{ border: "1px solid #E5E1DC", background: isLatest ? "#FBF8F8" : "#FFFFFF" }}
        >
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                <div className="d-flex align-items-center gap-2">
                    <span className="badge rounded-pill" style={{
                        background: noRecommendation ? "#FFF3CD" : "#E8F5E9",
                        color: noRecommendation ? "#8A6D00" : "#26734D",
                    }}>
                        {record?.recommendation_status || (noRecommendation ? "NO_RECOMMENDATION" : "RECOMMENDED")}
                    </span>
                    {isLatest && <span className="small fw-semibold text-muted">Latest analysis</span>}
                </div>
                <span className="small text-muted d-inline-flex align-items-center gap-1">
                    <Clock3 size={14} /> {formatDate(record?.analyzed_at)}
                </span>
            </div>

            {noRecommendation ? (
                <div className="alert alert-light border mb-0" role="status">
                    No valid UACS Object Code and Sub-Object Code pair was found for this PPMP analysis.
                </div>
            ) : (
                <>
                    <ObjectCodeDetails record={recommendation} compact />
                    <div className="mt-3 pt-3 border-top">
                        <div className="small text-uppercase fw-bold text-muted mb-1">Recommended Sub-Object Code</div>
                        <div className="fw-semibold">
                            <span className="font-monospace">{subObjectRecommendation.uacs_code}</span>
                            {" — "}{subObjectRecommendation.description || subObjectRecommendation.sub_object_code}
                        </div>
                    </div>
                    {editable && isLatest && (
                        <button
                            type="button"
                            className="btn btn-sm mt-3 d-inline-flex align-items-center gap-2"
                            onClick={() => onAccept(recommendation, subObjectRecommendation)}
                            disabled={accepting}
                            style={{ background: "#26734D", color: "#FFFFFF", border: "1px solid #1E643F" }}
                        >
                            {accepting
                                ? <><span className="spinner-border spinner-border-sm" role="status" /> Verifying pair…</>
                                : <><CheckCircle2 size={15} /> Use this Object Code and Sub-Object Code</>}
                        </button>
                    )}
                </>
            )}
            {record?.reasoning && (
                <div className="mt-3">
                    <div className="small text-uppercase fw-bold text-muted mb-1">AI reasoning</div>
                    <p className="mb-0" style={{ lineHeight: 1.6 }}>{record.reasoning}</p>
                </div>
            )}
        </article>
    );
}

export default function PPMPUACSCategorization({ ppmp, editable, onPPMPUpdate }) {
    const savedSelection = ppmp.selected_uacs_object_code || null;
    const savedSubObjectSelection = ppmp.selected_uacs_sub_object_code || null;
    // null follows the persisted value; an empty string is an explicit pending clear.
    const [selectionDraftId, setSelectionDraftId] = useState(null);
    const [selectionDraftSubObjectId, setSelectionDraftSubObjectId] = useState(null);
    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [page, setPage] = useState(1);
    const [catalogue, setCatalogue] = useState([]);
    const [recordCache, setRecordCache] = useState({});
    const [subObjectCache, setSubObjectCache] = useState({});
    const [catalogueMeta, setCatalogueMeta] = useState({ totalPages: 0, count: 0 });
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
    const [acceptingRecommendation, setAcceptingRecommendation] = useState(false);
    const [recommendationError, setRecommendationError] = useState("");
    const requestSequence = useRef(0);
    const saveLock = useRef(false);
    const analysisLock = useRef(false);
    const recommendationLock = useRef(false);
    const dropdownRef = useRef(null);
    const { showAlert } = useAlert();

    const loadAnalysis = useCallback(async () => {
        setAnalysisLoading(true);
        setAnalysisError("");
        try {
            const response = await getPPMPUACSAnalysis(ppmp.id);
            setAnalysis(response.data?.data || { latest: null, history: [] });
        } catch (error) {
            setAnalysisError(getErrorMessage(error, "Unable to load UACS analysis history."));
        } finally {
            setAnalysisLoading(false);
        }
    }, [ppmp.id]);

    const selectedId = selectionDraftId === null
        ? (savedSelection?.id || "")
        : selectionDraftId;
    const selectedSubObjectId = selectionDraftSubObjectId === null
        ? (savedSubObjectSelection?.id || "")
        : selectionDraftSubObjectId;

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
            searchUACSObjectCodes({ search: debouncedSearch, page, includeSubObjectCodes: true })
                .then((response) => {
                    if (!active || sequence !== requestSequence.current) return;
                    const records = response.data?.data || [];
                    setCatalogue(records);
                    const visibleRecords = records.filter((record) => (
                        record.result_type !== "SUB_OBJECT_CODE" || (selectedId && record.id === selectedId)
                    ));
                    setActiveResultIndex(visibleRecords.length ? 0 : -1);
                    setRecordCache((current) => ({
                        ...current,
                        ...Object.fromEntries(records
                            .filter((record) => record.result_type !== "SUB_OBJECT_CODE")
                            .map((record) => [record.id, record])),
                    }));
                    setSubObjectCache((current) => ({
                        ...current,
                        ...Object.fromEntries(records
                            .filter((record) => record.result_type === "SUB_OBJECT_CODE")
                            .map((record) => [record.result_id, record])),
                    }));
                    setCatalogueMeta({
                        totalPages: response.data?.total_pages || 0,
                        count: response.data?.count || 0,
                    });
                })
                .catch((error) => {
                    if (!active || sequence !== requestSequence.current) return;
                    setCatalogueError(getErrorMessage(error, "Unable to load UACS Object Codes."));
                    setCatalogue([]);
                })
                .finally(() => {
                    if (active && sequence === requestSequence.current) setCatalogueLoading(false);
                });
        }, 0);
        return () => {
            active = false;
            window.clearTimeout(request);
        };
    }, [debouncedSearch, page, selectedId]);

    useEffect(() => {
        const request = window.setTimeout(() => void loadAnalysis(), 0);
        return () => window.clearTimeout(request);
    }, [loadAnalysis]);

    const draftObject = recordCache[selectedId]
        || (savedSelection?.id === selectedId ? savedSelection : null);
    const draftSubObject = subObjectCache[selectedSubObjectId]
        || (savedSubObjectSelection?.id === selectedSubObjectId ? savedSubObjectSelection : null);
    const isSelectionChanged = (
        selectedId !== (savedSelection?.id || "")
        || selectedSubObjectId !== (savedSubObjectSelection?.id || "")
    );
    const visibleCatalogue = catalogue.filter((record) => (
        record.result_type !== "SUB_OBJECT_CODE" || (selectedId && record.id === selectedId)
    ));

    useEffect(() => {
        setActiveResultIndex(visibleCatalogue.length ? 0 : -1);
    }, [selectedId, debouncedSearch, page]);

    useEffect(() => {
        const handleOutsidePointer = (event) => {
            if (!dropdownRef.current?.contains(event.target)) setDropdownOpen(false);
        };
        document.addEventListener("pointerdown", handleOutsidePointer);
        return () => document.removeEventListener("pointerdown", handleOutsidePointer);
    }, []);

    const chooseCatalogueResult = (record) => {
        if (record.result_type === "SUB_OBJECT_CODE") {
            // The child row's id is the parent Object Code UUID; result_id is the child UUID.
            if (!selectedId || record.id !== selectedId) return;
            setSelectionDraftSubObjectId(record.result_id);
        } else {
            // Changing the parent invalidates any previously selected child.
            setSelectionDraftId(record.id);
            setSelectionDraftSubObjectId("");
        }
        setDropdownOpen(false);
        setActiveResultIndex(-1);
        setSearch("");
        setPage(1);
    };

    const handleSearchKeyDown = (event) => {
        if (event.key === "ArrowDown") {
            event.preventDefault();
            setDropdownOpen(true);
            if (visibleCatalogue.length) {
                setActiveResultIndex((current) => Math.min(current < 0 ? 0 : current + 1, visibleCatalogue.length - 1));
            }
        } else if (event.key === "ArrowUp") {
            event.preventDefault();
            setDropdownOpen(true);
            if (visibleCatalogue.length) {
                setActiveResultIndex((current) => Math.max(current <= 0 ? 0 : current - 1, 0));
            }
        } else if (event.key === "Enter" && dropdownOpen && activeResultIndex >= 0) {
            event.preventDefault();
            const activeResult = visibleCatalogue[activeResultIndex];
            if (activeResult) chooseCatalogueResult(activeResult);
        } else if (event.key === "Escape") {
            setDropdownOpen(false);
            setActiveResultIndex(-1);
        }
    };

    const persistSelection = async (objectCodeId, subObjectCodeId) => {
        if (saveLock.current) return false;
        if (objectCodeId && !subObjectCodeId) {
            setSelectionError("Please select a Sub-Object Code before saving.");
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
            if (!updatedPPMP) throw new Error("The server did not return the saved PPMP selection.");
            onPPMPUpdate(updatedPPMP);
            setSelectionDraftId(null);
            setSelectionDraftSubObjectId(null);
            showAlert({
                type: "success",
                title: "UACS Selection Saved",
                message: objectCodeId
                    ? "The PPMP's UACS Object Code and Sub-Object Code were saved."
                    : "The PPMP's UACS selection was cleared.",
            });
            return true;
        } catch (error) {
            const message = getErrorMessage(error, "Unable to save the UACS selection.");
            setSelectionError(message);
            showAlert({ type: "error", title: "Unable to Save UACS Selection", message });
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
            if (!newAnalysis) throw new Error("The server did not return the UACS analysis result.");
            setAnalysis((current) => ({
                latest: newAnalysis,
                history: [newAnalysis, ...(current?.history || []).filter((record) => record.id !== newAnalysis.id)],
            }));
            // Refresh history only. The PPMP selection is changed exclusively by PATCH.
            await loadAnalysis();
            showAlert({ type: "success", title: "UACS Analysis Complete", message: "The recommendation is ready for your review. It has not been selected." });
        } catch (error) {
            const message = getErrorMessage(error, "UACS analysis failed. Your final selection was not changed.");
            setAnalysisError(message);
            showAlert({ type: "error", title: "UACS Analysis Unavailable", message });
        } finally {
            analysisLock.current = false;
            setAnalyzing(false);
        }
    };

    const handleAcceptRecommendation = async (objectCode, subObjectCode) => {
        if (recommendationLock.current || !editable) return;
        setRecommendationError("");

        if (!objectCode?.id || !subObjectCode?.id || !subObjectCode?.uacs_code) {
            setRecommendationError("This analysis does not contain a complete Object Code and Sub-Object Code pair.");
            return;
        }

        recommendationLock.current = true;
        setAcceptingRecommendation(true);
        try {
            let matchedChild = subObjectCache[subObjectCode.id] || null;
            if (
                !matchedChild
                || matchedChild.result_type !== "SUB_OBJECT_CODE"
                || matchedChild.id !== objectCode.id
                || matchedChild.result_id !== subObjectCode.id
            ) {
                matchedChild = null;
                let totalPages = 1;
                for (let currentPage = 1; currentPage <= totalPages; currentPage += 1) {
                    const response = await searchUACSObjectCodes({
                        search: subObjectCode.uacs_code,
                        page: currentPage,
                        includeSubObjectCodes: true,
                    });
                    const records = response.data?.data || [];
                    totalPages = response.data?.total_pages || 0;
                    const childResult = records.find((candidate) => (
                        candidate.result_type === "SUB_OBJECT_CODE"
                        && candidate.result_id === subObjectCode.id
                    ));
                    if (childResult) {
                        if (childResult.id !== objectCode.id) {
                            throw new Error("The recommended Sub-Object Code does not belong to the recommended Object Code.");
                        }
                        matchedChild = childResult;
                        break;
                    }
                }
            }

            if (!matchedChild || matchedChild.id !== objectCode.id) {
                throw new Error("The recommended Sub-Object Code could not be verified under the recommended Object Code.");
            }

            setRecordCache((current) => ({ ...current, [objectCode.id]: objectCode }));
            setSubObjectCache((current) => ({ ...current, [subObjectCode.id]: matchedChild }));
            setSelectionDraftId(objectCode.id);
            setSelectionDraftSubObjectId(subObjectCode.id);
            setSelectionError("");
            setSearch("");
            setDropdownOpen(false);
            showAlert({
                type: "info",
                title: "UACS Pair Added to Draft",
                message: "Both recommended codes are staged. Click Save final selection to persist them.",
            });
        } catch (error) {
            setRecommendationError(getErrorMessage(
                error,
                "Unable to verify that the recommended Sub-Object Code belongs to the recommended Object Code."
            ));
        } finally {
            recommendationLock.current = false;
            setAcceptingRecommendation(false);
        }
    };

    const latest = analysis?.latest || null;
    const previousAnalyses = analysis?.history?.filter((record) => record.id !== latest?.id) || [];

    return (
        <section
            aria-labelledby={`uacs-categorization-${ppmp.id}`}
            className="col-12 rounded-3 p-3 p-md-4"
            style={{ border: "1px solid #D9C5C7", background: "linear-gradient(135deg, #FFFCFC 0%, #FFFFFF 78%)" }}
        >
            <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-4">
                <div>
                    <h5 id={`uacs-categorization-${ppmp.id}`} className="mb-1 fw-bold" style={{ color: "var(--brand-primary)", fontSize: "1rem" }}>
                        UACS Budget Categorization
                    </h5>
                    <p className="mb-0 small text-muted">One Object Code applies to this PPMP and all of its items.</p>
                </div>
                <span className="badge rounded-pill px-3 py-2" style={{ background: "#FBE7E7", color: "#7A1620" }}>PPMP level</span>
            </div>

            <div className="rounded-3 p-3 p-md-4 mb-4" style={{ border: "1px solid #E5E1DC", background: "#FFFFFF" }}>
                <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
                    <div>
                        <h6 className="mb-1 fw-bold">Final UACS Selection</h6>
                        <p className="small text-muted mb-0">The Department Head's saved selection for this PPMP.</p>
                    </div>
                    {savedSelection && <span className="badge rounded-pill" style={{ background: "#E8F5E9", color: "#26734D" }}>Saved selection</span>}
                </div>

                {editable && (
                    <>
                        <label htmlFor={`uacs-search-${ppmp.id}`} className="form-label fw-semibold mb-1">Search UACS Object or Sub-Object Codes</label>
                        <div className="position-relative mb-2" ref={dropdownRef}>
                            <div className="input-group">
                                <span className="input-group-text bg-white"><Search size={16} aria-hidden="true" /></span>
                                <input
                                    id={`uacs-search-${ppmp.id}`}
                                    className="form-control"
                                    type="search"
                                    role="combobox"
                                    aria-autocomplete="list"
                                    aria-expanded={dropdownOpen}
                                    aria-controls={`uacs-results-${ppmp.id}`}
                                    aria-activedescendant={activeResultIndex >= 0 && visibleCatalogue[activeResultIndex]
                                        ? `uacs-option-${ppmp.id}-${visibleCatalogue[activeResultIndex].result_id}`
                                        : undefined}
                                    value={search}
                                    onFocus={() => setDropdownOpen(true)}
                                    onKeyDown={handleSearchKeyDown}
                                    onChange={(event) => {
                                        setSearch(event.target.value);
                                        setDropdownOpen(true);
                                    }}
                                    placeholder="Search Object or Sub-Object Code description or UACS code"
                                    autoComplete="off"
                                    disabled={saving}
                                />
                            </div>
                            {dropdownOpen && (
                                <div
                                    id={`uacs-results-${ppmp.id}`}
                                    role="listbox"
                                    aria-label="Eligible UACS catalogue results"
                                    className="position-absolute bg-white rounded-2 shadow-sm"
                                    style={{ zIndex: 20, top: "100%", left: 0, right: 0, maxHeight: 360, overflowY: "auto", border: "1px solid #D9D5D0" }}
                                >
                                    {catalogueLoading ? (
                                        <div className="p-3 small text-muted d-flex align-items-center gap-2" role="status">
                                            <span className="spinner-border spinner-border-sm" /> Loading UACS results…
                                        </div>
                                    ) : catalogueError ? (
                                        <div className="p-3 small text-danger" role="alert">{catalogueError}</div>
                                    ) : visibleCatalogue.length === 0 ? (
                                        <div className="p-3 small text-muted" role="status">
                                            {selectedId
                                                ? "No matching Sub-Object Codes for the selected Object Code. Search by the Sub-Object Code description or UACS code."
                                                : "Select an Object Code first, then search for one of its Sub-Object Codes."}
                                        </div>
                                    ) : (
                                        visibleCatalogue.map((record, index) => {
                                            const isSubObject = record.result_type === "SUB_OBJECT_CODE";
                                            const primaryCode = isSubObject ? record.sub_object_uacs_code : record.uacs_code;
                                            const primaryDescription = isSubObject ? record.sub_object_code : record.object_code;
                                            const secondaryDescription = isSubObject
                                                ? `${record.sub_class || "—"} – ${record.object_code || "—"}`
                                                : `${record.sub_class || "—"} – ${record.group || "—"}`;
                                            const optionId = `uacs-option-${ppmp.id}-${record.result_id}`;
                                            const active = index === activeResultIndex;
                                            const isSelectedResult = isSubObject
                                                ? selectedSubObjectId === record.result_id
                                                : selectedId === record.id;

                                            return (
                                                <div
                                                    key={record.result_id}
                                                    id={optionId}
                                                    role="option"
                                                    aria-selected={isSelectedResult}
                                                    className="px-3 py-2"
                                                    onMouseDown={(event) => event.preventDefault()}
                                                    onMouseEnter={() => setActiveResultIndex(index)}
                                                    onClick={() => chooseCatalogueResult(record)}
                                                    style={{ cursor: "pointer", borderBottom: "1px solid #F0EDE9", background: active ? "#F8F1F2" : isSelectedResult ? "#F4F8F4" : "#FFFFFF" }}
                                                >
                                                    <div className="fw-semibold" style={{ color: "#1A1A1A" }}>
                                                        {primaryCode || "—"} – {primaryDescription || "—"}
                                                    </div>
                                                    <div className="small text-muted mt-1">{secondaryDescription}</div>
                                                </div>
                                            );
                                        })
                                    )}
                                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 px-3 py-2 small text-muted" style={{ background: "#FAF9F7" }}>
                                        <span>{catalogueMeta.count} eligible result{catalogueMeta.count === 1 ? "" : "s"}</span>
                                        <div className="d-flex align-items-center gap-2">
                                            <button type="button" className="btn btn-sm btn-outline-secondary" onMouseDown={(event) => event.preventDefault()} onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page <= 1 || catalogueLoading}>Previous</button>
                                            <span>Page {page}{catalogueMeta.totalPages ? ` of ${catalogueMeta.totalPages}` : ""}</span>
                                            <button type="button" className="btn btn-sm btn-outline-secondary" onMouseDown={(event) => event.preventDefault()} onClick={() => setPage((current) => current + 1)} disabled={catalogueLoading || !catalogueMeta.totalPages || page >= catalogueMeta.totalPages}>Next</button>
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
                                    setSelectionDraftSubObjectId("");
                                    setSelectionError("");
                                }}
                                disabled={!selectedId && !selectedSubObjectId || saving}
                                title="Clear selection"
                            >
                                <Trash2 size={15} className="me-1" /> Clear
                            </button>
                            <button
                                type="button"
                                className="btn"
                                onClick={() => persistSelection(
                                    selectedId || null,
                                    selectedId ? (selectedSubObjectId || null) : null
                                )}
                                disabled={
                                    !isSelectionChanged
                                    || saving
                                    || Boolean(selectedId && (!draftObject || !selectedSubObjectId || !draftSubObject))
                                }
                                style={{ background: "var(--brand-primary)", color: "var(--brand-primary-foreground)", border: "1px solid var(--brand-primary-border)" }}
                            >
                                {saving ? <><span className="spinner-border spinner-border-sm me-2" role="status" />Saving…</> : "Save final selection"}
                            </button>
                        </div>
                        {catalogueError && <div className="alert alert-danger py-2 mt-3 mb-0" role="alert">{catalogueError}</div>}
                        {selectionError && <div className="alert alert-danger py-2 mt-3 mb-0" role="alert">{selectionError}</div>}
                    </>
                )}

                {!editable && !savedSelection && <p className="small text-muted mb-0">No UACS Object Code has been selected.</p>}
                {draftObject ? (
                    <div className="rounded-3 p-3 mt-3" style={{ background: "#F8F6F4", border: "1px solid #EAE5DF" }}>
                        <ObjectCodeDetails record={draftObject} compact />
                        <div className="mt-3 pt-3 border-top">
                            <div className="small text-uppercase fw-bold text-muted mb-1">Selected Sub-Object Code</div>
                            {draftSubObject ? (
                                <>
                                    <div className="fw-semibold">{draftSubObject.description || draftSubObject.sub_object_code || "—"}</div>
                                    <div className="small text-muted mt-1">UACS Code: <span className="font-monospace">{draftSubObject.uacs_code || draftSubObject.sub_object_uacs_code || "—"}</span></div>
                                </>
                            ) : (
                                <div className="small text-warning-emphasis">Select a Sub-Object Code belonging to this Object Code.</div>
                            )}
                        </div>
                        {isSelectionChanged && <div className="small text-warning-emphasis mt-2">Unsaved change. Save to update the PPMP's final selection.</div>}
                    </div>
                ) : savedSelection ? (
                    <div className="rounded-3 p-3 mt-3" style={{ background: "#F8F6F4", border: "1px solid #EAE5DF" }}>
                        <ObjectCodeDetails record={savedSelection} compact />
                        <div className="mt-3 pt-3 border-top">
                            <div className="small text-uppercase fw-bold text-muted mb-1">Selected Sub-Object Code</div>
                            {savedSubObjectSelection ? (
                                <>
                                    <div className="fw-semibold">{savedSubObjectSelection.description || savedSubObjectSelection.sub_object_code || "—"}</div>
                                    <div className="small text-muted mt-1">UACS Code: <span className="font-monospace">{savedSubObjectSelection.uacs_code || "—"}</span></div>
                                </>
                            ) : <div className="small text-muted">No Sub-Object Code has been saved.</div>}
                        </div>
                        <div className="small text-muted mt-2">Previously saved selection</div>
                        {isSelectionChanged && <div className="small text-warning-emphasis mt-2">Clear the saved selection, then save to remove it from this PPMP.</div>}
                    </div>
                ) : !editable && <div className="small text-muted">No UACS Object Code has been selected.</div>}
            </div>

            <div className="rounded-3 p-3 p-md-4" style={{ border: "1px solid #E5E1DC", background: "#FFFFFF" }}>
                <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
                    <div>
                        <h6 className="mb-1 fw-bold">AI Recommendation</h6>
                        <p className="small text-muted mb-0">A suggestion for review. It does not change the final selection.</p>
                    </div>
                    {editable && (
                        <button
                            type="button"
                            className="btn d-inline-flex align-items-center gap-2"
                            onClick={handleAnalyze}
                            disabled={analyzing || analysisLoading}
                            style={{ background: "var(--brand-primary)", color: "var(--brand-primary-foreground)", border: "1px solid var(--brand-primary-border)" }}
                        >
                            {analyzing
                                ? <><span className="spinner-border spinner-border-sm" role="status" /> Analyzing…</>
                                : <><Sparkles size={16} /> Analyze UACS with AI</>}
                        </button>
                    )}
                </div>

                {analysisLoading ? (
                    <div className="small text-muted d-flex align-items-center gap-2" role="status"><span className="spinner-border spinner-border-sm" /> Loading UACS analysis…</div>
                ) : (
                    <>
                        {analysisError && <div className="alert alert-danger py-2" role="alert">{analysisError}</div>}
                        {recommendationError && <div className="alert alert-danger py-2" role="alert">{recommendationError}</div>}
                        {latest
                            ? <AnalysisRecord
                                record={latest}
                                isLatest
                                editable={editable}
                                accepting={acceptingRecommendation}
                                onAccept={handleAcceptRecommendation}
                            />
                            : <div className="rounded-3 p-3 small text-muted" style={{ background: "#F8F6F4" }}>
                                No UACS analysis has been performed for this PPMP yet. Run an analysis to receive a recommendation.
                            </div>}
                        {previousAnalyses.length > 0 && (
                            <details className="mt-3">
                                <summary className="fw-semibold" style={{ cursor: "pointer" }}>Previous Analysis History ({previousAnalyses.length})</summary>
                                <div className="d-grid gap-2 mt-3">
                                    {previousAnalyses.map((record) => <AnalysisRecord key={record.id} record={record} />)}
                                </div>
                            </details>
                        )}
                    </>
                )}
            </div>
        </section>
    );
}
