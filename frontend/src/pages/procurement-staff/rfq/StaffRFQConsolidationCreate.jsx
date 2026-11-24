import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2, Search } from "lucide-react";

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
    const [validating, setValidating] = useState(false);
    const [creating, setCreating] = useState(false);
    const [error, setError] = useState("");
    const [compatible, setCompatible] = useState(false);

    useEffect(() => {
        getConsolidationEligiblePRs()
            .then((response) => setEligiblePRs(response?.data?.data || []))
            .catch((requestError) => setError(readError(requestError)))
            .finally(() => setLoading(false));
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
            <ProcurementPageHeader title="Create Consolidated RFQ" subtitle="Combine compatible Purchase Requests while preserving each source quantity allocation." />
            <button className="btn btn-link px-0 text-decoration-none mb-3" onClick={() => navigate("/staff/rfq")}>
                <ArrowLeft size={16} className="me-1" /> Back to RFQs
            </button>
            {error && <div className="alert alert-danger" role="alert" style={{ whiteSpace: "pre-line" }}><AlertCircle size={17} className="me-2" />{error}</div>}
            {loading ? <div className="text-center py-5"><Loader2 className="me-2" />Loading eligible Purchase Requests…</div> : (
                <div className="row g-3">
                    <div className="col-xl-5">
                        <section className="card border-0 shadow-sm">
                            <div className="card-body">
                                <h2 className="h5">1. Select Purchase Requests</h2>
                                <p className="text-muted small">Select at least two. The backend validates tenant, APP, fiscal year, method, and activity eligibility.</p>
                                <div className="input-group mb-3"><span className="input-group-text"><Search size={16} /></span><input aria-label="Search eligible PRs" className="form-control" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search PR or department" /></div>
                                <div className="d-flex flex-column gap-2" style={{ maxHeight: 520, overflowY: "auto" }}>
                                    {filteredPRs.map((pr) => {
                                        const checked = selectedIds.includes(pr.id);
                                        return <label key={pr.id} className="border rounded p-3" style={{ cursor: "pointer", background: checked ? "#fff8f7" : "#fff", borderColor: checked ? "var(--brand-primary)" : undefined }}>
                                            <div className="d-flex gap-2 align-items-start"><input type="checkbox" checked={checked} onChange={() => togglePR(pr.id)} /><div className="flex-grow-1">
                                                <div className="fw-bold">{pr.pr_number} <span className="badge text-bg-light ms-1">{pr.department?.name}</span></div>
                                                <div className="small text-muted">APP {pr.app?.id} · FY {pr.app?.fiscal_year} · {pr.procurement_activity?.procurement_method?.replaceAll("_", " ")}</div>
                                                <div className="small">PR {pr.status} · Activity {pr.procurement_activity?.status}</div>
                                                <ul className="small mt-2 mb-0 ps-3">{(pr.items || []).map((item) => <li key={item.pr_item_id}>{item.item_name} — {formatQuantity(item.remaining_quantity)} {item.unit} available</li>)}</ul>
                                            </div></div>
                                        </label>;
                                    })}
                                    {!filteredPRs.length && <div className="text-muted small py-3">No eligible Purchase Requests match this search.</div>}
                                </div>
                                <button className="btn btn-outline-primary mt-3" disabled={validating || selectedIds.length < 2} onClick={validateAndPreview}>
                                    {validating ? <><Loader2 size={16} className="me-2" />Validating…</> : "Validate selection and preview"}
                                </button>
                                {selectedIds.length === 1 && <div className="alert alert-info mt-3 mb-0">
                                    One PR follows the existing single PR workflow. <button type="button" className="btn btn-sm btn-link align-baseline p-0 ms-1" onClick={() => navigate(`/staff/rfq/create/${selectedIds[0]}`)}>Continue to single PR RFQ creation</button>
                                </div>}
                                {compatible && <div className="alert alert-success mt-3 mb-0"><CheckCircle2 size={17} className="me-2" />Backend confirms the selected PRs are compatible.</div>}
                            </div>
                        </section>
                    </div>

                    <div className="col-xl-7">
                        {preview && <>
                            <section className="card border-0 shadow-sm mb-3"><div className="card-body">
                                <h2 className="h5">2. Allocate consolidated item quantities</h2>
                                {preview.items.map((group, groupIndex) => <div key={group.key || groupIndex} className="border rounded p-3 mb-3">
                                    <div className="fw-bold">{group.item_name} — {group.unit}</div>
                                    <div className="small text-muted mb-2">{group.specification || "No specification"} · up to {formatQuantity(group.available_quantity)} available across sources</div>
                                    {(group.source_items || []).map((source) => {
                                        const current = Number(allocations[source.pr_item_id] || 0);
                                        const remainingAfter = Math.max(0, Number(source.remaining_quantity) - current);
                                        return <div key={source.pr_item_id} className="row align-items-center g-2 py-2 border-top">
                                            <div className="col-md-7 small"><strong>{source.department_name}</strong> · {source.pr_number}<br />Original {formatQuantity(source.original_quantity)} · Previously allocated {formatQuantity(source.allocated_quantity)} · Available {formatQuantity(source.remaining_quantity)} {source.unit}{source.budget_issue && <div className="text-danger mt-1">Not allocatable: {source.budget_issue}</div>}</div>
                                            <div className="col-md-3"><label className="form-label small mb-1">This RFQ</label><input aria-label={`Allocation quantity for ${source.pr_number} ${source.item_name}`} type="number" min="0" max={source.remaining_quantity} step="0.01" className="form-control form-control-sm" value={allocations[source.pr_item_id] ?? "0"} disabled={Boolean(source.budget_issue)} onChange={(event) => updateAllocation(source, event.target.value)} /></div>
                                            <div className="col-md-2 small text-md-end">Remaining<br /><strong>{formatQuantity(remainingAfter)}</strong></div>
                                        </div>;
                                    })}
                                </div>)}
                                <div className="text-end fw-bold">Total proposed RFQ quantity: {formatQuantity(totalAllocated)}</div>
                            </div></section>

                            <section className="card border-0 shadow-sm"><div className="card-body">
                                <h2 className="h5">3. Confirm RFQ details</h2>
                                <div className="row g-3">
                                    <div className="col-12"><label className="form-label">Title (optional)</label><input className="form-control" maxLength={255} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Defaults to a title based on the selected PRs" /></div>
                                    <div className="col-12"><label className="form-label">Description (optional)</label><textarea className="form-control" rows={2} value={description} onChange={(event) => setDescription(event.target.value)} /></div>
                                    <div className="col-md-6"><label className="form-label">Closing date and time</label><input type="datetime-local" required className="form-control" value={closingDate} onChange={(event) => setClosingDate(event.target.value)} /></div>
                                </div>
                                <hr />
                                <h3 className="h6">Confirmation summary</h3>
                                <p className="small mb-2">{selectedPRs.length} PRs: {selectedPRs.map((pr) => `${pr.pr_number} (${pr.department?.name})`).join(", ")}</p>
                                <ul className="small">{preparedItems.map((group, index) => <li key={index}>{group.item_name} — {formatQuantity(group.allocations.reduce((sum, row) => sum + row.quantity, 0))} {group.unit} ({group.allocations.length} source allocation{group.allocations.length === 1 ? "" : "s"})</li>)}</ul>
                                <p className="small text-muted">Closing: {closingDate ? new Date(closingDate).toLocaleString("en-PH") : "Not set"}. The RFQ will be created as a draft and can be managed from its details page.</p>
                                <button className="btn btn-primary" disabled={!compatible || creating || preparedItems.length === 0} onClick={handleCreate}>
                                    {creating ? <><Loader2 size={16} className="me-2" />Creating…</> : "Confirm and create consolidated RFQ"}
                                </button>
                            </div></section>
                        </>}
                        {!preview && <div className="card border-0 shadow-sm"><div className="card-body text-muted">Select compatible PRs and run backend validation to preview their matching item groups and available allocations.</div></div>}
                    </div>
                </div>
            )}
            <style>{`@media (max-width: 576px) { input[type="number"] { min-height: 42px; } }`}</style>
        </ProcurementStaffLayout>
    );
}
