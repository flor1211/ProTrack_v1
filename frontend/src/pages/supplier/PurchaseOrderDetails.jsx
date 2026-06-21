import SupplierLayout from "../../layouts/SupplierLayout";
import PageHeader from "../../components/supplier/SupplierPageHeader";

const PurchaseOrderDetails = () => {
    return (
        <SupplierLayout>
            <PageHeader
                title="PurchaseOrderDetails"
                subtitle="Welcome bitch"
            />
            <h3 className="mb-4">
                PO Details
            </h3>

        </SupplierLayout>
    )
}

export default PurchaseOrderDetails;