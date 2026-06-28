import SupplierSidebar from "../components/supplier/SupplierSidebar";
import SupplierTopBar from "../components/supplier/SupplierTopbar";

const SupplierLayout = ({ children }) => {
    return (
        <div className = "d-flex vh-100">

            <SupplierSidebar />

            <div className="flex-grow-1" style={{ minWidth: 0, overflowX: "hidden" }}>

                <SupplierTopBar />

                <div className="container-fluid p-4">
                    {children}
                </div>

            </div>

        </div>
    );
};

export default SupplierLayout;