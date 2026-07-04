import TenantAdminLayout from "../../layouts/TenantAdminLayout";
import PageHeader from "../../components/tenantadmin/TenantAdminPageHeader";

const AuditLogs = () => {
    return (
        <TenantAdminLayout>
            <PageHeader
                title="Audit Logs"
                subtitle="Track tenant admin activity and events"
            />

            <div className="card shadow-sm">
                <div className="card-body">
                    <p className="mb-0">Audit trails will load here once enabled.</p>
                </div>
            </div>
        </TenantAdminLayout>
    );
};

export default AuditLogs;