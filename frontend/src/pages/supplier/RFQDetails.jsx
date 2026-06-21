import SupplierLayout from "../../layouts/SupplierLayout";
import PageHeader from "../../components/supplier/SupplierPageHeader";

const RFQDetails = () => {
    return (
        <SupplierLayout>
            <PageHeader
                title="RFQDetails"
                subtitle="Welcome bitch"
            />
            <h3 className="mb-4">
                RFQ Details
            </h3>

        </SupplierLayout>
    )
}

export default RFQDetails;