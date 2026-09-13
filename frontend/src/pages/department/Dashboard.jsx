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
import { Bar, Doughnut, Line } from "react-chartjs-2";

import DepartmentLayout from "../../layouts/DepartmentLayout";
import PageHeader from "../../components/department/PageHeader";

import {
    getDepartmentDashboard,
    getFiscalYears,
} from "../../services/dashboardService";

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
    const [fiscalYears, setFiscalYears] = useState([]);
    const [selectedFiscalYear, setSelectedFiscalYear] = useState("");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadFiscalYears = async () => {
        try {
            const response = await getFiscalYears();

            const years = response.data?.data || response.data || [];

            setFiscalYears(years);

            // Select active fiscal year by default
            const activeYear = years.find(
                (year) => year.is_active
            );

            if (activeYear) {
                setSelectedFiscalYear(activeYear.year);
            }
        } catch (err) {
            console.error("Failed to load fiscal years:", err);

            setError(
                err?.response?.data?.message ||
                "Failed to load fiscal years."
            );
        }
    };

    const loadDashboard = async (fiscalYear = "") => {
        try {
            setLoading(true);
            setError("");

            const response = await getDepartmentDashboard(
                fiscalYear
            );

            setDashboard(response.data.data);
        } catch (err) {
            console.error(
                "Failed to load department dashboard:",
                err
            );

            setError(
                err?.response?.data?.message ||
                "Failed to load department dashboard."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadFiscalYears();
    }, []);

    useEffect(() => {
        if (selectedFiscalYear) {
            loadDashboard(selectedFiscalYear);
        }
    }, [selectedFiscalYear]);

    const formatCurrency = (value) => {
        return new Intl.NumberFormat("en-PH", {
            style: "currency",
            currency: "PHP",
            minimumFractionDigits: 2,
        }).format(Number(value || 0));
    };

    const formatStatus = (status) => {
        if (!status) return "Unknown";

        return status
            .replaceAll("_", " ")
            .toLowerCase()
            .replace(/\b\w/g, (char) => char.toUpperCase());
    };

    const formatDate = (date) => {
        if (!date) return "-";

        return new Date(date).toLocaleDateString("en-PH", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    };

    if (loading && !dashboard) {
        return (
            <DepartmentLayout>
                <PageHeader
                    title="Department Dashboard"
                    subtitle="Loading dashboard..."
                />

                <div style={{ padding: "20px" }}>
                    Loading...
                </div>
            </DepartmentLayout>
        );
    }


    if (error && !dashboard) {
        return (
            <DepartmentLayout>
                <PageHeader
                    title="Department Dashboard"
                    subtitle="Department overview"
                />

                <div style={{ padding: "20px" }}>
                    <p>{error}</p>

                    <button
                        onClick={() =>
                            loadDashboard(selectedFiscalYear)
                        }
                    >
                        Try Again
                    </button>
                </div>
            </DepartmentLayout>
        );
    }

    if (!dashboard) {
        return null;
    }

    const {
        department,
        fiscal_year,
        budget,
        ppmp,
        purchase_requests,
        recent,
    } = dashboard;

    const budgetChartData = {
        labels: [
            "Allocated",
            "Committed",
            "Utilized",
            "Remaining",
        ],
        datasets: [
            {
                label: "Budget",
                data: [
                    Number(budget.allocated || 0),
                    Number(budget.committed || 0),
                    Number(budget.utilized || 0),
                    Number(budget.remaining || 0),
                ],
            },
        ],
    };

    const ppmpStatuses = Object.keys(
        ppmp.by_status || {}
    );

    const ppmpStatusChartData = {
        labels: ppmpStatuses.map(formatStatus),
        datasets: [
            {
                label: "PPMPs",
                data: ppmpStatuses.map(
                    (status) =>
                        ppmp.by_status[status]
                ),
            },
        ],
    };

    const ppmpBudgetChartData = {
        labels: (
            ppmp.budget_by_status || []
        ).map((item) =>
            formatStatus(item.status)
        ),

        datasets: [
            {
                label: "PPMP Budget",
                data: (
                    ppmp.budget_by_status || []
                ).map(
                    (item) =>
                        Number(
                            item.total_budget || 0
                        )
                ),
            },
        ],
    };

    const prStatuses = Object.keys(
        purchase_requests.by_status || {}
    );

    const prStatusChartData = {
        labels: prStatuses.map(formatStatus),

        datasets: [
            {
                label: "Purchase Requests",
                data: prStatuses.map(
                    (status) =>
                        purchase_requests.by_status[
                        status
                        ]
                ),
            },
        ],
    };


    const prTrend = purchase_requests.monthly_trend || [];

    const prTrendChartData = {
        labels: prTrend.map((item) => item.month),

        datasets: [
            {
                label: "Purchase Requests",
                data: prTrend.map(
                    (item) => item.count
                ),
                tension: 0.3,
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

    const currencyOptions = {
        ...commonOptions,

        scales: {
            y: {
                beginAtZero: true,

                ticks: {
                    callback: (value) =>
                        formatCurrency(value),
                },
            },
        },
    };

    return (
        <DepartmentLayout>

            <PageHeader
                title="Department Dashboard"
                subtitle={`${department.name} • Fiscal Year ${fiscal_year.year}`}
            />

            <div style={{ padding: "20px" }}>

                <div
                    style={{
                        marginBottom: "25px",
                    }}
                >
                    <label
                        htmlFor="fiscal-year"
                        style={{
                            display: "block",
                            marginBottom: "5px",
                            fontWeight: "600",
                        }}
                    >
                        Fiscal Year
                    </label>

                    <select
                        id="fiscal-year"
                        value={selectedFiscalYear}
                        onChange={(e) =>
                            setSelectedFiscalYear(
                                e.target.value
                            )
                        }
                        style={{
                            padding: "8px 12px",
                            minWidth: "180px",
                        }}
                    >
                        {fiscalYears.length === 0 && (
                            <option value="">
                                No fiscal years
                            </option>
                        )}

                        {fiscalYears.map((year) => (
                            <option
                                key={year.id}
                                value={year.year}
                            >
                                {year.year}
                                {year.is_active
                                    ? " (Active)"
                                    : ""}
                            </option>
                        ))}
                    </select>
                </div>

                <div
                    style={{
                        marginBottom: "25px",
                    }}
                >
                    <h2>{department.name}</h2>

                    <p>
                        {department.description}
                    </p>

                    <p>
                        Department Head:{" "}
                        <strong>
                            {
                                department
                                    .department_head
                                    ?.name
                            }
                        </strong>
                    </p>

                    <p>
                        Users:{" "}
                        <strong>
                            {department.total_users}
                        </strong>{" "}
                        | Active:{" "}
                        <strong>
                            {department.active_users}
                        </strong>
                    </p>
                </div>

                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns:
                            "repeat(3, 1fr)",
                        gap: "15px",
                        marginBottom: "30px",
                    }}
                >
                    <div>
                        <h3>Allocated Budget</h3>

                        <strong>
                            {formatCurrency(
                                budget.allocated
                            )}
                        </strong>
                    </div>

                    <div>
                        <h3>Remaining Budget</h3>

                        <strong>
                            {formatCurrency(
                                budget.remaining
                            )}
                        </strong>
                    </div>

                    <div>
                        <h3>Budget Utilization</h3>

                        <strong>
                            {
                                budget.utilization_percentage
                            }
                            %
                        </strong>
                    </div>

                    <div>
                        <h3>Total PPMP</h3>

                        <strong>
                            {ppmp.total}
                        </strong>
                    </div>

                    <div>
                        <h3>Pending PPMP</h3>

                        <strong>
                            {ppmp.pending_review}
                        </strong>
                    </div>

                    <div>
                        <h3>
                            Purchase Requests
                        </h3>

                        <strong>
                            {
                                purchase_requests.total
                            }
                        </strong>
                    </div>
                </div>

                <div
                    style={{
                        height: "350px",
                        marginBottom: "40px",
                    }}
                >
                    <h2>Budget Overview</h2>

                    <Bar
                        data={budgetChartData}
                        options={currencyOptions}
                    />
                </div>

                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns:
                            "1fr 1fr",
                        gap: "30px",
                        marginBottom: "40px",
                    }}
                >
                    <div style={{ height: "350px" }}>
                        <h2>PPMP Status</h2>

                        {ppmpStatuses.length > 0 ? (
                            <Doughnut
                                data={
                                    ppmpStatusChartData
                                }
                                options={
                                    commonOptions
                                }
                            />
                        ) : (
                            <p>
                                No PPMP data available.
                            </p>
                        )}
                    </div>

                    <div style={{ height: "350px" }}>
                        <h2>
                            PPMP Budget by Status
                        </h2>

                        {ppmp.budget_by_status
                            ?.length > 0 ? (
                            <Bar
                                data={
                                    ppmpBudgetChartData
                                }
                                options={
                                    currencyOptions
                                }
                            />
                        ) : (
                            <p>
                                No PPMP budget data
                                available.
                            </p>
                        )}
                    </div>
                </div>

                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns:
                            "1fr 1fr",
                        gap: "30px",
                        marginBottom: "40px",
                    }}
                >
                    <div style={{ height: "350px" }}>
                        <h2>
                            Purchase Request Status
                        </h2>

                        {prStatuses.length > 0 ? (
                            <Doughnut
                                data={
                                    prStatusChartData
                                }
                                options={
                                    commonOptions
                                }
                            />
                        ) : (
                            <p>
                                No purchase requests
                                available.
                            </p>
                        )}
                    </div>

                    <div style={{ height: "350px" }}>
                        <h2>
                            Monthly Purchase Requests
                        </h2>

                        <Line
                            data={prTrendChartData}
                            options={commonOptions}
                        />
                    </div>
                </div>


                <div
                    style={{
                        marginBottom: "40px",
                    }}
                >
                    <h2>Recent PPMPs</h2>

                    {recent.ppmps?.length > 0 ? (
                        <table
                            border="1"
                            cellPadding="10"
                            width="100%"
                        >
                            <thead>
                                <tr>
                                    <th>
                                        Fiscal Year
                                    </th>
                                    <th>
                                        Status
                                    </th>
                                    <th>
                                        Budget
                                    </th>
                                    <th>
                                        Created
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {recent.ppmps.map(
                                    (item) => (
                                        <tr
                                            key={
                                                item.id
                                            }
                                        >
                                            <td>
                                                {
                                                    item.fiscal_year
                                                }
                                            </td>

                                            <td>
                                                {formatStatus(
                                                    item.status
                                                )}
                                            </td>

                                            <td>
                                                {formatCurrency(
                                                    item.total_budget
                                                )}
                                            </td>

                                            <td>
                                                {formatDate(
                                                    item.created_at
                                                )}
                                            </td>
                                        </tr>
                                    )
                                )}
                            </tbody>
                        </table>
                    ) : (
                        <p>
                            No recent PPMPs.
                        </p>
                    )}
                </div>

                <div>
                    <h2>
                        Recent Purchase Requests
                    </h2>

                    {recent.purchase_requests
                        ?.length > 0 ? (
                        <table
                            border="1"
                            cellPadding="10"
                            width="100%"
                        >
                            <thead>
                                <tr>
                                    <th>
                                        PR Number
                                    </th>
                                    <th>
                                        Purpose
                                    </th>
                                    <th>
                                        Status
                                    </th>
                                    <th>
                                        Amount
                                    </th>
                                    <th>
                                        Created
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {recent.purchase_requests.map(
                                    (item) => (
                                        <tr
                                            key={
                                                item.id
                                            }
                                        >
                                            <td>
                                                {
                                                    item.pr_number
                                                }
                                            </td>

                                            <td>
                                                {
                                                    item.purpose
                                                }
                                            </td>

                                            <td>
                                                {formatStatus(
                                                    item.status
                                                )}
                                            </td>

                                            <td>
                                                {formatCurrency(
                                                    item.total_amount
                                                )}
                                            </td>

                                            <td>
                                                {formatDate(
                                                    item.created_at
                                                )}
                                            </td>
                                        </tr>
                                    )
                                )}
                            </tbody>
                        </table>
                    ) : (
                        <p>
                            No recent purchase
                            requests.
                        </p>
                    )}
                </div>

            </div>
        </DepartmentLayout>
    );
};

export default Dashboard;