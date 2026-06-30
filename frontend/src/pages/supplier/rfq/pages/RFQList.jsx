import SupplierLayout from "../../../../layouts/SupplierLayout";
import PageHeader from "../../../../components/supplier/SupplierPageHeader";

import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from "react-router-dom";

import { getMyRFQs } from "../../../../services/supplierRFQService";

const RFQList = () => {

    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [rfqs, setRFQs] = useState([]);

    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("ALL");

    useEffect(() => {
        loadRFQs();
    }, [])

    const loadRFQs = async () => {
        try {
            const response = await getMyRFQs();
            setRFQs(response.data.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false)
        }
    }

    const filteredRFQs = useMemo(() => {
        return rfqs.filter((rfq) => {
            const matchesSearch =
                rfq.rfq_number
                    .toLowerCase()
                    .includes(search.toLowerCase()) ||
                rfq.title
                    .toLowerCase()
                    .includes(search.toLowerCase());

            const matchesFilter =
                filter === "ALL"
                    ? true
                    : rfq.invitation_status === filter;

            return matchesSearch && matchesFilter;
        });
    }, [rfqs, search, filter]);

    const stats = useMemo(() => {
        return {
            open: rfqs.filter((r) => r.status === "PUBLISHED").length,

            submitted: rfqs.filter(
                (r) => r.invitation_status === "RESPONDED"
            ).length,

            awarded: rfqs.filter((r) => r.status === "AWARDED").length,

            closingSoon: rfqs.filter((r) => {
                const today = new Date();
                const closing = new Date(r.closing_date);

                const diff =
                    (closing - today) /
                    (1000 * 60 * 60 * 24);

                return diff <= 7 && diff >= 0;
            }).length,
        };
    }, [rfqs]);

    const invitationBadge = (status) => {
        switch (status) {
            case "INVITED":
                return (
                    <span className="badge bg-primary">
                        INVITED
                    </span>
                );

            case "VIEWED":
                return (
                    <span className="badge bg-info">
                        VIEWED
                    </span>
                );

            case "RESPONDED":
                return (
                    <span className="badge bg-success">
                        RESPONDED
                    </span>
                );

            case "DECLINED":
                return (
                    <span className="badge bg-danger">
                        DECLINED
                    </span>
                );

            default:
                return (
                    <span className="badge bg-secondary">
                        {status}
                    </span>
                );
        }
    };

    const rfqStatusBadge = (status) => {
        switch (status) {
            case "PUBLISHED":
                return (
                    <span className="badge bg-success">
                        PUBLISHED
                    </span>
                );

            case "UNDER_EVALUATION":
                return (
                    <span className="badge bg-warning text-dark">
                        UNDER EVALUATION
                    </span>
                );

            case "CLOSED":
                return (
                    <span className="badge bg-secondary">
                        CLOSED
                    </span>
                );

            case "AWARDED":
                return (
                    <span className="badge bg-primary">
                        AWARDED
                    </span>
                );

            default:
                return (
                    <span className="badge bg-light text-dark">
                        {status}
                    </span>
                );
        }
    };

    const daysLeft = (closingDate) => {
        const today = new Date();

        const closing = new Date(closingDate);

        const diff = Math.ceil(
            (closing - today) /
            (1000 * 60 * 60 * 24)
        );

        if (diff < 0) return "Closed";

        if (diff === 0) return "Closes Today";

        if (diff === 1) return "1 Day Left";

        return `${diff} Days Left`;
    };

    return (
        <SupplierLayout>
            <div className="container-fluid p-0">

                {/* Header */}

                <div className="d-flex justify-content-between align-items-center mb-4">
                    <div>
                        <h3 className="fw-bold mb-1">
                            Request for Quotations
                        </h3>
                        <p className="text-muted mb-0">
                            View all procurement opportunities.
                        </p>
                    </div>

                </div>

                {/* Statistics */}
                <div className="row g-3 mb-2">
                    <div className="col-lg-3">
                        <div className="card shadow-sm border-1">
                            <div className="card-body">
                                <h6 className="text-muted">
                                    Open RFQs
                                </h6>
                                <h2 className="fw-bold text-danger">
                                    {stats.open}
                                </h2>
                            </div>
                        </div>
                    </div>

                    <div className="col-lg-3">
                        <div className="card shadow-sm border-1">
                            <div className="card-body">
                                <h6 className="text-muted">
                                    Submitted
                                </h6>
                                <h2 className="fw-bold text-success">
                                    {stats.submitted}
                                </h2>
                            </div>
                        </div>
                    </div>

                    <div className="col-lg-3">
                        <div className="card shadow-sm border-1">
                            <div className="card-body">
                                <h6 className="text-muted">
                                    Awarded
                                </h6>
                                <h2 className="fw-bold text-primary">
                                    {stats.awarded}
                                </h2>
                            </div>
                        </div>
                    </div>

                    <div className="col-lg-3">
                        <div className="card shadow-sm border-1">
                            <div className="card-body">
                                <h6 className="text-muted">
                                    Closing Soon
                                </h6>
                                <h2 className="fw-bold text-warning">
                                    {stats.closingSoon}
                                </h2>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Search */}
                <div className="card shadow-sm border-0">
                    <div className="card-body">
                        <div className="row mb-3 g-2">
                            <div className="col-md-8 ">
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Search RFQ Number or Title..."
                                    value={search}
                                    onChange={(e) =>
                                        setSearch(e.target.value)
                                    }
                                />
                            </div>

                            <div className="col-md-4">
                                <select
                                    className="form-select"
                                    value={filter}
                                    onChange={(e) =>
                                        setFilter(e.target.value)
                                    }
                                >
                                    <option value="ALL">
                                        All Invitations
                                    </option>

                                    <option value="INVITED">
                                        Invited
                                    </option>

                                    <option value="VIEWED">
                                        Viewed
                                    </option>

                                    <option value="RESPONDED">
                                        Responded
                                    </option>

                                    <option value="DECLINED">
                                        Declined
                                    </option>

                                </select>
                            </div>
                        </div>

                        {loading ? (

                            <div className="text-center py-5">
                                <div className="spinner-border text-danger"></div>
                            </div>

                        ) : filteredRFQs.length === 0 ? (

                            <div className="text-center py-5">
                                <h5>No RFQs Found</h5>
                                <p className="text-muted">
                                    There are currently no RFQ invitations.
                                </p>
                            </div>

                        ) : (

                            <div className="table-responsive">
                                <table className="table table-hover align-middle">
                                    <thead className="table-light">
                                        <tr>
                                            <th>RFQ No.</th>
                                            <th>Title</th>
                                            <th>Closing Date</th>
                                            <th>Invitation</th>
                                            <th>Status</th>
                                            <th></th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {filteredRFQs.map((rfq) => (
                                            <tr key={rfq.id}>
                                                <td className="fw-semibold">
                                                    {rfq.rfq_number}
                                                </td>
                                                <td>
                                                    <div className="fw-semibold">
                                                        {rfq.title}
                                                    </div>
                                                    <small className="text-muted">
                                                        {rfq.description}
                                                    </small>

                                                </td>

                                                <td>
                                                    <div>
                                                        {new Date(
                                                            rfq.closing_date
                                                        ).toLocaleDateString()}
                                                    </div>
                                                    <small className="text-danger">
                                                        {daysLeft(
                                                            rfq.closing_date
                                                        )}
                                                    </small>
                                                </td>

                                                <td>
                                                    {invitationBadge(
                                                        rfq.invitation_status
                                                    )}
                                                </td>

                                                <td>
                                                    {rfqStatusBadge(
                                                        rfq.status
                                                    )}
                                                </td>

                                                <td>
                                                    <button
                                                        className="btn btn-danger btn-sm"
                                                        onClick={() =>
                                                            navigate(
                                                                `/supplier/rfqs/${rfq.id}`
                                                            )
                                                        }
                                                    >
                                                        View Details
                                                    </button>

                                                </td>

                                            </tr>

                                        ))}

                                    </tbody>
                                </table>
                            </div>

                        )}

                    </div>
                </div>
            </div>
        </SupplierLayout>
    );
}

export default RFQList;
