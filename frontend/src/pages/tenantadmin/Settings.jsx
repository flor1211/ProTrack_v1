import TenantAdminLayout from "../../layouts/TenantAdminLayout";
import PageHeader from "../../components/tenantadmin/TenantAdminPageHeader";

const Settings = () => {
    return (
        <TenantAdminLayout>
            <PageHeader
                title="Settings"
                subtitle="Manage tenant admin preferences and account settings."
            />
        </TenantAdminLayout>
    );
};

export default Settings;
