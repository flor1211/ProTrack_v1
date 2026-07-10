import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import ProcurementHeadLayout from "../../../layouts/ProcurementHeadLayout";
import ProcurementPageHeader from "../../../components/procurement/ProcurementPageHeader";

import { getAwardRecommendations } from "../../../services/procurementService";

const AwardRecommendationList = () => {
    const [recommendations, setRecommendations] = useState([]);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");

    useEffect(() => {
        fetchRecommendations();
    }, []);

    const fetchRecommendations = async () => {
        try {
            const response = await getAwardRecommendations();
            setRecommendations(response.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const totalRecommendations = recommendations.length;

    const totalRecommendedAmount = recommendations.reduce(
        (sum, item) => sum + Number(item.recommended_amount || 0),
        0
    );

    const pendingApproval = recommendations.filter(
        (item) => item.status === "RECOMMENDED"
    ).length;

    const filteredRecommendations = recommendations.filter((item) => {
        const keyword = search.toLowerCase();

        return (
            item.rfq_number.toLowerCase().includes(keyword) ||
            item.pr_number.toLowerCase().includes(keyword) ||
            item.department.toLowerCase().includes(keyword) ||
            item.recommended_supplier.toLowerCase().includes(keyword)
        );
    });

    return (
        <ProcurementHeadLayout>
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h3 className="fw-bold mb-1">
                        Award Recommendations
                    </h3>
                    <p className="text-muted mb-0">
                        Review BAC supplier recommendations before awarding procurement.
                    </p>
                </div>
            </div>

            {loading ? (
                <div className="text-center py-5">
                    <div className="spinner-border text-danger"></div>
                </div>
            ) : (
                <>

                    <div className="row g-3 mb-4">

                        <div className="col-md-4">
                            <div className="card shadow-sm border-0 h-100">
                                <div className="card-body">
                                    <h6 className="text-muted mb-2">
                                        Total Recommendations
                                    </h6>

                                    <h2 className="fw-bold text-primary mb-0">
                                        {totalRecommendations}
                                    </h2>
                                </div >
                            </div >
                        </div >

                        <div className="col-md-4">
                            <div className="card shadow-sm border-0 h-100">
                                <div className="card-body">
                                    <h6 className="text-muted mb-2">
                                        Total Recommended Amount
                                    </h6>

                                    <h2 className="fw-bold text-success mb-0">
                                        ₱{totalRecommendedAmount.toLocaleString("en-PH", {
                                            minimumFractionDigits: 2,
                                            maximumFractionDigits: 2,
                                        })}
                                    </h2>
                                </div>
                            </div>
                        </div>

                        <div className="col-md-4">
                            <div className="card shadow-sm border-0 h-100">
                                <div className="card-body">
                                    <h6 className="text-muted mb-2">
                                        Pending Approval
                                    </h6>

                                    <h2 className="fw-bold text-warning mb-0">
                                        {pendingApproval}
                                    </h2>
                                </div>
                            </div>
                        </div>



                        <div className="card shadow-sm border-0 mb-3">

                            <div className="card-body">

                                <div className="row g-3 align-items-center">

                                    <div className="col-md-6">

                                        <div className="input-group">

                                            <span className="input-group-text">
                                                <i className="bi bi-search"></i>
                                            </span>

                                            <input
                                                type="text"
                                                className="form-control"
                                                placeholder="Search RFQ, PR, Department or Supplier..."
                                                value={search}
                                                onChange={(e) => setSearch(e.target.value)}
                                            />

                                        </div>

                                    </div>

                                    <div className="col-md-6 text-md-end">

                                        <button
                                            className="btn btn-outline-secondary"
                                            onClick={fetchRecommendations}
                                        >
                                            <i className="bi bi-arrow-clockwise me-2"></i>

                                            Refresh
                                        </button>

                                    </div>

                                </div>

                            </div>

                        </div>

                        <div className="table-responsive">

                            <table className="table table-hover align-middle mb-0">

                                <thead className="table-light">
                                    <tr>
                                        <th>RFQ No.</th>
                                        <th>PR No.</th>
                                        <th>Department</th>
                                        <th>Recommended Supplier</th>
                                        <th className="text-end">Amount</th>
                                        <th>Date Recommended</th>
                                        <th>Status</th>
                                        <th className="text-center">Actions</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {filteredRecommendations.length === 0 ? (

                                        <tr>
                                            <td colSpan="8" className="text-center py-5 text-muted">
                                                <div className="py-4">

                                                    <i className="bi bi-inbox display-5 text-muted"></i>

                                                    <p className="mt-3 mb-0 text-muted">
                                                        No award recommendations available.
                                                    </p>

                                                </div>
                                            </td>
                                        </tr>

                                    ) : (

                                        filteredRecommendations.map((item) => (

                                            <tr key={item.id}>

                                                <td className="fw-semibold">
                                                    {item.rfq_number}
                                                </td>

                                                <td>
                                                    {item.pr_number}
                                                </td>

                                                <td>
                                                    {item.department}
                                                </td>

                                                <td>
                                                    {item.recommended_supplier}
                                                </td>

                                                <td className="text-end fw-semibold">
                                                    ₱{Number(item.recommended_amount).toLocaleString("en-PH", {
                                                        minimumFractionDigits: 2,
                                                        maximumFractionDigits: 2,
                                                    })}
                                                </td>

                                                <td>
                                                    {new Date(item.recommended_at).toLocaleDateString()}
                                                </td>

                                                <td>

                                                    <span className="badge bg-warning text-dark">
                                                        Recommended
                                                    </span>

                                                </td>

                                                <td className="text-center">

                                                    <Link
                                                        to={`/head/recommendations/${item.id}`}
                                                        className="btn btn-sm btn-outline-primary"
                                                    >
                                                        <i className="bi bi-eye me-1"></i>

                                                        View
                                                    </Link>

                                                </td>

                                            </tr>

                                        ))

                                    )}

                                </tbody>

                            </table>

                        </div>




                    </div >
                </>
            )}




        </ProcurementHeadLayout >

    );
};

export default AwardRecommendationList;