import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import ProcurementHeadLayout from "../../../layouts/ProcurementHeadLayout";
import ProcurementPageHeader from "../../../components/procurement/ProcurementPageHeader";

import { getRFQs } from "../../../services/rfqService";

const RFQList = () => {

    const [rfqs, setRFQs] = useState([]);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");

    useEffect(() => {
        fetchRFQs();
    }, []);

    const fetchRFQs = async () => {
        try {
            setLoading(true);
            const response = await getRFQs();
            setRFQs(response.data.data);
        } catch (error) {
            console.error("Error fetching RFQs:", error);
        } finally {
            setLoading(false);
        }
    };

    const statistics = useMemo(() => {
        return {
            total: rfqs.length,

            draft: rfqs.filter(
                rfq => rfq.status === "DRAFT"
            ).length,

            published: rfqs.filter(
                rfq => rfq.status === "PUBLISHED"
            ).length,

            closed: rfqs.filter(
                rfq => rfq.status === "CLOSED"
            ).length,
        };
    }, [rfqs]);

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString("en-PH", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat("en-PH", {
            style: "currency",
            currency: "PHP",
        }).format(amount || 0);
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case "DRAFT":
                return "secondary";

            case "PUBLISHED":
                return "primary";

            case "CLOSED":
                return "warning";

            case "UNDER_EVALUATION":
                return "info";

            case "AWARDED":
                return "success";

            case "CANCELLED":
                return "danger";

            default:
                return "dark";
        }
    };

    const filteredRFQs = rfqs.filter((rfq) => {

        const keyword = search.toLowerCase();

        const matchesSearch =
            rfq.rfq_number.toLowerCase().includes(keyword) ||
            rfq.title.toLowerCase().includes(keyword) ||
            rfq.pr_number.toLowerCase().includes(keyword) ||
            rfq.department_name.toLowerCase().includes(keyword);

        const matchesStatus =
            statusFilter === "ALL" ||
            rfq.status === statusFilter;

        const closing = new Date(rfq.closing_date);

        const matchesFrom =
            !fromDate ||
            closing >= new Date(fromDate);

        const matchesTo =
            !toDate ||
            closing <= new Date(toDate);

        return (
            matchesSearch &&
            matchesStatus &&
            matchesFrom &&
            matchesTo
        );

    });

    const getRFQDetailsRoute = (rfq) => {
        switch (rfq.status) {
            case "RECOMMENDED":
                return `/head/recommendations/${rfq.id}`;

            case "AWARDED":
                return `/head/awarded/${rfq.id}`;

            default:
                return `/head/rfq/${rfq.id}`;
        }
    };

    return (
        <ProcurementHeadLayout>
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h4 className="fw-bold mb-1">
                        RFQ Management
                    </h4>
                    <p className="text-muted mb-0">
                        Manage all Request for Quotations.
                    </p>
                </div>

                <Link
                    to="/head/rfq/create"
                    className="btn btn-danger"
                >
                    <i className="bi bi-plus-circle me-2"></i>
                    Create RFQ
                </Link>

            </div>

            <div className="card border-0 shadow-sm">

                <div className="row g-3 mb-4">

                    <div className="col-lg-3 col-md-6">
                        <div className="card border-0 shadow-sm h-100">
                            <div className="card-body d-flex align-items-center">
                                <div
                                    className="bg-primary-subtle rounded-4 d-flex justify-content-center align-items-center"
                                    style={{ width: 60, height: 60 }}
                                >
                                    <i className="bi bi-file-earmark-text fs-3 text-primary"></i>
                                </div>

                                <div className="ms-3">
                                    <div className="text-muted">Total RFQs</div>
                                    <h2 className="fw-bold mb-0">{statistics.total}</h2>
                                    <small className="text-muted">All Records</small>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="col-lg-3 col-md-6">
                        <div className="card border-0 shadow-sm h-100">
                            <div className="card-body d-flex align-items-center">
                                <div
                                    className="bg-secondary-subtle rounded-4 d-flex justify-content-center align-items-center"
                                    style={{ width: 60, height: 60 }}
                                >
                                    <i className="bi bi-pencil-square fs-3 text-secondary"></i>
                                </div>

                                <div className="ms-3">
                                    <div className="text-muted">Draft</div>
                                    <h2 className="fw-bold mb-0">{statistics.draft}</h2>
                                    <small className="text-muted">Pending Publish</small>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="col-lg-3 col-md-6">
                        <div className="card border-0 shadow-sm h-100">
                            <div className="card-body d-flex align-items-center">
                                <div
                                    className="bg-success-subtle rounded-4 d-flex justify-content-center align-items-center"
                                    style={{ width: 60, height: 60 }}
                                >
                                    <i className="bi bi-broadcast fs-3 text-success"></i>
                                </div>

                                <div className="ms-3">
                                    <div className="text-muted">Published</div>
                                    <h2 className="fw-bold mb-0">{statistics.published}</h2>
                                    <small className="text-muted">Open to Suppliers</small>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="col-lg-3 col-md-6">
                        <div className="card border-0 shadow-sm h-100">
                            <div className="card-body d-flex align-items-center">
                                <div
                                    className="bg-dark-subtle rounded-4 d-flex justify-content-center align-items-center"
                                    style={{ width: 60, height: 60 }}
                                >
                                    <i className="bi bi-lock fs-3 text-dark"></i>
                                </div>

                                <div className="ms-3">
                                    <div className="text-muted">Closed</div>
                                    <h2 className="fw-bold mb-0">{statistics.closed}</h2>
                                    <small className="text-muted">Completed</small>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="card-body">
                    <div className="row g-3 mb-4">
                        <div className="col-lg-4">
                            <label className="form-label fw-semibold">
                                Search
                            </label>

                            <div className="input-group">
                                <span className="input-group-text">
                                    <i className="bi bi-search"></i>
                                </span>

                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="RFQ Number, PR Number or Title"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="col-lg-2">
                            <label className="form-label fw-semibold">
                                Status
                            </label>

                            <select
                                className="form-select"
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                            >
                                <option value="ALL">All</option>
                                <option value="DRAFT">Draft</option>
                                <option value="PUBLISHED">Published</option>
                                <option value="CLOSED">Closed</option>
                                <option value="UNDER_EVALUATION">Under Evaluation</option>
                                <option value="AWARDED">Awarded</option>
                                <option value="CANCELLED">Cancelled</option>
                            </select>
                        </div>

                        <div className="col-lg-2">
                            <label className="form-label fw-semibold">
                                From
                            </label>

                            <input
                                type="date"
                                className="form-control"
                                value={fromDate}
                                onChange={(e) => setFromDate(e.target.value)}
                            />
                        </div>

                        <div className="col-lg-2">
                            <label className="form-label fw-semibold">
                                To
                            </label>
                            <input
                                type="date"
                                className="form-control"
                                value={toDate}
                                onChange={(e) => setToDate(e.target.value)}
                            />
                        </div>

                        <div className="col-lg-2 d-grid">
                            <button
                                className="btn btn-outline-secondary btn-sm"
                                onClick={() => {
                                    setSearch("");
                                    setStatusFilter("ALL");
                                    setFromDate("");
                                    setToDate("");
                                }}
                            >
                                <i className="bi bi-arrow-clockwise me-2"></i>
                                Reset
                            </button>
                        </div>
                    </div>

                    {loading ? (

                        <div className="text-center py-5">
                            <div
                                className="spinner-border text-danger"
                                role="status"
                            >
                                <span className="visually-hidden">
                                    Loading...
                                </span>
                            </div>
                        </div>

                    ) : filteredRFQs.length === 0 ? (

                        <div className="text-center py-5 text-muted">

                            <i className="bi bi-file-earmark-text display-4 d-block mb-3"></i>

                            <h5>No RFQs Found</h5>

                            <p>
                                There are no Request for Quotations available.
                            </p>

                        </div>

                    ) : (

                        <div className="table-responsive">
                            <table className="table table-hover align-middle">
                                <thead className="table-light">
                                    <tr>
                                        <th>RFQ Number</th>
                                        <th>Title</th>
                                        <th>PR Number</th>
                                        <th>Department</th>
                                        <th>Closing Date</th>
                                        <th>Status</th>
                                        <th className="text-center">
                                            Invited
                                        </th>
                                        <th className="text-center">
                                            Quotations
                                        </th>
                                        <th className="text-end">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredRFQs.map((rfq) => (
                                        <tr key={rfq.id}>
                                            <td>
                                                <strong>{rfq.rfq_number}</strong>
                                            </td>
                                            <td>{rfq.title}</td>
                                            <td>{rfq.pr_number}</td>
                                            <td>{rfq.department_name}</td>
                                            <td>{formatDate(rfq.closing_date)}</td>
                                            <td>
                                                <span
                                                    className={`badge bg-${getStatusBadge(rfq.status)}`}
                                                >
                                                    {rfq.status.replaceAll("_", " ")}
                                                </span>
                                            </td>
                                            <td className="text-center">
                                                {rfq.invited_suppliers}
                                            </td>
                                            <td className="text-center">
                                                {rfq.quotation_count}
                                            </td>
                                            <td className="text-center">
                                                <Link
                                                    to={getRFQDetailsRoute(rfq)}
                                                    className="btn btn-outline-primary btn-sm"
                                                >
                                                    <i className="bi bi-eye"></i>
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                    )}

                </div>

            </div>

        </ProcurementHeadLayout>
    );

};

export default RFQList;