import SupplierLayout from "../../layouts/SupplierLayout";
import PageHeader from "../../components/supplier/SupplierPageHeader";

const MyQuotations = () => {
    return (
        <SupplierLayout>
            <PageHeader
                title="My Quotations"
                subtitle="Welcome bitch"
            />
            <h3 className="mb-4">
                My Quotations
            </h3>

        </SupplierLayout>
    )
}

export default MyQuotations;