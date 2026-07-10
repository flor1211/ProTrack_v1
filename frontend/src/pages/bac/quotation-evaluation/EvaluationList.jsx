import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import BACPageHeader from "../../../components/bac/BACPageHeader"
import BACLayout from "../../../layouts/BACLayout";

import { getEvaluationRFQs } from "../../../services/quotationEvaluationService";

const EvaluationList = () => {

    const [rfqs, setRFQs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchRFQs();
    }, []);

    const fetchRFQs = async () => {
        try {
            setLoading(true);
            const response = await getEvaluationRFQs();
            setRFQs(response.data.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadge = (status) => {

        switch (status) {

            case "CLOSED":
                return "warning";

            case "RECOMMENDED":
                return "success";

            case "AWARDED":
                return "primary";

            default:
                return "secondary";
        }

    };

    return (
        <BACLayout>

            <BACPageHeader
                title="Quotation Evaluation"
                subtitle="Evaluate supplier quotations for closed Requests for Quotation."
            />

            <div className="card shadow-sm border-0">

                <div className="card-body">

                    {loading ? (

                        <div className="text-center py-5">

                            <div className="spinner-border text-primary"></div>

                        </div>

                    ) : rfqs.length === 0 ? (

                        <div className="text-center py-5">

                            <h5>No RFQs ready for evaluation.</h5>

                        </div>

                    ) : (

                        <div className="table-responsive">

                            <table className="table table-hover align-middle">

                                <thead className="table-light">

                                    <tr>

                                        <th>RFQ Number</th>

                                        <th>PR Number</th>

                                        <th>Department</th>

                                        <th>Closing Date</th>

                                        <th className="text-center">
                                            Quotations
                                        </th>

                                        <th>Status</th>

                                        <th width="120">
                                            Action
                                        </th>

                                    </tr>

                                </thead>

                                <tbody>

                                    {rfqs.map((rfq) => (

                                        <tr key={rfq.id}>

                                            <td>
                                                <strong>
                                                    {rfq.rfq_number}
                                                </strong>
                                            </td>

                                            <td>
                                                {rfq.pr_number}
                                            </td>

                                            <td>
                                                {rfq.department_name}
                                            </td>

                                            <td>
                                                {new Date(
                                                    rfq.closing_date
                                                ).toLocaleDateString()}
                                            </td>

                                            <td className="text-center">

                                                <span className="badge bg-primary">

                                                    {rfq.quotation_count}

                                                </span>

                                            </td>

                                            <td>

                                                <span
                                                    className={`badge bg-${getStatusBadge(
                                                        rfq.status
                                                    )}`}
                                                >

                                                    {rfq.status.replaceAll("_", " ")}

                                                </span>

                                            </td>

                                            <td>

                                                <Link
                                                    to={`/bac/evaluation/${rfq.id}`}
                                                    className="btn btn-outline-primary btn-sm"
                                                >
                                                    <i className="bi bi-search me-1"></i>

                                                    Evaluate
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

        </BACLayout>
    );

};

export default EvaluationList;