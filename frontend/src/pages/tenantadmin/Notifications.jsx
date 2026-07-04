import TenantAdminLayout from "../../layouts/TenantAdminLayout";
import PageHeader from "../../components/tenantadmin/TenantAdminPageHeader";

const Notifications = () => {
    return (
        <TenantAdminLayout>
            <PageHeader
                title="Notifications"
                subtitle="View tenant notification settings and alerts"
            />

            <div className="card shadow-sm">
                <div className="card-body">
                    <p className="mb-0">Notification settings will appear here.</p>
                </div>
            </div>
        </TenantAdminLayout>
    );
};

export default Notifications;