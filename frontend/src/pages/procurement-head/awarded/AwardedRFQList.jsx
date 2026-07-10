import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import ProcurementHeadLayout from "../../../layouts/ProcurementHeadLayout";
import ProcurementPageHeader from "../../../components/procurement/ProcurementPageHeader";


import { getAwardedRFQs } from "../../../services/procurementService";

const AwardedRFQList = () => {

    const [rfqs, setRFQs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchRFQs();
    }, []);

    const fetchRFQs = async () => {

        try {

            const response =
                await getAwardedRFQs();

            setRFQs(response.data);

        } catch (error) {

            console.error(error);

        } finally {

            setLoading(false);

        }

    };

    if (loading) {

        return (
            <ProcurementHeadLayout>
                <div className="text-center py-5">
                    <div className="spinner-border text-primary"></div>
                </div>
            </ProcurementHeadLayout>


        );
    }

    const totalAwarded = rfqs.length;

    const totalAwardedAmount = rfqs.reduce(
        (sum, item) => sum + Number(item.amount || 0),
        0
    );

    return (

        <ProcurementHeadLayout>
            <div className="d-flex justify-content-between align-items-center mb-4">

                <div>

                    <h3 className="fw-bold mb-1">
                        Awarded RFQs
                    </h3>

                    <p className="text-muted mb-0">
                        View all approved and awarded procurement requests.
                    </p>

                </div>

            </div>

            <div className="row g-3 mb-4">

                <div className="col-md-6">

                    <div className="card border-0 shadow-sm">

                        <div className="card-body">

                            <h6 className="text-muted">
                                Total Awarded RFQs
                            </h6>

                            <h2 className="fw-bold text-primary">
                                {totalAwarded}
                            </h2>

                        </div>

                    </div>

                </div>

                <div className="col-md-6">

                    <div className="card border-0 shadow-sm">

                        <div className="card-body">

                            <h6 className="text-muted">
                                Total Awarded Amount
                            </h6>

                            <h2 className="fw-bold text-success">

                                ₱{totalAwardedAmount.toLocaleString(
                                    "en-PH",
                                    {
                                        minimumFractionDigits: 2,
                                        maximumFractionDigits: 2,
                                    }
                                )}

                            </h2>

                        </div>

                    </div>

                </div>

            </div>
            <div className="card border-0 shadow-sm">

                <div className="card-header bg-white">

                    <h5 className="mb-0">
                        Awarded RFQs
                    </h5>

                </div>

                <div className="card-body p-0">
                    <div className="table-responsive">

                        <table className="table table-hover align-middle mb-0">

                            <thead className="table-light">

                                <tr>

                                    <th>RFQ No.</th>

                                    <th>PR No.</th>

                                    <th>Department</th>

                                    <th>Awarded Supplier</th>

                                    <th className="text-end">
                                        Award Amount
                                    </th>

                                    <th>Award Date</th>

                                    <th>Status</th>

                                    <th className="text-center">
                                        Action
                                    </th>

                                </tr>

                            </thead>

                            <tbody>

                                {rfqs.length === 0 ? (

                                    <tr>

                                        <td
                                            colSpan="8"
                                            className="text-center py-5 text-muted"
                                        >

                                            No awarded RFQs found.

                                        </td>

                                    </tr>

                                ) : (

                                    rfqs.map((rfq) => (

                                        <tr key={rfq.id}>

                                            <td className="fw-semibold">
                                                {rfq.rfq_number}
                                            </td>

                                            <td>
                                                {rfq.pr_number}
                                            </td>

                                            <td>
                                                {rfq.department}
                                            </td>

                                            <td>
                                                {rfq.supplier}
                                            </td>

                                            <td className="text-end fw-semibold">

                                                ₱{Number(rfq.amount).toLocaleString(
                                                    "en-PH",
                                                    {
                                                        minimumFractionDigits: 2,
                                                        maximumFractionDigits: 2,
                                                    }
                                                )}

                                            </td>

                                            <td>

                                                {new Date(rfq.awarded_at).toLocaleDateString(
                                                    "en-PH",
                                                    {
                                                        year: "numeric",
                                                        month: "short",
                                                        day: "numeric",
                                                    }
                                                )}

                                            </td>

                                            <td>

                                                <span className="badge bg-success">
                                                    Awarded
                                                </span>

                                            </td>

                                            <td className="text-center">

                                                <Link
                                                    to={`/head/awarded/${rfq.id}`}
                                                    className="btn btn-outline-primary btn-sm"
                                                >
                                                    <i className="bi bi-eye"></i>
                                                </Link>

                                            </td>

                                        </tr>

                                    ))

                                )}

                            </tbody>

                        </table>

                    </div>
                </div>

            </div>



        </ProcurementHeadLayout>


    );

};

export default AwardedRFQList;