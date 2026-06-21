import SupplierLayout from "../../layouts/SupplierLayout";
import PageHeader from "../../components/supplier/SupplierPageHeader";

const PurchaseOrders = () => {
    return (
        <SupplierLayout>
            <PageHeader
                title="PurchaseOrders"
                subtitle="Welcome bitch"
            />
            <h3 className="mb-4">
                Purchase Orders
            </h3>

        </SupplierLayout>
    )
}

export default PurchaseOrders;