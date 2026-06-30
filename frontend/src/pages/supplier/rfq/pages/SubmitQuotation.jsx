import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getRFQDetails, submitQuotation } from "../../../../services/supplierRFQService";


import { uploadFile } from "../../../../services/uploadService";
import "../submitQuotation.css";
import SupplierLayout from "../../../../layouts/SupplierLayout";

export default function SubmitQuotation() {

    const navigate = useNavigate();
    const { rfqId } = useParams();
    const [loading, setLoading] = useState(true);
    const [rfq, setRFQ] = useState(null);
    const [step, setStep] = useState(1);
    const [items, setItems] = useState([]);
    const [remarks, setRemarks] = useState("");

    const [quotationInfo, setQuotationInfo] = useState({ remarks: "", });
    const [quotationFile, setQuotationFile] = useState(null);

    const [agree, setAgree] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        loadRFQ();
    }, []);

    const loadRFQ = async () => {

        try {
            const response = await getRFQDetails(rfqId);
            setRFQ(response.data.data);
            setItems(
                response.data.data.items.map(item => ({
                    ...item,
                    unit_price: "",
                    line_total: 0
                }))
            );
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }

    };

    // Step 1
    const handlePriceChange = (index, value) => {
        const updated = [...items];
        updated[index].unit_price = value;
        updated[index].line_total =
            Number(value || 0) *
            Number(updated[index].quantity);
        setItems(updated);
    };
    const grandTotal = items.reduce(
        (sum, item) => sum + item.line_total, 0
    );
    const canProceedStep2 = items.every(
        item => Number(item.unit_price) > 0
    );

    // Step 2
    const handleInfoChange = (e) => {
        const { name, value } = e.target;
        setQuotationInfo(prev => ({
            ...prev,
            [name]: value
        }));
    };
    const handleFileChange = (e) => {
        if (!e.target.files.length) return;
        setQuotationFile(e.target.files[0]);
    };
    const canProceedStep3 = quotationFile != null;

    // Step 3
    const handleSubmitQuotation = async () => {
        alert("backend na lang jusko");

        try {

            setSubmitting(true);

            if (!quotationFile) {
                alert("Please upload your signed quotation");
                return;
            }

            const fileUrl = await uploadFile(quotationFile, "quotation_dcouments");

            console.log(fileUrl);

            const payload = {

                remarks: quotationInfo.remarks,
                file_url: fileUrl,
                items: items.map(item => ({
                    pr_item_id: item.id,
                    unit_price: Number(item.unit_price)
                }))

            };

            const response = await submitQuotation(rfq.id, payload);

            alert("Quotation submitted successfully");

            console.log(response.data);

            navigate(`/supplier/quotations/${response.data.quotation_id}`);

        } catch (error) {
            console.error(error);
            alert(
                error.response?.data?.message || "Submission failed"
            )
        } finally {

            setSubmitting(false);
        }

    };

    return (
        <SupplierLayout>
            <div className="container-fluid p-0">
                {loading ? (
                    <div className="text-center py-5">
                        <div className="spinner-border text-danger"></div>
                    </div>
                ) : (
                    <>
                        {/* Breadcrumb */}

                        < div className="mb-4">

                            <span className="text-danger fw-semibold">
                                RFQs
                            </span>

                            {" > "}

                            <span>
                                {rfq.rfq_number}
                            </span>

                            {" > "}

                            <span className="text-muted">
                                Submit Quotation
                            </span>

                        </div>

                        {/* Wizard */}

                        <div className="card shadow-sm border-0 mb-4">

                            <div className="card-body">

                                <div className="quotation-steps">

                                    <div className={`quotation-step ${step >= 1 ? "active" : ""}`}>

                                        <div className="circle">

                                            1

                                        </div>

                                        <div>

                                            Pricing

                                        </div>

                                    </div>

                                    <div className="line" />

                                    <div className={`quotation-step ${step >= 2 ? "active" : ""}`}>

                                        <div className="circle">

                                            2

                                        </div>

                                        <div>

                                            Quotation Info

                                        </div>

                                    </div>

                                    <div className="line" />

                                    <div className={`quotation-step ${step >= 3 ? "active" : ""}`}>

                                        <div className="circle">

                                            3

                                        </div>

                                        <div>

                                            Review & Submit

                                        </div>

                                    </div>

                                </div>

                            </div>

                        </div>

                        {/* Content */}

                        <div>

                            {step === 1 && (

                                <div>

                                    <div className="d-flex justify-content-between align-items-center">

                                        <div>

                                            <h3 className="fw-bold mb-1">

                                                Step 1 - Unit Pricing

                                            </h3>

                                            <p className="text-muted mb-0">

                                                Enter your quotation price for every requested item.

                                            </p>

                                        </div>

                                    </div>

                                    {
                                        items.map((item, index) => (

                                            <div
                                                className="card border-0 shadow-sm mb-4"
                                                key={item.id}
                                            >

                                                <div className="card-body">

                                                    <div className="d-flex justify-content-between">

                                                        <div>

                                                            <h5 className="fw-bold">

                                                                {index + 1}. {item.item_name}

                                                            </h5>

                                                            <p className="text-muted">

                                                                {item.description}

                                                            </p>

                                                        </div>

                                                        <span className="badge bg-light text-dark">

                                                            Qty : {item.quantity} {item.unit}

                                                        </span>

                                                    </div>

                                                    <div className="row mt-3">

                                                        <div className="col-md-4">

                                                            <label className="form-label fw-semibold">

                                                                Estimated Unit Cost

                                                            </label>

                                                            <input
                                                                className="form-control"
                                                                value={`₱ ${Number(item.estimated_unit_cost).toLocaleString()}`}
                                                                disabled
                                                            />

                                                        </div>

                                                        <div className="col-md-4">

                                                            <label className="form-label fw-semibold">

                                                                Your Unit Price

                                                            </label>

                                                            <input
                                                                type="number"
                                                                className="form-control"
                                                                placeholder="0.00"
                                                                value={item.unit_price}
                                                                onChange={(e) =>
                                                                    handlePriceChange(index, e.target.value)
                                                                }
                                                            />

                                                        </div>

                                                        <div className="col-md-4">

                                                            <label className="form-label fw-semibold">

                                                                Quantity

                                                            </label>

                                                            <input
                                                                className="form-control"
                                                                value={`${item.quantity} ${item.unit}`}
                                                                disabled
                                                            />

                                                        </div>

                                                    </div>

                                                    <div className="alert alert-danger mt-4 mb-0 d-flex justify-content-between">

                                                        <strong>

                                                            Line Total

                                                        </strong>

                                                        <strong>

                                                            ₱ {Number(item.line_total).toLocaleString()}

                                                        </strong>

                                                    </div>

                                                </div>

                                            </div>

                                        ))
                                    }

                                    <div className="quotation-summary mt-4">

                                        <div>

                                            <h4 className="mb-0">

                                                Estimated Grand Total

                                            </h4>

                                        </div>

                                        <div>

                                            <h2 className="mb-0 text-white">

                                                ₱ {grandTotal.toLocaleString()}

                                            </h2>

                                        </div>

                                    </div>

                                    <div className="d-flex justify-content-between mt-4">

                                        <button
                                            className="btn btn-outline-secondary px-4"
                                            onClick={() => navigate(-1)}
                                        >

                                            ← Back to RFQ

                                        </button>

                                        <button
                                            className="btn btn-danger px-5"
                                            disabled={!canProceedStep2}
                                            onClick={() => setStep(2)}
                                        >

                                            Continue →

                                        </button>

                                    </div>

                                </div>

                            )}

                            {step === 2 && (

                                <div>
                                    <div className="d-flex justify-content-between align-items-center">
                                        <div>
                                            <h3 className="fw-bold">
                                                Step 2 — Quotation Information
                                            </h3>
                                            <p className="text-muted">
                                                Provide additional quotation information.
                                            </p>
                                        </div>
                                    </div>

                                    <div className="row">

                                        {/* LEFT */}

                                        <div className="col-lg-6">

                                            <div className="card shadow-sm border-0 h-100">

                                                <div className="card-body p-2">

                                                    <h4 className="fw-bold mb-2">

                                                        Additional Remarks

                                                    </h4>

                                                    <label className="form-label fw-semibold">

                                                        Remarks

                                                    </label>

                                                    <textarea

                                                        className="form-control"

                                                        rows={8}

                                                        name="remarks"

                                                        value={quotationInfo.remarks}

                                                        onChange={handleInfoChange}

                                                        placeholder="Enter any additional remarks for your quotation (notes, brand information, warranty, or conditions)..."

                                                    />

                                                </div>

                                            </div>

                                        </div>

                                        {/* RIGHT */}

                                        <div className="col-lg-6">

                                            <div className="card shadow-sm border-0 h-100">

                                                <div className="card-body p-2">

                                                    <h4 className="fw-bold mb-2">

                                                        Upload Required Documents

                                                    </h4>


                                                    <label className="form-label fw-semibold">

                                                        Required documents (Signed Quotations, etc.)

                                                    </label>

                                                    <div className="upload-box">

                                                        <input

                                                            type="file"

                                                            accept=".pdf"

                                                            onChange={handleFileChange}

                                                        />

                                                        <p className="mt-3">

                                                            Upload your signed quotation (PDF)

                                                        </p>

                                                        <small className="text-muted">

                                                            Maximum size: 10MB

                                                        </small>

                                                    </div>

                                                    {

                                                        quotationFile && (

                                                            <div className="alert alert-light border mt-4">

                                                                <strong>

                                                                    {quotationFile.name}

                                                                </strong>

                                                                <br />

                                                                {(quotationFile.size / 1024 / 1024).toFixed(2)} MB

                                                            </div>

                                                        )

                                                    }

                                                </div>

                                            </div>

                                        </div>

                                    </div>

                                    <div className="d-flex justify-content-between mt-4">

                                        <button

                                            className="btn btn-outline-secondary"

                                            onClick={() => setStep(1)}

                                        >

                                            ← Back

                                        </button>

                                        <button
                                            className="btn btn-danger px-5"
                                            disabled={!canProceedStep3}
                                            onClick={() => setStep(3)}
                                        >

                                            Continue →

                                        </button>

                                    </div>

                                </div>

                            )}

                            {step === 3 && (
                                <div>

                                    <div className="d-flex justify-content-between align-items-center mb-2">

                                        <div>

                                            <h3 className="fw-bold mb-1">

                                                Step 3 — Review & Submit

                                            </h3>

                                            <p className="text-muted mb-0">

                                                Verify all details before final submission.

                                            </p>

                                        </div>

                                    </div>

                                    <div className="row g-4">

                                        {/* LEFT */}

                                        <div className="col-lg-5">

                                            <div className="card shadow-sm border-0 h-100">

                                                <div className="card-body">

                                                    <h4 className="fw-bold mb-4">

                                                        Quotation Summary

                                                    </h4>

                                                    <table className="table table-borderless align-middle">

                                                        <tbody>

                                                            <tr>

                                                                <td className="text-muted">

                                                                    RFQ Number

                                                                </td>

                                                                <td className="text-end fw-semibold">

                                                                    {rfq.rfq_number}

                                                                </td>

                                                            </tr>

                                                            <tr>

                                                                <td className="text-muted">

                                                                    Procurement

                                                                </td>

                                                                <td className="text-end fw-semibold">

                                                                    {rfq.title}

                                                                </td>

                                                            </tr>

                                                            <tr>

                                                                <td className="text-muted">

                                                                    Closing Date

                                                                </td>

                                                                <td className="text-end fw-semibold">

                                                                    {new Date(rfq.closing_date).toLocaleDateString()}

                                                                </td>

                                                            </tr>

                                                            <tr>

                                                                <td className="text-muted">

                                                                    Remarks

                                                                </td>

                                                                <td className="text-end">

                                                                    {quotationInfo.remarks || "-"}

                                                                </td>

                                                            </tr>

                                                            <tr>

                                                                <td className="text-muted">

                                                                    Uploaded File

                                                                </td>

                                                                <td className="text-end">

                                                                    {

                                                                        quotationFile

                                                                            ?

                                                                            quotationFile.name

                                                                            :

                                                                            "No file"

                                                                    }

                                                                </td>

                                                            </tr>

                                                        </tbody>

                                                    </table>

                                                    <hr />

                                                    <div className="d-flex justify-content-between align-items-center">

                                                        <h4 className="fw-bold mb-0">

                                                            Grand Total

                                                        </h4>

                                                        <h2 className="text-danger fw-bold mb-0">

                                                            ₱ {grandTotal.toLocaleString()}

                                                        </h2>

                                                    </div>

                                                </div>

                                            </div>


                                        </div>

                                        {/* RIGHT */}

                                        <div className="col-lg-7">

                                            <div className="card shadow-sm border-0">

                                                <div className="card-body">

                                                    <h4 className="fw-bold mb-4">

                                                        Items Breakdown

                                                    </h4>

                                                    <table className="table align-middle">

                                                        <thead>

                                                            <tr>

                                                                <th>Item</th>

                                                                <th>Qty</th>

                                                                <th>Unit Price</th>

                                                                <th className="text-end">

                                                                    Total

                                                                </th>

                                                            </tr>

                                                        </thead>

                                                        <tbody>

                                                            {

                                                                items.map(item => (

                                                                    <tr key={item.id}>

                                                                        <td>

                                                                            {item.item_name}

                                                                        </td>

                                                                        <td>

                                                                            {item.quantity}

                                                                        </td>

                                                                        <td>

                                                                            ₱ {Number(item.unit_price).toLocaleString()}

                                                                        </td>

                                                                        <td className="text-end fw-semibold">

                                                                            ₱ {Number(item.line_total).toLocaleString()}

                                                                        </td>

                                                                    </tr>

                                                                ))

                                                            }

                                                        </tbody>

                                                        <tfoot>

                                                            <tr>

                                                                <th

                                                                    colSpan={3}

                                                                    className="text-end"

                                                                >

                                                                    Grand Total

                                                                </th>

                                                                <th className="text-end text-danger">

                                                                    ₱ {grandTotal.toLocaleString()}

                                                                </th>

                                                            </tr>

                                                        </tfoot>

                                                    </table>

                                                </div>

                                            </div>

                                            <div className="card shadow-sm border-0 mt-4">

                                                <div className="card-body">

                                                    <div className="form-check">

                                                        <input

                                                            className="form-check-input"

                                                            type="checkbox"

                                                            checked={agree}

                                                            onChange={(e) => setAgree(e.target.checked)}

                                                        />

                                                        <label className="form-check-label">

                                                            I certify that all information submitted is accurate and I am authorized to submit this quotation on behalf of our company.

                                                        </label>

                                                    </div>

                                                </div>

                                            </div>

                                            <div className="d-flex justify-content-between mt-4">

                                                <button

                                                    className="btn btn-outline-secondary"

                                                    onClick={() => setStep(2)}

                                                >

                                                    ← Back

                                                </button>

                                                <button

                                                    className="btn btn-danger px-5"

                                                    disabled={!agree || submitting}

                                                    onClick={handleSubmitQuotation}

                                                >

                                                    {

                                                        submitting

                                                            ?

                                                            "Submitting..."

                                                            :

                                                            "Submit Quotation"

                                                    }

                                                </button>

                                            </div>

                                        </div>

                                    </div>

                                </div>

                            )}

                        </div>
                    </>
                )}
            </div>


        </SupplierLayout >


    );

}