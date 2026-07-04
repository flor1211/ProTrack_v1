import TenantAdminLayout from "../../layouts/TenantAdminLayout";
import PageHeader from "../../components/tenantadmin/TenantAdminPageHeader";

const Profile = () => {
    return (
        <TenantAdminLayout>
            <PageHeader
                title="My Profile"
                subtitle="Manage your tenant admin profile"
            />

            <div className="card shadow-sm">
                <div className="card-body">
                    <p className="mb-0">Profile details and account settings appear here.</p>
                </div>
            </div>
        </TenantAdminLayout>
    );
};

export default Profile;