import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import DepartmentLayout from "../../../layouts/DepartmentLayout";
import PageHeader from "../../../components/department/PageHeader";

import { getDeliveryConfirmations } from "../../../services/deliveryService";

const DeliveryConfirmationList = () => {

    const [deliveries, setDeliveries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    const fetchDeliveries = async () => {

        try {
            setLoading(true);
            const response = await getDeliveryConfirmations();
            setDeliveries(response.data.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }

    };

    useEffect(() => {
        fetchDeliveries();
    }, []);

    const filteredDeliveries = useMemo(() => {
        const keyword = search.toLowerCase();
        return deliveries.filter((po) => {
            return (
                po.po_number?.toLowerCase().includes(keyword) ||
                po.supplier?.toLowerCase().includes(keyword) ||
                po.department?.toLowerCase().includes(keyword)
            );
        });
    }, [deliveries, search]);


    if (loading) {
        return (
            <DepartmentLayout>
                <PageHeader
                    title="Delivery Confirmation"
                    subtitle="Review received deliveries and confirm completion."
                />

                <div className="text-center py-5">
                    <div
                        className="spinner-border text-danger"
                        role="status"
                    >
                    </div>
                </div>
            </DepartmentLayout>
        );
    }


    return (
        <DepartmentLayout>
            <PageHeader
                title="Delivery Confirmation"
                subtitle="Review received deliveries and confirm completion."
            />

            <div className="card mb-3">
                <div className="card-body">
                    <input
                        type="text"
                        className="form-control"
                        placeholder="Search PO Number, Supplier, or Department..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            <div className="card">
                <div className="card-header fw-bold">
                    Deliveries Confirmation
                </div>
                <div className="table-responsive">
                    <table className="table table-hover mb-0">
                        <thead className="table-danger">
                            <tr>
                                <th>PO Number</th>
                                <th>Supplier</th>
                                <th>Department</th>
                                <th>Status</th>
                                <th>Delivered At</th>
                                <th width="120">
                                    Action
                                </th>
                            </tr>
                        </thead>
                        <tbody>

                            {filteredDeliveries.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan="6"
                                        className="text-center py-4"
                                    >
                                        No deliveries awaiting confirmation found.
                                    </td>
                                </tr>

                            ) : (
                                filteredDeliveries.map((po) => (
                                    <tr key={po.id}>
                                        <td>{po.po_number}</td>
                                        <td>{po.supplier}</td>
                                        <td>{po.department}</td>
                                        <td>
                                            <span
                                                className={`badge ${po.status === "RECEIVED"
                                                    ? "bg-success"
                                                    : "bg-warning text-dark"
                                                    }`}
                                            >
                                                {po.status.replaceAll("_", " ")}
                                            </span>
                                        </td>

                                        <td>
                                            {po.delivered_at
                                                ? new Date(po.delivered_at).toLocaleString()
                                                : "-"}
                                        </td>

                                        <td>
                                            <Link
                                                to={`/department/deliveries/${po.id}`}
                                                className="btn btn-sm btn-danger"
                                            >
                                                View
                                            </Link>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>

                    </table>
                </div>
            </div>


        </DepartmentLayout>
    );

};

export default DeliveryConfirmationList;