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

import ProcurementHeadLayout from "../../layouts/ProcurementHeadLayout";
import PageHeader from "../../components/procurement/ProcurementPageHeader";

import { getHeadDashboard } from "../../services/dashboardService";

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

            const response = await getHeadDashboard();

            setDashboard(response.data.data);

        } catch (err) {
            console.error(
                "Failed to load procurement head dashboard:",
                err
            );

            setError(
                err?.response?.data?.message ||
                "Failed to load procurement head dashboard."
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
            <ProcurementHeadLayout>
                <PageHeader
                    title="Procurement Head Dashboard"
                    subtitle="Loading dashboard..."
                />

                <div style={{ padding: "20px" }}>
                    Loading...
                </div>
            </ProcurementHeadLayout>
        );
    }

    if (error && !dashboard) {

        return (
            <ProcurementHeadLayout>
                <PageHeader
                    title="Procurement Head Dashboard"
                    subtitle="Procurement overview"
                />

                <div style={{ padding: "20px" }}>
                    <p>{error}</p>

                    <button
                        onClick={loadDashboard}
                    >
                        Try Again
                    </button>
                </div>
            </ProcurementHeadLayout>
        );
    }

    if (!dashboard) {
        return null;
    }

    const {
        summary,
        ppmp,
        purchase_requests,
        rfqs,
        quotations,
        purchase_orders,
        recent_activity,
        charts,
    } = dashboard;

    const ppmpStatusChartData = {

        labels: (
            charts.ppmp_status || []
        ).map(
            (item) => item.status
        ),

        datasets: [
            {
                label: "PPMPs",

                data: (
                    charts.ppmp_status || []
                ).map(
                    (item) => item.count
                ),
            },
        ],
    };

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

    const rfqStatusChartData = {

        labels: (
            charts.rfq_status || []
        ).map(
            (item) => item.status
        ),

        datasets: [
            {
                label: "RFQs",

                data: (
                    charts.rfq_status || []
                ).map(
                    (item) => item.count
                ),
            },
        ],
    };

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

    const purchaseOrderStatusChartData = {

        labels: (
            charts.purchase_order_status || []
        ).map(
            (item) => item.status
        ),

        datasets: [
            {
                label: "Purchase Orders",

                data: (
                    charts.purchase_order_status || []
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
        <ProcurementHeadLayout>

            <PageHeader
                title="Procurement Head Dashboard"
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
                        PPMPs for Approval
                    </h3>

                    <strong>
                        {summary.ppmp_for_approval}
                    </strong>
                </div>

                <div>
                    <h3>
                        Purchase Requests for Approval
                    </h3>

                    <strong>
                        {
                            summary
                                .purchase_requests_for_approval
                        }
                    </strong>
                </div>

                <div>
                    <h3>
                        Active RFQs
                    </h3>

                    <strong>
                        {summary.active_rfqs}
                    </strong>
                </div>

                <div>
                    <h3>
                        Pending Quotations
                    </h3>

                    <strong>
                        {summary.pending_quotations}
                    </strong>
                </div>

                <div>
                    <h3>
                        Purchase Orders
                    </h3>

                    <strong>
                        {summary.purchase_orders}
                    </strong>
                </div>

            </div>

            {/* =====================================================
                PPMP
            ===================================================== */}

            <div
                style={{
                    height: "350px",
                    marginBottom: "40px",
                }}
            >

                <h2>
                    PPMP Status
                </h2>

                <Bar
                    data={
                        ppmpStatusChartData
                    }
                    options={
                        commonOptions
                    }
                />

            </div>

            {/* =====================================================
                PURCHASE REQUESTS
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
                RFQs
            ===================================================== */}

            <div
                style={{
                    height: "350px",
                    marginBottom: "40px",
                }}
            >

                <h2>
                    RFQ Status
                </h2>

                <Bar
                    data={
                        rfqStatusChartData
                    }
                    options={
                        commonOptions
                    }
                />

            </div>

            {/* =====================================================
                QUOTATIONS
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
                PURCHASE ORDERS
            ===================================================== */}

            <div
                style={{
                    height: "350px",
                    marginBottom: "40px",
                }}
            >

                <h2>
                    Purchase Order Status
                </h2>

                <Bar
                    data={
                        purchaseOrderStatusChartData
                    }
                    options={
                        commonOptions
                    }
                />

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
                    PPMP
                </h3>

                <ul>
                    {Object.entries(
                        ppmp || {}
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
                    RFQs
                </h3>

                <ul>
                    {Object.entries(
                        rfqs || {}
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

                <h3>
                    Purchase Orders
                </h3>

                <ul>
                    {Object.entries(
                        purchase_orders || {}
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
                    Recent Activity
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
                        No recent activity.
                    </p>

                )}

            </div>

        </ProcurementHeadLayout>
    );
};

export default Dashboard;