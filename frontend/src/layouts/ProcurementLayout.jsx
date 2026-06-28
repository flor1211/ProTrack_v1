import ProcurementSidebar from "../components/procurement/ProcurementSidebar";
import ProcurementHeader from "../components/procurement/ProcurementHeader";

const ProcurementLayout = ({ children }) => {

    return (

        <div className="d-flex">

            <ProcurementSidebar />

            <div className="flex-grow-1">

                <ProcurementHeader />

                <div className="p-4">

                    {children}

                </div>

            </div>

        </div>

    );
};

export default ProcurementLayout;