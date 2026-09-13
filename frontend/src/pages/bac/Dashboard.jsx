import { useEffect, useState } from "react";

import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    LineElement,
    PointElement,
    ArcElement,
    Tooltip,
    Legend,
} from "chart.js";

import {
    Bar,
    Doughnut,
    Line,
} from "react-chartjs-2";

import BACMemberLayout from "../../layouts/BACLayout";
import PageHeader from "../../components/procurement/ProcurementPageHeader";

import { getBACDashboard } from "../../services/dashboardService";

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    LineElement,
    PointElement,
    ArcElement,
    Tooltip,
    Legend
);

const Dashboard = () => {

    const [dashboard, setDashboard] = useState(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadDashboard = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getBACDashboard();

            setDashboard(response.data.data);

        } catch (err) {
            console.error(
                "Failed to load BAC member dashboard:",
                err
            );

            setError(
                err?.response?.data?.message ||
                "Failed to load BAC member dashboard."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadDashboard();
    }, []);

    const formatStatus = (status) => {

        if (!status) {
            return "Unknown";
        }

        return status
            .replaceAll("_", " ")
            .toLowerCase()
            .replace(/\b\w/g, (char) =>
                char.toUpperCase()
            );
    };

    const formatDate = (date) => {

        if (!date) {
            return "-";
        }

        return new Date(date).toLocaleDateString(
            "en-PH",
            {
                year: "numeric",
                month: "short",
                day: "numeric",
            }
        );
    };

    if (loading && !dashboard) {

        return (
            <BACMemberLayout>

                <PageHeader
                    title="BAC Member Dashboard"
                    subtitle="Loading dashboard..."
                />

                <div style={{ padding: "20px" }}>
                    Loading...
                </div>

            </BACMemberLayout>
        );
    }

    if (error && !dashboard) {

        return (
            <BACMemberLayout>

                <PageHeader
                    title="BAC Member Dashboard"
                    subtitle="BAC overview"
                />

                <div style={{ padding: "20px" }}>

                    <p>
                        {error}
                    </p>

                    <button
                        onClick={loadDashboard}
                    >
                        Try Again
                    </button>

                </div>

            </BACMemberLayout>
        );
    }

    if (!dashboard) {
        return null;
    }

    const {
        summary,
        purchase_requests,
        quotations,
        evaluation_queue,
        recent_activity,
        charts,
    } = dashboard;

    // ============================================================
    // PURCHASE REQUEST CHART
    // ============================================================

    const purchaseRequestStatusChartData = {

        labels: (
            charts.purchase_request_status || []
        ).map(
            (item) => item.status
        ),

        datasets: [
            {
                label: "Purchase Requests",

                data: (
                    charts.purchase_request_status || []
                ).map(
                    (item) => item.count
                ),
            },
        ],
    };

    // ============================================================
    // QUOTATION CHART
    // ============================================================

    const quotationStatusChartData = {

        labels: (
            charts.quotation_status || []
        ).map(
            (item) => item.status
        ),

        datasets: [
            {
                label: "Quotations",

                data: (
                    charts.quotation_status || []
                ).map(
                    (item) => item.count
                ),
            },
        ],
    };

    const commonOptions = {
        responsive: true,
        maintainAspectRatio: false,

        plugins: {

            legend: {
                display: true,
            },

        },
    };

    return (
        <BACMemberLayout>

            <PageHeader
                title="BAC Member Dashboard"
            />

            {/* =====================================================
                SUMMARY
            ===================================================== */}

            <h2>
                Summary
            </h2>

            <div
                style={{
                    display: "grid",
                    gridTemplateColumns:
                        "repeat(5, 1fr)",
                    gap: "15px",
                    marginBottom: "40px",
                }}
            >

                <div>
                    <h3>
                        Pending PR Reviews
                    </h3>

                    <strong>
                        {
                            summary
                                .pending_pr_reviews
                        }
                    </strong>
                </div>

                <div>
                    <h3>
                        Recommended PRs
                    </h3>

                    <strong>
                        {
                            summary
                                .recommended_prs
                        }
                    </strong>
                </div>

                <div>
                    <h3>
                        Returned PRs
                    </h3>

                    <strong>
                        {
                            summary
                                .returned_prs
                        }
                    </strong>
                </div>

                <div>
                    <h3>
                        Pending Evaluations
                    </h3>

                    <strong>
                        {
                            summary
                                .pending_quotation_evaluations
                        }
                    </strong>
                </div>

                <div>
                    <h3>
                        Completed Evaluations
                    </h3>

                    <strong>
                        {
                            summary
                                .completed_quotation_evaluations
                        }
                    </strong>
                </div>

            </div>

            {/* =====================================================
                PURCHASE REQUEST STATUS
            ===================================================== */}

            <div
                style={{
                    height: "350px",
                    marginBottom: "40px",
                }}
            >

                <h2>
                    Purchase Request Status
                </h2>

                <Bar
                    data={
                        purchaseRequestStatusChartData
                    }
                    options={
                        commonOptions
                    }
                />

            </div>

            {/* =====================================================
                QUOTATION STATUS
            ===================================================== */}

            <div
                style={{
                    height: "350px",
                    marginBottom: "40px",
                }}
            >

                <h2>
                    Quotation Status
                </h2>

                <Bar
                    data={
                        quotationStatusChartData
                    }
                    options={
                        commonOptions
                    }
                />

            </div>

            {/* =====================================================
                EVALUATION QUEUE
            ===================================================== */}

            <div
                style={{
                    marginBottom: "40px",
                }}
            >

                <h2>
                    Evaluation Queue
                </h2>

                {evaluation_queue?.length > 0 ? (

                    <table
                        border="1"
                        cellPadding="10"
                        width="100%"
                    >

                        <thead>

                            <tr>

                                <th>
                                    Quotation
                                </th>

                                <th>
                                    RFQ
                                </th>

                                <th>
                                    Supplier
                                </th>

                                <th>
                                    Total Amount
                                </th>

                                <th>
                                    Status
                                </th>

                                <th>
                                    Submitted
                                </th>

                            </tr>

                        </thead>

                        <tbody>

                            {evaluation_queue.map(
                                (item) => (

                                    <tr
                                        key={item.id}
                                    >

                                        <td>
                                            {
                                                item
                                                    .quotation_number
                                            }
                                        </td>

                                        <td>
                                            {
                                                item
                                                    .rfq_number
                                            }
                                        </td>

                                        <td>
                                            {
                                                item.supplier ||
                                                "Unknown"
                                            }
                                        </td>

                                        <td>
                                            {
                                                item.total_amount
                                            }
                                        </td>

                                        <td>
                                            {
                                                formatStatus(
                                                    item.status
                                                )
                                            }
                                        </td>

                                        <td>
                                            {formatDate(
                                                item.submitted_at
                                            )}
                                        </td>

                                    </tr>

                                )
                            )}

                        </tbody>

                    </table>

                ) : (

                    <p>
                        No quotations currently
                        require evaluation.
                    </p>

                )}

            </div>

            {/* =====================================================
                STATUS DETAILS
            ===================================================== */}

            <div
                style={{
                    marginBottom: "40px",
                }}
            >

                <h2>
                    Status Details
                </h2>

                <h3>
                    Purchase Requests
                </h3>

                <ul>
                    {Object.entries(
                        purchase_requests || {}
                    ).map(
                        ([status, count]) => (

                            <li key={status}>

                                {formatStatus(status)}
                                : {count}

                            </li>

                        )
                    )}
                </ul>

                <h3>
                    Quotations
                </h3>

                <ul>
                    {Object.entries(
                        quotations || {}
                    ).map(
                        ([status, count]) => (

                            <li key={status}>

                                {formatStatus(status)}
                                : {count}

                            </li>

                        )
                    )}
                </ul>

            </div>

            {/* =====================================================
                RECENT ACTIVITY
            ===================================================== */}

            <div>

                <h2>
                    Recent BAC Activity
                </h2>

                {recent_activity?.length > 0 ? (

                    <table
                        border="1"
                        cellPadding="10"
                        width="100%"
                    >

                        <thead>

                            <tr>

                                <th>
                                    Module
                                </th>

                                <th>
                                    Action
                                </th>

                                <th>
                                    Description
                                </th>

                                <th>
                                    User
                                </th>

                                <th>
                                    Date
                                </th>

                            </tr>

                        </thead>

                        <tbody>

                            {recent_activity.map(
                                (activity) => (

                                    <tr
                                        key={
                                            activity.id
                                        }
                                    >

                                        <td>
                                            {
                                                activity.module
                                            }
                                        </td>

                                        <td>
                                            {
                                                activity.action
                                            }
                                        </td>

                                        <td>
                                            {
                                                activity.description
                                            }
                                        </td>

                                        <td>
                                            {
                                                activity.user ||
                                                "Unknown"
                                            }
                                        </td>

                                        <td>
                                            {formatDate(
                                                activity.created_at
                                            )}
                                        </td>

                                    </tr>

                                )
                            )}

                        </tbody>

                    </table>

                ) : (

                    <p>
                        No recent BAC activity.
                    </p>

                )}

            </div>

        </BACMemberLayout>
    );
};

export default Dashboard;