import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import ProcurementHeadLayout from "../../../layouts/ProcurementHeadLayout";
import ProcurementPageHeader from "../../../components/procurement/ProcurementPageHeader";

import {
    getFiscalYears
} from "../../../services/planningService";

const FiscalYearList = () => {

    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);

    const [fiscalYears, setFiscalYears] = useState([]);

    useEffect(() => {
        loadFiscalYears();
    }, []);

    const loadFiscalYears = async () => {

        try {

            const response = await getFiscalYears();

            setFiscalYears(response.data.data);

        } catch (err) {

            console.error(err);

        } finally {

            setLoading(false);

        }

    };

    const activeFY =
        fiscalYears.find(
            fy => fy.is_active
        );

    const closedFY =
        fiscalYears.filter(
            fy => fy.is_closed
        ).length;

    return (

        <ProcurementHeadLayout>

            <ProcurementPageHeader
                title="Fiscal Years"
                subtitle="Monitor procurement planning periods."
            />

            <div className="row mb-4">

                <div className="col-md-4">

                    <div className="card border-0 shadow-sm">

                        <div className="card-body text-center">

                            <h2>

                                {fiscalYears.length}

                            </h2>

                            <small className="text-muted">

                                Total Fiscal Years

                            </small>

                        </div>

                    </div>

                </div>

                <div className="col-md-4">

                    <div className="card border-0 shadow-sm">

                        <div className="card-body text-center">

                            <h2 className="text-success">

                                {activeFY?.year ?? "-"}

                            </h2>

                            <small className="text-muted">

                                Active Fiscal Year

                            </small>

                        </div>

                    </div>

                </div>

                <div className="col-md-4">

                    <div className="card border-0 shadow-sm">

                        <div className="card-body text-center">

                            <h2>

                                {closedFY}

                            </h2>

                            <small className="text-muted">

                                Closed Fiscal Years

                            </small>

                        </div>

                    </div>

                </div>

            </div>

            <div className="card border-0 shadow-sm">

                <div className="card-header bg-white">

                    <h5 className="mb-0">

                        Fiscal Years

                    </h5>

                </div>

                <div className="card-body">

                    <div className="table-responsive">

                        <table className="table align-middle">

                            <thead>

                                <tr>

                                    <th>Fiscal Year</th>

                                    <th>Start Date</th>

                                    <th>End Date</th>

                                    <th>Status</th>

                                    <th width="120">
                                        Action
                                    </th>

                                </tr>

                            </thead>

                            <tbody>

                                {

                                    loading ?

                                        (

                                            <tr>

                                                <td
                                                    colSpan="5"
                                                    className="text-center py-5"
                                                >

                                                    Loading...

                                                </td>

                                            </tr>

                                        )

                                        :

                                        fiscalYears.map((fy) => (

                                            <tr
                                                key={fy.id}
                                            >

                                                <td>

                                                    FY {fy.year}

                                                </td>

                                                <td>

                                                    {
                                                        new Date(
                                                            fy.start_date
                                                        ).toLocaleDateString()
                                                    }

                                                </td>

                                                <td>

                                                    {
                                                        new Date(
                                                            fy.end_date
                                                        ).toLocaleDateString()
                                                    }

                                                </td>

                                                <td>

                                                    {

                                                        fy.is_closed ?

                                                            <span className="badge bg-secondary">

                                                                Closed

                                                            </span>

                                                            :

                                                            fy.is_active ?

                                                                <span className="badge bg-success">

                                                                    Active

                                                                </span>

                                                                :

                                                                <span className="badge bg-warning text-dark">

                                                                    Inactive

                                                                </span>

                                                    }

                                                </td>

                                                <td>

                                                    <button
                                                        className="btn btn-sm btn-outline-danger"
                                                        onClick={() =>
                                                            navigate(
                                                                `/procurement/planning/fiscal-years/${fy.id}`
                                                            )
                                                        }
                                                    >

                                                        View

                                                    </button>

                                                </td>

                                            </tr>

                                        ))

                                }

                            </tbody>

                        </table>

                    </div>

                </div>

            </div>

        </ProcurementHeadLayout>

    );

};

export default FiscalYearList;