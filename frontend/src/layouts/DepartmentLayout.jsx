import Sidebar from "../components/department/Sidebar";
import Header from "../components/department/Header";

export default function DepartmentLayout({ children }) {
    return (
        <div className="d-flex vh-100 bg-light">

            <Sidebar />

            <div className="flex-grow-1 d-flex flex-column">

                <Header />

                <main
                    className="flex-grow-1 p-4"
                    style={{
                        overflowY: "auto",
                        background: "#F8F9FA"
                    }}
                >
                    {children}
                </main>

            </div>

        </div>
    );
}