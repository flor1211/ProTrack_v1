import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import ProcurementLayout from '../../../layouts/ProcurementLayout'
import ProcurementPageHeader from '../../../components/procurement/ProcurementPageHeader'
import { getSuppliers, inviteSupplier } from '../../../services/procurementSupplierService'

import InviteSupplierModal from '../../../components/procurement/modals/InviteSupplierModal'

const Suppliers = () => {

    const [suppliers, setSuppliers] = useState([])

    useEffect(() => {

        loadSuppliers()

    }, [])

    const loadSuppliers = async () => {

        try {
            const response = await getSuppliers();
            setSuppliers(response.data)
        } catch (error) {
            console.error(error);
        }

    }

    const handleInviteSupplier = async (formData) => {

        try {

            const response = await inviteSupplier(formData);

            alert("Invitation sent successfully");

            await loadSuppliers();

        } catch (error) {

            console.error(error);
            alert(error.response?.data?.message || "Failed to invite supplier")

        }

    };

    return (

        <ProcurementLayout>

            <ProcurementPageHeader
                title="Suppliers"
                subtitle="Manage supplier accreditation"
            />

            <div className="d-flex justify-content-end mb-3">

                <button
                    className="btn btn-primary"
                    data-bs-toggle="modal"
                    data-bs-target="#inviteSupplierModal"
                >
                    Invite Supplier
                </button>

            </div>

            <div className="card shadow-sm">

                <div className="card-body">

                    <table
                        className="table table-hover"
                    >

                        <thead>

                            <tr>

                                <th>
                                    Company
                                </th>

                                <th>
                                    Contact Person
                                </th>

                                <th>
                                    Email
                                </th>

                                <th>
                                    Compliance
                                </th>




                                <th>
                                    Profile
                                </th>

                                <th>
                                    Documents
                                </th>

                                <th>
                                    Status
                                </th>

                                <th>
                                    Action
                                </th>

                            </tr>

                        </thead>

                        <tbody>

                            {
                                suppliers.map(
                                    supplier => (

                                        <tr
                                            key={
                                                supplier.id
                                            }
                                        >

                                            <td>
                                                {
                                                    supplier.company_name
                                                }
                                            </td>

                                            <td>
                                                {
                                                    supplier.contact_person
                                                }
                                            </td>


                                            <td>
                                                {
                                                    supplier.email
                                                }
                                            </td>

                                            <td>

                                                <span
                                                    className={`badge ${supplier.verification_status === "VERIFIED"
                                                        ? "bg-success"
                                                        : supplier.verification_status === "PENDING"
                                                            ? "bg-warning text-dark"
                                                            : "bg-warning text-dark"
                                                        }`}
                                                >

                                                    {
                                                        supplier.verification_status
                                                    }

                                                </span>

                                            </td>




                                            <td>
                                                {
                                                    supplier.profile_completion_percentage
                                                }%
                                            </td>

                                            <td>
                                                {
                                                    supplier.document_completion_percentage
                                                }%
                                            </td>

                                            <td>

                                                <span
                                                    className={`badge ${supplier.is_active === true
                                                        ? "bg-success"
                                                        : supplier.is_active === false
                                                            ? "bg-danger"
                                                            : "bg-warning text-dark"
                                                        }`}
                                                >
                                                    {supplier.is_active === true
                                                        ? "ACTIVE"
                                                        : supplier.is_active === false
                                                            ? "INACTIVE"
                                                            : "UNKNOWN"}
                                                </span>

                                            </td>

                                            <td>

                                                <Link
                                                    to={`/procurement/suppliers/${supplier.id}`}
                                                    className="btn btn-sm btn-outline-primary"
                                                >
                                                    View
                                                </Link>

                                            </td>

                                        </tr>

                                    )
                                )
                            }

                        </tbody>

                    </table>

                </div>

            </div>

            <InviteSupplierModal
                onSubmit={
                    handleInviteSupplier
                }
            />

        </ProcurementLayout>

    );

};

export default Suppliers;