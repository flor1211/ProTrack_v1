import SupplierLayout from "../../layouts/SupplierLayout";
import PageHeader from "../../components/supplier/SupplierPageHeader";

const Settings = () => {
    return (
        <SupplierLayout>
            <PageHeader
                title="Settings"
                subtitle="Welcome bitch"
            />
            <h3 className="mb-4">
                Settings
            </h3>

        </SupplierLayout>
    )
}

export default Settings;
