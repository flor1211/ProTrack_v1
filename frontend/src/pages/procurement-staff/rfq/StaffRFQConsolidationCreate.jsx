import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2, RefreshCw, Search } from "lucide-react";

import ProcurementStaffLayout from "../../../layouts/ProcurementStaffLayout";
import ProcurementPageHeader from "../../../components/procurement/ProcurementPageHeader";
import {
    createConsolidatedRFQ,
    getConsolidationEligiblePRs,
    previewConsolidation,
    validateConsolidation,
} from "../../../services/rfqService";

const readError = (error) => {
    const data = error?.response?.data;
    const stringify = (value) => {
        if (Array.isArray(value)) return value.map(stringify).join("; ");
        if (value && typeof value === "object") {
            return Object.entries(value).map(([key, nested]) => `${key}: ${stringify(nested)}`).join("\n");
        }
        return String(value ?? "");
    };
    const errors = data?.errors;
    if (Array.isArray(errors)) {
        return errors.map((row) => [row.pr_number, row.reason].filter(Boolean).join(": ")).join("\n");
    }
    if (errors && typeof errors === "object") {
        return Object.entries(errors).map(([field, value]) => `${field}: ${Array.isArray(value) ? value.join(", ") : value}`).join("\n");
    }
    if (data?.message) return stringify(data.message);
    if (data?.detail) return stringify(data.detail);
    if (data && typeof data === "object") {
        const fields = Object.entries(data).filter(([key]) => key !== "success");
        if (fields.length) return fields.map(([key, value]) => `${key}: ${stringify(value)}`).join("\n");
    }
    return error?.message || "The request could not be completed.";
};

const formatQuantity = (value) => Number(value || 0).toLocaleString("en-PH", {
    maximumFractionDigits: 2,
});

export default function StaffRFQConsolidationCreate() {
    const navigate = useNavigate();
    const [eligiblePRs, setEligiblePRs] = useState([]);
    const [selectedIds, setSelectedIds] = useState([]);
    const [preview, setPreview] = useState(null);
    const [allocations, setAllocations] = useState({});
    const [closingDate, setClosingDate] = useState(() => {
        const date = new Date();
        date.setDate(date.getDate() + 7);
        date.setHours(10, 0, 0, 0);
        const pad = (n) => String(n).padStart(2, "0");
        return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
    });
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [validating, setValidating] = useState(false);
    const [creating, setCreating] = useState(false);
    const [error, setError] = useState("");
    const [compatible, setCompatible] = useState(false);

    const refreshEligiblePRs = async () => {
        setError("");
        setRefreshing(true);
        try {
            const response = await getConsolidationEligiblePRs();
            const latestPRs = response?.data?.data || [];
            const latestIds = new Set(latestPRs.map((pr) => pr.id));

            setEligiblePRs(latestPRs);
            setSelectedIds((current) => current.filter((id) => latestIds.has(id)));
            // A refreshed list may contain changed quantities or request details.
            // Clear the old preview so the user checks the latest information.
            setPreview(null);
            setCompatible(false);
            setAllocations({});
        } catch (requestError) {
            setError(readError(requestError));
        } finally {
            setRefreshing(false);
            setLoading(false);
        }
    };

    useEffect(() => {
        refreshEligiblePRs();
    }, []);

    const selectedPRs = useMemo(
        () => eligiblePRs.filter((pr) => selectedIds.includes(pr.id)),
        [eligiblePRs, selectedIds]
    );
    const filteredPRs = useMemo(() => {
        const query = search.trim().toLowerCase();
        if (!query) return eligiblePRs;
        return eligiblePRs.filter((pr) => [
            pr.pr_number,
            pr.department?.name,
            pr.app?.fiscal_year,
            pr.procurement_activity?.procurement_method,
        ].join(" ").toLowerCase().includes(query));
    }, [eligiblePRs, search]);

    const togglePR = (id) => {
        setSelectedIds((current) => current.includes(id)
            ? current.filter((selected) => selected !== id)
            : [...current, id]);
        setPreview(null);
        setCompatible(false);
        setAllocations({});
        setError("");
    };

    const validateAndPreview = async () => {
        setError("");
        setPreview(null);
        setCompatible(false);
        if (selectedIds.length < 2) {
            setError("Select at least two Purchase Requests to consolidate.");
            return;
        }
        try {
            setValidating(true);
            await validateConsolidation(selectedIds);
            const response = await previewConsolidation(selectedIds);
            const data = response?.data?.data;
            setPreview(data || null);
            setCompatible(Boolean(data?.compatible));
            const initial = {};
            (data?.items || []).forEach((group, groupIndex) => {
                (group.source_items || []).forEach((source) => {
                    initial[source.pr_item_id] = source.budget_issue ? "0" : String(source.remaining_quantity ?? "0");
                });
                group.key = `group-${groupIndex}`;
            });
            setAllocations(initial);
        } catch (requestError) {
            setError(readError(requestError));
        } finally {
            setValidating(false);
        }
    };

    const updateAllocation = (source, rawValue) => {
        if (rawValue !== "" && (!Number.isFinite(Number(rawValue)) || Number(rawValue) < 0)) return;
        if (rawValue !== "" && Number(rawValue) > Number(source.remaining_quantity)) return;
        setAllocations((current) => ({ ...current, [source.pr_item_id]: rawValue }));
    };

    const preparedItems = useMemo(() => (preview?.items || []).map((group) => ({
        ...group,
        allocations: (group.source_items || [])
            .map((source) => ({
                pr_item_id: source.pr_item_id,
                quantity: Number(allocations[source.pr_item_id] || 0),
            }))
            .filter((row) => row.quantity > 0),
    })).filter((group) => group.allocations.length > 0), [preview, allocations]);

    const totalAllocated = preparedItems.reduce((sum, group) =>
        sum + group.allocations.reduce((lineSum, row) => lineSum + row.quantity, 0), 0);

    const handleCreate = async () => {
        setError("");
        const parsedClosing = new Date(closingDate);
        if (!closingDate || Number.isNaN(parsedClosing.getTime()) || parsedClosing <= new Date()) {
            setError("Choose a closing date and time in the future.");
            return;
        }
        if (!compatible || preparedItems.length === 0) {
            setError("Validate a compatible selection and allocate at least one item before creating the RFQ.");
            return;
        }
        if (!window.confirm(`Create one consolidated RFQ from ${selectedPRs.length} Purchase Requests and ${preparedItems.length} item groups?`)) return;

        try {
            setCreating(true);
            const response = await createConsolidatedRFQ({
                purchase_request_ids: selectedIds,
                closing_date: parsedClosing.toISOString(),
                title: title.trim(),
                description: description.trim(),
                items: preparedItems.map((group) => ({ allocations: group.allocations })),
            });
            const rfq = response?.data?.data?.rfq;
            if (!rfq?.id) throw new Error("The server did not return the created RFQ identifier.");
            navigate(`/staff/rfq/${rfq.id}`);
        } catch (requestError) {
            setError(readError(requestError));
        } finally {
            setCreating(false);
        }
    };

    return (
        <ProcurementStaffLayout>
            <div className="rfq-create-page">
                <ProcurementPageHeader
                    title="Create a Combined Request for Quotation"
                    subtitle="Bring matching requests together so suppliers can respond to one quotation."
                />

                <button
                    type="button"
                    className="btn btn-light border d-inline-flex align-items-center gap-2 mb-4"
                    onClick={() => navigate("/staff/rfq")}
                >
                    <ArrowLeft size={16} /> Back to quotation requests
                </button>

                {error && (
                    <div className="alert alert-danger d-flex align-items-start gap-2" role="alert" style={{ whiteSpace: "pre-line" }}>
                        <AlertCircle size={18} className="flex-shrink-0 mt-1" />
                        <div>{error}</div>
                    </div>
                )}

                {loading ? (
                    <div className="card border-0 shadow-sm">
                        <div className="card-body d-flex align-items-center justify-content-center gap-2 py-5 text-muted">
                            <Loader2 size={20} className="spin" /> Loading requests…
                        </div>
                    </div>
                ) : (
                    <>
                        <div className="rfq-step-intro mb-3">
                            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
                                <div>
                                    <div className="small fw-semibold text-uppercase text-muted mb-1">Three simple steps</div>
                                    <div className="d-flex align-items-center gap-2 flex-wrap">
                                        <span className="step-pill active">1 <span>Choose requests</span></span>
                                        <span className="step-line" />
                                        <span className={`step-pill ${preview ? "active" : ""}`}>2 <span>Set quantities</span></span>
                                        <span className="step-line" />
                                        <span className={`step-pill ${preview ? "active" : ""}`}>3 <span>Review and create</span></span>
                                    </div>
                                </div>
                                <div className="selection-counter">
                                    <span className="text-muted small">Selected</span>
                                    <strong>{selectedIds.length}</strong>
                                    <span className="text-muted small">requests</span>
                                </div>
                            </div>
                        </div>

                        <div className="row g-4 align-items-start">
                            <div className="col-xl-5">
                                <section className="card border-0 shadow-sm rfq-panel h-100">
                                    <div className="card-body p-3 p-lg-4">
                                        <div className="d-flex align-items-start gap-3 mb-3">
                                            <div className="step-number">1</div>
                                            <div>
                                                <h2 className="h5 mb-1">Choose requests to combine</h2>
                                                <p className="text-muted small mb-0">Choose at least two requests that belong together.</p>
                                            </div>
                                        </div>

                                        <div className="input-group rfq-search mb-3">
                                            <span className="input-group-text bg-white border-end-0"><Search size={17} /></span>
                                            <input
                                                aria-label="Search eligible Purchase Requests"
                                                className="form-control border-start-0 ps-0"
                                                value={search}
                                                onChange={(event) => setSearch(event.target.value)}
                                                placeholder="Search by request number or department"
                                            />
                                        </div>

                                        <div className="d-flex justify-content-between align-items-center gap-2 mb-2">
                                            <span className="small fw-semibold text-muted">AVAILABLE REQUESTS</span>
                                            <div className="d-flex align-items-center gap-2">
                                                <span className="small text-muted">{filteredPRs.length} found</span>
                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-light border d-inline-flex align-items-center gap-1"
                                                    onClick={refreshEligiblePRs}
                                                    disabled={refreshing || loading}
                                                    title="Refresh available requests"
                                                    aria-label="Refresh available requests"
                                                >
                                                    <RefreshCw size={14} className={refreshing ? "spin" : ""} />
                                                    <span>{refreshing ? "Refreshing…" : "Refresh"}</span>
                                                </button>
                                            </div>
                                        </div>

                                        <div className="rfq-request-list">
                                            {filteredPRs.map((pr) => {
                                                const checked = selectedIds.includes(pr.id);
                                                return (
                                                    <label
                                                        key={pr.id}
                                                        className={`request-option ${checked ? "selected" : ""}`}
                                                    >
                                                        <input
                                                            type="checkbox"
                                                            checked={checked}
                                                            onChange={() => togglePR(pr.id)}
                                                        />
                                                        <div className="flex-grow-1 min-w-0">
                                                            <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                                                                <span className="fw-bold">{pr.pr_number}</span>
                                                                <span className="badge rounded-pill text-bg-light">{pr.department?.name}</span>
                                                            </div>
                                                            <div className="small text-muted mb-2">
                                                                Budget year {pr.app?.fiscal_year} <span className="mx-1">·</span>
                                                                {pr.procurement_activity?.procurement_method?.replaceAll("_", " ")}
                                                            </div>
                                                            <div className="small d-flex flex-wrap gap-2 mb-2">
                                                                <span className="request-status">Request: {pr.status}</span>
                                                                <span className="request-status">Activity: {pr.procurement_activity?.status}</span>
                                                            </div>
                                                            <div className="request-items">
                                                                {(pr.items || []).map((item) => (
                                                                    <div key={item.pr_item_id} className="d-flex justify-content-between gap-2">
                                                                        <span className="text-truncate">{item.item_name}</span>
                                                                        <span className="text-nowrap text-muted">{formatQuantity(item.remaining_quantity)} {item.unit}</span>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    </label>
                                                );
                                            })}
                                            {!filteredPRs.length && (
                                                <div className="empty-state py-5 text-center">
                                                    <Search size={24} className="text-muted mb-2" />
                                                    <div className="fw-semibold">No matching requests</div>
                                                    <div className="small text-muted">Try a different request number or department.</div>
                                                </div>
                                            )}
                                        </div>

                                        <button
                                            type="button"
                                            className="btn btn-primary w-100 mt-3 py-2"
                                            disabled={validating || selectedIds.length < 2}
                                            onClick={validateAndPreview}
                                        >
                                            {validating ? (
                                                <><Loader2 size={16} className="me-2 spin" />Checking selected requests…</>
                                            ) : (
                                                "Check requests and continue"
                                            )}
                                        </button>

                                        {selectedIds.length > 0 && selectedIds.length < 2 && (
                                            <p className="small text-muted text-center mt-2 mb-0">Choose one more request to continue.</p>
                                        )}

                                        {selectedIds.length === 1 && (
                                            <div className="alert alert-info mt-3 mb-0 small">
                                                Only one request selected? You can create a quotation for it on its own.
                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-link p-0 ms-1 align-baseline"
                                                    onClick={() => navigate(`/staff/rfq/create/${selectedIds[0]}`)}
                                                >
                                                    Continue with this request
                                                </button>
                                            </div>
                                        )}

                                        {compatible && (
                                            <div className="alert alert-success d-flex align-items-center gap-2 mt-3 mb-0 small">
                                                <CheckCircle2 size={18} /> These requests can be combined.
                                            </div>
                                        )}
                                    </div>
                                </section>
                            </div>

                            <div className="col-xl-7">
                                {preview ? (
                                    <>
                                        <section className="card border-0 shadow-sm rfq-panel mb-4">
                                            <div className="card-body p-3 p-lg-4">
                                                <div className="d-flex align-items-start gap-3 mb-3">
                                                    <div className="step-number">2</div>
                                                    <div>
                                                        <h2 className="h5 mb-1">Set the quantities</h2>
                                                        <p className="text-muted small mb-0">Choose how many of each item should be included from each request.</p>
                                                    </div>
                                                </div>

                                                {preview.items.map((group, groupIndex) => (
                                                    <div key={group.key || groupIndex} className="item-group-card mb-3">
                                                        <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
                                                            <div>
                                                                <h3 className="h6 fw-bold mb-1">{group.item_name}</h3>
                                                                <div className="small text-muted">{group.unit} <span className="mx-1">·</span> {group.specification || "No additional details"}</div>
                                                            </div>
                                                            <span className="available-tag">{formatQuantity(group.available_quantity)} available</span>
                                                        </div>

                                                        {(group.source_items || []).map((source) => {
                                                            const current = Number(allocations[source.pr_item_id] || 0);
                                                            const remainingAfter = Math.max(0, Number(source.remaining_quantity) - current);
                                                            return (
                                                                <div key={source.pr_item_id} className="source-allocation-row">
                                                                    <div className="source-details">
                                                                        <div className="fw-semibold small">{source.department_name}</div>
                                                                        <div className="small text-muted mb-1">{source.pr_number}</div>
                                                                        <div className="small text-muted">
                                                                            Available: <strong className="text-body">{formatQuantity(source.remaining_quantity)} {source.unit}</strong>
                                                                        </div>
                                                                        {source.budget_issue && (
                                                                            <div className="small text-danger mt-1">This item cannot be added: {source.budget_issue}</div>
                                                                        )}
                                                                    </div>
                                                                    <div className="source-quantity">
                                                                        <label className="form-label small fw-semibold mb-1">Quantity to include</label>
                                                                        <input
                                                                            aria-label={`Quantity to include for ${source.pr_number} ${source.item_name}`}
                                                                            type="number"
                                                                            min="0"
                                                                            max={source.remaining_quantity}
                                                                            step="0.01"
                                                                            className="form-control"
                                                                            value={allocations[source.pr_item_id] ?? "0"}
                                                                            disabled={Boolean(source.budget_issue)}
                                                                            onChange={(event) => updateAllocation(source, event.target.value)}
                                                                        />
                                                                    </div>
                                                                    <div className="source-remaining">
                                                                        <span className="small text-muted">Left after</span>
                                                                        <strong>{formatQuantity(remainingAfter)}</strong>
                                                                    </div>
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                ))}

                                                <div className="quantity-total d-flex flex-wrap justify-content-between align-items-center gap-2">
                                                    <span className="fw-semibold">Total quantity included</span>
                                                    <strong>{formatQuantity(totalAllocated)}</strong>
                                                </div>
                                            </div>
                                        </section>

                                        <section className="card border-0 shadow-sm rfq-panel">
                                            <div className="card-body p-3 p-lg-4">
                                                <div className="d-flex align-items-start gap-3 mb-4">
                                                    <div className="step-number">3</div>
                                                    <div>
                                                        <h2 className="h5 mb-1">Review quotation details</h2>
                                                        <p className="text-muted small mb-0">Add a title and description if needed, then choose when suppliers should respond.</p>
                                                    </div>
                                                </div>

                                                <div className="row g-3">
                                                    <div className="col-12">
                                                        <label className="form-label fw-semibold">Quotation title <span className="text-muted fw-normal">(optional)</span></label>
                                                        <input
                                                            className="form-control"
                                                            maxLength={255}
                                                            value={title}
                                                            onChange={(event) => setTitle(event.target.value)}
                                                            placeholder="A title will be created if you leave this blank"
                                                        />
                                                    </div>
                                                    <div className="col-12">
                                                        <label className="form-label fw-semibold">Additional details <span className="text-muted fw-normal">(optional)</span></label>
                                                        <textarea
                                                            className="form-control"
                                                            rows={3}
                                                            value={description}
                                                            onChange={(event) => setDescription(event.target.value)}
                                                            placeholder="Share any helpful information about this request…"
                                                        />
                                                    </div>
                                                    <div className="col-md-7">
                                                        <label className="form-label fw-semibold">Response deadline</label>
                                                        <input
                                                            type="datetime-local"
                                                            required
                                                            className="form-control"
                                                            value={closingDate}
                                                            onChange={(event) => setClosingDate(event.target.value)}
                                                        />
                                                        <div className="form-text">Suppliers should send their responses before this date and time.</div>
                                                    </div>
                                                </div>

                                                <div className="review-summary mt-4">
                                                    <h3 className="small fw-bold text-uppercase text-muted mb-3">Your summary</h3>
                                                    <div className="summary-stat-row mb-3">
                                                        <div><span className="summary-number">{selectedPRs.length}</span><span className="small text-muted"> requests selected</span></div>
                                                        <div><span className="summary-number">{preparedItems.length}</span><span className="small text-muted"> item groups</span></div>
                                                    </div>
                                                    <div className="small mb-2 fw-semibold">Requests included</div>
                                                    <div className="d-flex flex-wrap gap-2 mb-3">
                                                        {selectedPRs.map((pr) => (
                                                            <span key={pr.id} className="summary-chip">{pr.pr_number} · {pr.department?.name}</span>
                                                        ))}
                                                    </div>
                                                    <div className="small mb-2 fw-semibold">Items and quantities</div>
                                                    {preparedItems.length ? (
                                                        <ul className="summary-item-list mb-3">
                                                            {preparedItems.map((group, index) => (
                                                                <li key={index}>
                                                                    <span>{group.item_name}</span>
                                                                    <strong>{formatQuantity(group.allocations.reduce((sum, row) => sum + row.quantity, 0))} {group.unit}</strong>
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    ) : (
                                                        <p className="small text-muted mb-3">No quantities have been added yet. Enter at least one quantity above.</p>
                                                    )}
                                                    <div className="small text-muted border-top pt-3">
                                                        <span className="fw-semibold text-body">Response deadline:</span>{" "}
                                                        {closingDate ? new Date(closingDate).toLocaleString("en-PH") : "Not set"}
                                                    </div>
                                                </div>

                                                <div className="d-flex flex-column flex-sm-row justify-content-end gap-2 mt-4">
                                                    <button
                                                        type="button"
                                                        className="btn btn-primary px-4 py-2"
                                                        disabled={!compatible || creating || preparedItems.length === 0}
                                                        onClick={handleCreate}
                                                    >
                                                        {creating ? (
                                                            <><Loader2 size={16} className="me-2 spin" />Creating quotation…</>
                                                        ) : (
                                                            "Create combined quotation"
                                                        )}
                                                    </button>
                                                </div>
                                                <p className="small text-muted text-end mt-2 mb-0">You can manage the quotation from its details page after it is created.</p>
                                            </div>
                                        </section>
                                    </>
                                ) : (
                                    <section className="card border-0 shadow-sm rfq-panel preview-empty">
                                        <div className="card-body d-flex flex-column align-items-center justify-content-center text-center p-4 p-lg-5">
                                            <div className="empty-illustration mb-3"><CheckCircle2 size={30} /></div>
                                            <h2 className="h5 mb-2">Your combined quotation will appear here</h2>
                                            <p className="text-muted mb-0" style={{ maxWidth: 390 }}>
                                                Choose at least two requests on the left, then select “Check requests and continue” to review the items and quantities.
                                            </p>
                                        </div>
                                    </section>
                                )}
                            </div>
                        </div>
                    </>
                )}
            </div>

            <style>{`
                .rfq-create-page { --rfq-accent: var(--brand-primary, #b4232f); --rfq-soft: #fff5f5; color: #252b36; }
                .rfq-panel { border-radius: 16px; }
                .rfq-step-intro { background: #fff; border: 1px solid #e9edf2; border-radius: 14px; padding: 16px 18px; }
                .step-pill { display: inline-flex; align-items: center; gap: 7px; color: #8a929e; font-size: 13px; font-weight: 600; }
                .step-pill > span { color: inherit; }
                .step-pill:first-letter { }
                .step-pill { }
                .step-pill:before { content: ""; }
                .step-pill { }
                .step-pill { }
                .step-number { width: 34px; height: 34px; flex: 0 0 34px; display: grid; place-items: center; border-radius: 10px; background: var(--rfq-soft); color: var(--rfq-accent); font-weight: 800; }
                .step-pill { background: #f3f5f7; border-radius: 30px; padding: 7px 11px; }
                .step-pill.active { background: var(--rfq-soft); color: var(--rfq-accent); }
                .step-line { width: 20px; height: 1px; background: #dfe3e8; }
                .selection-counter { display: flex; align-items: center; gap: 7px; background: #f7f8fa; border-radius: 10px; padding: 8px 12px; }
                .selection-counter strong { font-size: 20px; color: var(--rfq-accent); }
                .rfq-search .input-group-text, .rfq-search .form-control { min-height: 44px; border-color: #dfe3e8; }
                .rfq-search .input-group-text { border-radius: 10px 0 0 10px; color: #78818d; }
                .rfq-search .form-control { border-radius: 0 10px 10px 0; box-shadow: none; }
                .rfq-request-list { display: flex; flex-direction: column; gap: 10px; max-height: 590px; overflow-y: auto; padding: 2px 4px 2px 2px; }
                .request-option { display: flex; align-items: flex-start; gap: 12px; border: 1px solid #e6e9ee; border-radius: 12px; padding: 14px; cursor: pointer; transition: border-color .15s ease, background .15s ease, box-shadow .15s ease; }
                .request-option:hover { border-color: #c6cbd3; background: #fcfcfd; }
                .request-option.selected { border-color: var(--rfq-accent); background: var(--rfq-soft); box-shadow: 0 0 0 2px color-mix(in srgb, var(--rfq-accent) 10%, transparent); }
                .request-option input { width: 18px; height: 18px; flex: 0 0 18px; margin-top: 3px; accent-color: var(--rfq-accent); }
                .request-status { background: #f1f3f5; color: #69727e; border-radius: 5px; padding: 3px 7px; font-size: 11px; }
                .request-items { border-top: 1px solid #e9edf1; padding-top: 8px; display: flex; flex-direction: column; gap: 4px; font-size: 12px; }
                .item-group-card { border: 1px solid #e7eaf0; border-radius: 13px; padding: 16px; }
                .available-tag { background: #eef7f1; color: #267346; border-radius: 30px; padding: 5px 10px; font-size: 12px; font-weight: 700; }
                .source-allocation-row { display: grid; grid-template-columns: minmax(0, 1fr) 145px 78px; align-items: center; gap: 14px; padding: 13px 0; border-top: 1px solid #edf0f3; }
                .source-quantity .form-control { min-height: 40px; }
                .source-remaining { display: flex; flex-direction: column; align-items: flex-end; gap: 3px; }
                .source-remaining strong { font-size: 14px; }
                .quantity-total { background: #f7f8fa; border-radius: 10px; padding: 14px 16px; }
                .quantity-total strong { font-size: 21px; color: var(--rfq-accent); }
                .review-summary { background: #f8f9fb; border: 1px solid #edf0f3; border-radius: 13px; padding: 17px; }
                .summary-stat-row { display: flex; gap: 25px; }
                .summary-number { font-size: 22px; font-weight: 800; color: var(--rfq-accent); }
                .summary-chip { background: #fff; border: 1px solid #e3e7ec; border-radius: 7px; padding: 6px 9px; font-size: 12px; }
                .summary-item-list { list-style: none; padding: 0; display: flex; flex-direction: column; gap: 8px; }
                .summary-item-list li { display: flex; justify-content: space-between; gap: 12px; font-size: 13px; }
                .summary-item-list strong { white-space: nowrap; }
                .preview-empty { min-height: 390px; }
                .empty-illustration { width: 66px; height: 66px; display: grid; place-items: center; border-radius: 20px; background: var(--rfq-soft); color: var(--rfq-accent); }
                .empty-state { color: #68717d; }
                .spin { animation: rfq-spin 1s linear infinite; }
                @keyframes rfq-spin { to { transform: rotate(360deg); } }
                @media (max-width: 767.98px) {
                    .source-allocation-row { grid-template-columns: minmax(0, 1fr) 115px; gap: 10px; }
                    .source-remaining { grid-column: 1 / -1; flex-direction: row; justify-content: space-between; align-items: center; }
                    .rfq-step-intro { padding: 13px; }
                    .step-pill { font-size: 11px; padding: 6px 8px; }
                    .step-line { width: 10px; }
                }
                @media (max-width: 420px) {
                    .step-pill { gap: 4px; }
                    .step-pill span { display: none; }
                    .summary-item-list li { flex-direction: column; gap: 2px; }
                    .request-option { padding: 11px; }
                }
            `}</style>
        </ProcurementStaffLayout>
    );
}
