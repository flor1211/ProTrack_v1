import SupplierLayout from "../../layouts/SupplierLayout";
import PageHeader from "../../components/supplier/SupplierPageHeader";

const Profile = () => {
    return (
        <SupplierLayout>
            <PageHeader
                title="Profile"
                subtitle="Welcome bitch"
            />
            <h3 className="mb-4">
                Profile
            </h3>

        </SupplierLayout>
    )
}

export default Profile;