import TenantAdminLayout from "../../layouts/TenantAdminLayout";
import PageHeader from "../../components/tenantadmin/TenantAdminPageHeader";

const Users = () => {
    return (
        <TenantAdminLayout>
            <PageHeader
                title="User Management"
                subtitle="Manage tenant users and permissions"
            />

            <div className="card shadow-sm">
                <div className="card-body">
                    <p className="mb-0">Select a user to view or edit details.</p>
                </div>
            </div>
        </TenantAdminLayout>
    );
};

export default Users;
