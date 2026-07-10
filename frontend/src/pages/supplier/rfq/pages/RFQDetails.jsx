import SupplierLayout from "../../../../layouts/SupplierLayout";
import PageHeader from "../../../../components/supplier/SupplierPageHeader";

import { useState, useEffect } from "react";
import { useParams, useNavigate } from 'react-router-dom';

import { getRFQDetails } from "../../../../services/supplierRFQService";

const RFQDetails = () => {

    const navigate = useNavigate();

    const { rfqId } = useParams();
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('overview');
    const [rfq, setRFQ] = useState(null);

    useEffect(() => {
        loadRFQ();
    }, [])

    const loadRFQ = async () => {
        try {
            const response = await getRFQDetails(rfqId);
            console.log(response.data.data);

            setRFQ(response.data.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };


    const closingDate = rfq ? new Date(rfq.closing_date) : null;

    const daysLeft = closingDate
        ? Math.ceil((closingDate - new Date()) / (1000 * 60 * 60 * 24))
        : 0;


    return (
        <SupplierLayout>
            <div className="container-fluid p-0">

                {loading ? (
                    <div className="text-center py-5">
                        <div className="spinner-border text-danger"></div>
                    </div>
                ) : rfq === null ? (
                    <div className="alert alert-danger">
                        RFQ not found.
                    </div>

                ) : (
                    <>
                        <nav className="mb-4">

                            <ol className="breadcrumb">

                                <li className="breadcrumb-item">

                                    RFQs

                                </li>

                                <li className="breadcrumb-item active">

                                    {rfq.rfq_number}

                                </li>

                            </ol>

                        </nav>

                        <div className="card shadow-sm border-0 mb-4">

                            <div className="card-body">

                                <div className="d-flex justify-content-between">

                                    <div>

                                        <div className="mb-3">

                                            <span className="badge bg-secondary me-2">

                                                {rfq.rfq_number}

                                            </span>

                                            <span className="badge bg-success me-2">

                                                {rfq.status}

                                            </span>

                                            <span className="badge bg-danger">

                                                {daysLeft} Days Left

                                            </span>

                                        </div>

                                        <h2 className="fw-bold">

                                            {rfq.title}

                                        </h2>

                                        <p className="text-muted">

                                            {rfq.description}

                                        </p>

                                    </div>

                                    <div>
                                        <button
                                            className="btn btn-danger"
                                            disabled={!rfq.can_submit}
                                            onClick={() =>
                                                navigate(
                                                    `/supplier/rfqs/${rfq.id}/submit`
                                                )
                                            }
                                        >

                                            {rfq.has_submitted
                                                ? "Quotation Submitted"
                                                : "Submit Quotation"}

                                        </button>

                                    </div>

                                </div>

                                <hr />

                                <div className="row">

                                    <div className="col-md-3">

                                        <small className="text-muted">
                                            Status
                                        </small>

                                        <div className="fw-semibold">
                                            {rfq.status}
                                        </div>

                                    </div>

                                    <div className="col-md-3">

                                        <small className="text-muted">
                                            Supplier Status
                                        </small>

                                        <div className="fw-semibold">
                                            {rfq.supplier_status}
                                        </div>

                                    </div>

                                    <div className="col-md-3">

                                        <small className="text-muted">
                                            Closing Date
                                        </small>

                                        <div className="fw-semibold">
                                            {closingDate.toLocaleString()}
                                        </div>

                                    </div>

                                    <div className="col-md-3">

                                        <small className="text-muted">
                                            Quotation
                                        </small>

                                        <div className="fw-semibold">

                                            {rfq.has_submitted
                                                ? "Submitted"
                                                : "Not Submitted"}

                                        </div>

                                    </div>

                                </div>

                            </div>

                        </div>

                        <ul className="nav nav-tabs mb-4">

                            <li className="nav-item">

                                <button
                                    className={`nav-link ${activeTab === "overview" ? "active" : ""}`}
                                    onClick={() => setActiveTab("overview")}
                                >

                                    Overview

                                </button>

                            </li>

                            <li className="nav-item">

                                <button
                                    className={`nav-link ${activeTab === "items" ? "active" : ""}`}
                                    onClick={() => setActiveTab("items")}
                                >

                                    Items ({rfq.items?.length || 0})

                                </button>

                            </li>

                            <li className="nav-item">

                                <button
                                    className={`nav-link ${activeTab === "requirements" ? "active" : ""}`}
                                    onClick={() => setActiveTab("requirements")}
                                >

                                    Requirements

                                </button>

                            </li>

                            <li className="nav-item">

                                <button
                                    className={`nav-link ${activeTab === "documents" ? "active" : ""}`}
                                    onClick={() => setActiveTab("documents")}
                                >

                                    Documents ({rfq.documents?.length || 0})

                                </button>

                            </li>

                        </ul>

                        <div className="card shadow-sm border-0">

                            <div className="card-body">

                                {activeTab === "overview" && (

                                    <>
                                        <h5 className="mb-3">

                                            Procurement Description

                                        </h5>

                                        <p>

                                            {rfq.description}

                                        </p>

                                        <hr />

                                        <div className="row">

                                            <div className="col-md-4">

                                                <strong>

                                                    RFQ Number

                                                </strong>

                                                <p>

                                                    {rfq.rfq_number}

                                                </p>

                                            </div>

                                            <div className="col-md-4">

                                                <strong>

                                                    Invitation Status

                                                </strong>

                                                <p>

                                                    {rfq.supplier_status}

                                                </p>

                                            </div>

                                            <div className="col-md-4">

                                                <strong>

                                                    Closing Date

                                                </strong>

                                                <p>

                                                    {closingDate.toLocaleString()}

                                                </p>

                                            </div>

                                        </div>

                                    </>

                                )}

                                {activeTab === "items" && (

                                    <table className="table table-bordered">

                                        <thead>
                                            <tr>
                                                <th>#</th>
                                                <th>Item</th>
                                                <th>Description</th>
                                                <th>Qty</th>
                                                <th>Unit</th>
                                                <th>Estimated Unit Cost</th>
                                            </tr>
                                        </thead>

                                        <tbody>

                                            {rfq.items.map((item, index) => (

                                                <tr key={item.id}>

                                                    <td>{index + 1}</td>

                                                    <td>

                                                        <strong>

                                                            {item.item_name}

                                                        </strong>

                                                    </td>

                                                    <td>

                                                        {item.description}

                                                    </td>

                                                    <td>

                                                        {item.quantity}

                                                    </td>

                                                    <td>

                                                        {item.unit}

                                                    </td>

                                                    <td>

                                                        ₱ {Number(item.estimated_unit_cost).toLocaleString()}

                                                    </td>

                                                </tr>

                                            ))}

                                        </tbody>

                                    </table>

                                )}

                                {activeTab === "requirements" && (

                                    <ul className="list-group">

                                        {rfq.requirements?.map((requirement) => (

                                            <li
                                                key={requirement.id}
                                                className="list-group-item"
                                            >

                                                {requirement.name}

                                            </li>

                                        ))}

                                    </ul>

                                )}

                                {activeTab === "documents" && (

                                    <div className="list-group">

                                        {rfq.documents?.map((document) => (

                                            <a
                                                key={document.id}
                                                href={document.file_url}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="list-group-item list-group-item-action d-flex justify-content-between align-items-center"
                                            >

                                                <div>

                                                    {document.file_name}

                                                </div>

                                                <span className="btn btn-outline-danger btn-sm">

                                                    Download

                                                </span>

                                            </a>

                                        ))}

                                    </div>

                                )}

                            </div>

                        </div>
                    </>
                )}

            </div>
        </SupplierLayout>

    );

}

export default RFQDetails;