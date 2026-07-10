import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import ProcurementHeadLayout from "../../../layouts/ProcurementHeadLayout";
import PageHeader from '../../../components/procurement/ProcurementPageHeader';

import { getAPPs } from "../../../services/planningService";

const APPApprovalList = () => {
    const [apps, setApps] = useState([]);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");

    useEffect(() => {
        fetchApps();
    }, []);

    const fetchApps = async () => {
        try {
            setLoading(true);

            const response = await getAPPs();

            setApps(response.data.data);
        } catch (error) {
            console.error("Error fetching APPs:", error);
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat("en-PH", {
            style: "currency",
            currency: "PHP",
        }).format(amount || 0);
    };

    const formatDate = (date) => {
        if (!date) return "-";

        return new Date(date).toLocaleDateString("en-PH", {
            year: "numeric",
            month: "long",
            day: "numeric",
        });
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case "SUBMITTED":
                return <span className="badge bg-warning text-dark">Submitted</span>;
            case "APPROVED":
                return <span className="badge bg-success">Approved</span>;
            case "REJECTED":
                return <span className="badge bg-danger">Rejected</span>;
            default:
                return <span className="badge bg-secondary">{status}</span>;
        }
    };

    const filteredApps = apps.filter((app) => {
        const matchesSearch =
            (app.fiscal_year?.toString() || "")
                .toLowerCase()
                .includes(search.toLowerCase()) ||
            (app.generated_by_name || "")
                .toLowerCase()
                .includes(search.toLowerCase());

        const matchesStatus =
            statusFilter === "ALL" ||
            app.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    return (
        <ProcurementHeadLayout>
            <PageHeader
                title="Annual Procurement Plans"
                subtitle="Review and approve submitted Annual Procurement Plans."
            />

            <div className="row mb-1">

                <div className="col-xl-3 col-md-6 mb-3">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body">

                            <small className="text-muted text-uppercase">
                                Total APPs
                            </small>

                            <h2 className="fw-bold mt-2 mb-0">
                                {apps.length}
                            </h2>

                        </div>
                    </div>
                </div>

                <div className="col-xl-3 col-md-6 mb-3">
                    <div className="card border-0 shadow-sm h-100">

                        <div className="card-body">

                            <small className="text-muted text-uppercase">
                                Submitted
                            </small>

                            <h2 className="fw-bold text-warning mt-2 mb-0">

                                {
                                    apps.filter(app => app.status === "SUBMITTED").length
                                }

                            </h2>

                        </div>

                    </div>
                </div>

                <div className="col-xl-3 col-md-6 mb-3">
                    <div className="card border-0 shadow-sm h-100">

                        <div className="card-body">

                            <small className="text-muted text-uppercase">
                                Approved
                            </small>

                            <h2 className="fw-bold text-success mt-2 mb-0">

                                {
                                    apps.filter(app => app.status === "APPROVED").length
                                }

                            </h2>

                        </div>

                    </div>
                </div>

                <div className="col-xl-3 col-md-6 mb-3">
                    <div className="card border-0 shadow-sm h-100">

                        <div className="card-body">

                            <small className="text-muted text-uppercase">
                                Rejected
                            </small>

                            <h2 className="fw-bold text-danger mt-2 mb-0">

                                {
                                    apps.filter(app => app.status === "REJECTED").length
                                }

                            </h2>

                        </div>

                    </div>
                </div>

            </div>

            <div className="card border-0 shadow-sm">

                <div className="card-body border-bottom">

                    <div className="row g-3">

                        <div className="col-lg-8 mb-2">

                            <label className="form-label fw-semibold">
                                Search
                            </label>

                            <input
                                type="text"
                                className="form-control"
                                placeholder="Search by fiscal year or generated by..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />

                        </div>

                        <div className="col-lg-4">

                            <label className="form-label fw-semibold">
                                Status
                            </label>

                            <select
                                className="form-select"
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                            >

                                <option value="ALL">
                                    All APPs
                                </option>

                                <option value="SUBMITTED">
                                    Submitted
                                </option>

                                <option value="APPROVED">
                                    Approved
                                </option>

                                <option value="REJECTED">
                                    Rejected
                                </option>

                            </select>

                        </div>

                    </div>

                </div>

                <div className="card-body">

                    {loading ? (
                        <div className="text-center py-5">
                            <div className="spinner-border text-danger" />
                        </div>
                    ) : apps.length === 0 ? (
                        <div className="text-center py-5 text-muted">
                            No submitted APPs found.
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <div className="table-responsive">

                                <table className="table table-hover align-middle mb-0">

                                    <thead className="table-light">

                                        <tr>

                                            <th width="60">#</th>

                                            <th>Fiscal Year</th>

                                            <th>Generated By</th>

                                            <th>Total Budget</th>

                                            <th>Submitted Date</th>

                                            <th className="text-center">Status</th>

                                            <th className="text-center" width="150">
                                                Action
                                            </th>

                                        </tr>

                                    </thead>

                                    <tbody>

                                        {filteredApps.length === 0 ? (

                                            <tr>

                                                <td colSpan="7" className="text-center py-5">

                                                    <div className="text-muted">

                                                        <h6>No Annual Procurement Plans found.</h6>

                                                        <small>
                                                            Try changing your search or status filter.
                                                        </small>

                                                    </div>

                                                </td>

                                            </tr>

                                        ) : (

                                            filteredApps.map((app, index) => (

                                                <tr key={app.id}>

                                                    <td className="fw-semibold">
                                                        {index + 1}
                                                    </td>

                                                    <td>

                                                        <div className="fw-semibold">
                                                            FY {app.fiscal_year}
                                                        </div>

                                                        <small className="text-muted">
                                                            APP
                                                        </small>

                                                    </td>

                                                    <td>

                                                        <div className="fw-semibold">
                                                            {app.generated_by_name}
                                                        </div>

                                                    </td>

                                                    <td>

                                                        <span className="fw-bold text-success">
                                                            {formatCurrency(app.total_budget)}
                                                        </span>

                                                    </td>

                                                    <td>

                                                        {formatDate(app.submitted_at)}

                                                    </td>

                                                    <td className="text-center">

                                                        {getStatusBadge(app.status)}

                                                    </td>

                                                    <td className="text-center">

                                                        {app.status === "SUBMITTED" && (

                                                            <Link
                                                                to={`/head/apps/${app.id}`}
                                                                className="btn btn-sm btn-danger"
                                                            >
                                                                Review
                                                            </Link>

                                                        )}

                                                        {app.status === "APPROVED" && (

                                                            <Link
                                                                to={`/head/apps/${app.id}`}
                                                                className="btn btn-sm btn-outline-success"
                                                            >
                                                                View
                                                            </Link>

                                                        )}

                                                        {app.status === "REJECTED" && (

                                                            <Link
                                                                to={`/head/apps/${app.id}`}
                                                                className="btn btn-sm btn-outline-danger"
                                                            >
                                                                View
                                                            </Link>

                                                        )}

                                                        {app.status === "DRAFT" && (

                                                            <button
                                                                className="btn btn-sm btn-outline-secondary"
                                                                disabled
                                                            >
                                                                Draft
                                                            </button>

                                                        )}

                                                    </td>

                                                </tr>

                                            ))

                                        )}

                                    </tbody>

                                    <tfoot className="table-light">

                                        <tr>

                                            <td colSpan="7">

                                                <div className="d-flex justify-content-between">

                                                    <span className="fw-semibold">

                                                        Showing {filteredApps.length} APP(s)

                                                    </span>

                                                    <span className="text-muted">

                                                        Total Records: {apps.length}

                                                    </span>

                                                </div>

                                            </td>

                                        </tr>

                                    </tfoot>

                                </table>

                            </div>
                        </div>
                    )}

                </div>
            </div>
        </ProcurementHeadLayout >
    );
};

export default APPApprovalList;