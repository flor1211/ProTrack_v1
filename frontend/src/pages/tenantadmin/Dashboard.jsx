import TenantAdminLayout from "../../layouts/TenantAdminLayout";
import PageHeader from "../../components/tenantadmin/TenantAdminPageHeader";

const Dashboard = () => {
    return (
        <TenantAdminLayout>
            <PageHeader
                title="Dashboard"
                subtitle="Welcome to your dashboard"
            />
            <h3 className="mb-4">
                Settings
            </h3>

        </TenantAdminLayout>
    )
}

export default Dashboard;