import TenantAdminLayout from "../../layouts/TenantAdminLayout";
import PageHeader from "../../components/tenantadmin/TenantAdminPageHeader";

const Departments = () => {
    return (
        <TenantAdminLayout>
            <PageHeader
                title="Departments"
                subtitle="View and organize tenant departments"
            />

            <div className="card shadow-sm">
                <div className="card-body">
                    <p className="mb-0">Department listings will appear here.</p>
                </div>
            </div>
        </TenantAdminLayout>
    );
};

export default Departments;
