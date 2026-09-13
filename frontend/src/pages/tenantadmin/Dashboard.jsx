import { useEffect, useState } from "react";

import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    ArcElement,
    Tooltip,
    Legend,
} from "chart.js";

import {
    Bar,
    Doughnut,
} from "react-chartjs-2";

import TenantAdminLayout from "../../layouts/TenantAdminLayout";
import PageHeader from "../../components/procurement/ProcurementPageHeader";

import {
    getFiscalYears,
    getTenantDashboard,
} from "../../services/dashboardService";

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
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

    const loadDashboard = async (year = selectedFiscalYear) => {
        try {

            setLoading(true);
            setError("");

            const response = await getTenantDashboard(year);
            const data = response.data.data;
            setDashboard(data);

            if (!year && data?.fiscal_year?.year) {
                setSelectedFiscalYear(
                    String(data.fiscal_year.year)
                );
            }

        } catch (err) {

            console.error(
                "Failed to load Tenant Admin dashboard:",
                err
            );

            setError(
                err?.response?.data?.message ||
                "Failed to load Tenant Admin dashboard."
            );

        } finally {

            setLoading(false);

        }
    };

    const loadFiscalYears = async () => {
        try {
            const response = await getFiscalYears();

            setFiscalYears(
                response.data.data || []
            );

        } catch (error) {
            console.error(
                "Failed to load fiscal years:",
                error
            );
        }
    };

    useEffect(() => {
        const initializeDashboard = async () => {
            await loadFiscalYears();
            await loadDashboard();
        };

        initializeDashboard();
    }, []);

    const handleFiscalYearChange = (event) => {
        const year = event.target.value;
        setSelectedFiscalYear(year);
        loadDashboard(year);
    };

    const formatRole = (role) => {
        if (!role) {
            return "Unknown";
        }
        return role
            .replaceAll("_", " ")
            .toLowerCase()
            .replace(/\b\w/g, char =>
                char.toUpperCase()
            );
    };

    const formatNumber = (value) => {

        return Number(value || 0)
            .toLocaleString("en-US");
    };

    const formatCurrency = (value) => {

        return Number(value || 0)
            .toLocaleString("en-PH", {
                style: "currency",
                currency: "PHP",
            });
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
            <TenantAdminLayout>

                <PageHeader
                    title="Tenant Admin Dashboard"
                    subtitle="Loading dashboard..."
                />

                <div style={{ padding: "20px" }}>
                    Loading...
                </div>

            </TenantAdminLayout>
        );
    }

    if (error && !dashboard) {

        return (
            <TenantAdminLayout>

                <PageHeader
                    title="Tenant Admin Dashboard"
                    subtitle="Tenant overview"
                />

                <div style={{ padding: "20px" }}>

                    <p>{error}</p>

                    <button
                        onClick={() =>
                            loadDashboard()
                        }
                    >
                        Try Again
                    </button>

                </div>

            </TenantAdminLayout>
        );
    }

    if (!dashboard) {
        return null;
    }

    const {
        summary,
        fiscal_year,
        users,
        departments,
        budgets,
        recent_activity,
        charts,
    } = dashboard;

    const userRoleChartData = {

        labels: (
            charts?.user_role_distribution || []
        ).map(
            item => formatRole(item.role)
        ),

        datasets: [
            {
                label: "Users",

                data: (
                    charts?.user_role_distribution || []
                ).map(
                    item => item.count
                ),
            },
        ],
    };

    const departmentBudgetChartData = {

        labels: (
            charts?.department_budget || []
        ).map(
            item => item.department
        ),

        datasets: [
            {
                label: "Allocated",

                data: (
                    charts?.department_budget || []
                ).map(
                    item => item.allocated
                ),
            },
            {
                label: "Committed",

                data: (
                    charts?.department_budget || []
                ).map(
                    item => item.committed
                ),
            },
            {
                label: "Utilized",

                data: (
                    charts?.department_budget || []
                ).map(
                    item => item.utilized
                ),
            },
        ],
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,

        plugins: {
            legend: {
                display: true,
            },
        },
    };

    return (
        <TenantAdminLayout>

            <PageHeader
                title="Tenant Admin Dashboard"
                subtitle="Manage and monitor your organization"
            />

            <div style={{ marginBottom: "30px" }}>

                <label>
                    <strong>
                        Fiscal Year:
                    </strong>
                </label>

                <select
                    value={selectedFiscalYear}
                    onChange={handleFiscalYearChange}
                >
                    {fiscalYears.map((fy) => (
                        <option
                            key={fy.id}
                            value={fy.year}
                        >
                            FY {fy.year}
                        </option>
                    ))}
                </select>

            </div>


            <div style={{ marginBottom: "30px" }}>

                <h2>
                    Fiscal Year
                </h2>

                <p>
                    FY {fiscal_year.year}
                </p>

                <p>
                    Status:{" "}
                    {fiscal_year.is_closed
                        ? "Closed"
                        : "Open"}
                </p>

            </div>


            <h2>
                Summary
            </h2>

            <div
                style={{
                    display: "grid",
                    gridTemplateColumns:
                        "repeat(4, 1fr)",
                    gap: "15px",
                    marginBottom: "40px",
                }}
            >

                <div>
                    <h3>
                        Total Users
                    </h3>

                    <strong>
                        {formatNumber(
                            summary.total_users
                        )}
                    </strong>
                </div>

                <div>
                    <h3>
                        Active Users
                    </h3>

                    <strong>
                        {formatNumber(
                            summary.active_users
                        )}
                    </strong>
                </div>

                <div>
                    <h3>
                        Departments
                    </h3>

                    <strong>
                        {formatNumber(
                            summary.total_departments
                        )}
                    </strong>
                </div>

                <div>
                    <h3>
                        Fiscal Years
                    </h3>

                    <strong>
                        {formatNumber(
                            summary.total_fiscal_years
                        )}
                    </strong>
                </div>

            </div>

            <h2>
                Budget Summary
            </h2>

            <div
                style={{
                    display: "grid",
                    gridTemplateColumns:
                        "repeat(4, 1fr)",
                    gap: "15px",
                    marginBottom: "40px",
                }}
            >

                <div>
                    <h3>
                        Allocated
                    </h3>

                    <strong>
                        {formatCurrency(
                            budgets.allocated
                        )}
                    </strong>
                </div>

                <div>
                    <h3>
                        Committed
                    </h3>

                    <strong>
                        {formatCurrency(
                            budgets.committed
                        )}
                    </strong>
                </div>

                <div>
                    <h3>
                        Utilized
                    </h3>

                    <strong>
                        {formatCurrency(
                            budgets.utilized
                        )}
                    </strong>
                </div>

                <div>
                    <h3>
                        Remaining
                    </h3>

                    <strong>
                        {formatCurrency(
                            budgets.remaining
                        )}
                    </strong>
                </div>

            </div>

            <div
                style={{
                    height: "350px",
                    marginBottom: "40px",
                }}
            >

                <h2>
                    User Distribution
                </h2>

                <Bar
                    data={userRoleChartData}
                    options={chartOptions}
                />

            </div>

            {/* =====================================================
                DEPARTMENT BUDGET
            ===================================================== */}

            <div
                style={{
                    height: "400px",
                    marginBottom: "40px",
                }}
            >

                <h2>
                    Department Budget
                </h2>

                <Bar
                    data={departmentBudgetChartData}
                    options={chartOptions}
                />

            </div>

            <div style={{ marginBottom: "40px" }}>

                <h2>
                    Department Overview
                </h2>

                <table
                    border="1"
                    cellPadding="10"
                    width="100%"
                >

                    <thead>

                        <tr>

                            <th>
                                Department
                            </th>

                            <th>
                                Users
                            </th>

                            <th>
                                Active Users
                            </th>

                            <th>
                                Allocated
                            </th>

                            <th>
                                Committed
                            </th>

                            <th>
                                Utilized
                            </th>

                            <th>
                                Remaining
                            </th>

                            <th>
                                Status
                            </th>

                        </tr>

                    </thead>

                    <tbody>

                        {(
                            departments?.data || []
                        ).map(
                            department => (

                                <tr
                                    key={
                                        department.id
                                    }
                                >

                                    <td>
                                        {
                                            department.name
                                        }
                                    </td>

                                    <td>
                                        {
                                            formatNumber(
                                                department.users
                                            )
                                        }
                                    </td>

                                    <td>
                                        {
                                            formatNumber(
                                                department.active_users
                                            )
                                        }
                                    </td>

                                    <td>
                                        {
                                            formatCurrency(
                                                department
                                                    .budget
                                                    .allocated
                                            )
                                        }
                                    </td>

                                    <td>
                                        {
                                            formatCurrency(
                                                department
                                                    .budget
                                                    .committed
                                            )
                                        }
                                    </td>

                                    <td>
                                        {
                                            formatCurrency(
                                                department
                                                    .budget
                                                    .utilized
                                            )
                                        }
                                    </td>

                                    <td>
                                        {
                                            formatCurrency(
                                                department
                                                    .budget
                                                    .remaining
                                            )
                                        }
                                    </td>

                                    <td>
                                        {
                                            department.is_active
                                                ? "Active"
                                                : "Inactive"
                                        }
                                    </td>

                                </tr>

                            )
                        )}

                    </tbody>

                </table>

            </div>

            <div style={{ marginBottom: "40px" }}>

                <h2>
                    User Role Distribution
                </h2>

                <table
                    border="1"
                    cellPadding="10"
                >

                    <thead>

                        <tr>

                            <th>
                                Role
                            </th>

                            <th>
                                Users
                            </th>

                        </tr>

                    </thead>

                    <tbody>

                        {(
                            users?.role_distribution || []
                        ).map(
                            item => (

                                <tr
                                    key={item.role}
                                >

                                    <td>
                                        {
                                            formatRole(
                                                item.role
                                            )
                                        }
                                    </td>

                                    <td>
                                        {
                                            item.count
                                        }
                                    </td>

                                </tr>

                            )
                        )}

                    </tbody>

                </table>

            </div>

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
                                activity => (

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
                                                activity.description ||
                                                "-"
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

        </TenantAdminLayout>
    );
};

export default Dashboard;