import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import DepartmentLayout from "../../../layouts/DepartmentLayout";
import PageHeader from "../../../components/department/PageHeader";

import PurchaseRequestStepper from "../../../components/procurement/pr/PurchaseRequestStepper";
import InformationStep from "../../../components/procurement/pr/InformationStep";
import ItemsStep from "../../../components/procurement/pr/ItemStep";
import ReviewStep from "../../../components/procurement/pr/ReviewStep";



import {
    getCurrentApprovedAPP,
    createPurchaseRequest,
    addPurchaseRequestItem,
    submitPurchaseRequest,

    createAndSubmitPurchaseRequest
} from "../../../services/procurementService";

const CreatePurchaseRequest = () => {

    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);
    const [step, setStep] = useState(1);
    const [approvedApp, setApprovedApp] = useState(null);
    const [availableItems, setAvailableItems] = useState([]);
    const [selectedItems, setSelectedItems] = useState([]);
    const [budgetSummary, setBudgetSummary] = useState({
        allocated: 0,
        committed: 0,
        remaining: 0,
    });

    const [confirmed, setConfirmed] = useState(false);
    const [error, setError] = useState("");

    const [formData, setFormData] = useState({
        app_id: "",
        purpose: "",
    });

    useEffect(() => {
        loadCurrentApprovedAPP();
    }, []);

    const loadCurrentApprovedAPP = async () => {

        try {

            const response = await getCurrentApprovedAPP();

            const app = response.data.data;

            setApprovedApp(app);

            setFormData(prev => ({
                ...prev,
                app_id: app.id,
            }));

            setBudgetSummary({
                allocated: app.total_budget,
                committed: app.committed_budget,
                remaining: app.remaining_budget,
            });

            setAvailableItems(app.items);

        } catch (error) {

            console.error(error);

            setError(
                error.response?.data?.message ??
                "No approved APP found."
            );

        }

    };

    if (error) {

        return (
            <DepartmentLayout>

                <PageHeader
                    title="Create Purchase Request"
                    subtitle="Complete the steps below to prepare your Purchase Request."
                />

                <div className="alert alert-warning">

                    <h5>No Approved APP</h5>

                    <p className="mb-0">
                        {error}
                    </p>

                </div>

            </DepartmentLayout>
        );

    } if (error) {

        return (
            <DepartmentLayout>

                <PageHeader
                    title="Create Purchase Request"
                    subtitle="Complete the steps below to prepare your Purchase Request."
                />

                <div className="alert alert-warning">

                    <h5>No Approved APP</h5>

                    <p className="mb-0">
                        {error}
                    </p>

                </div>

            </DepartmentLayout>
        );

    }

    const nextStep = () => {

        if (step === 1) {
            if (!formData.app_id) {
                alert("Please select an Approved APP.");
                return;
            }
            if (!formData.purpose.trim()) {
                alert("Please enter the purpose.");
                return;
            }
        }

        if (step === 2) {

            if (availableItems.length === 0) {

                alert(
                    "The selected APP does not contain any procurement items."
                );

                return;
            }

            if (selectedItems.length === 0) {

                alert(
                    "Please select at least one procurement item."
                );

                return;
            }

        }
        setStep((prev) => prev + 1);
    };

    const previousStep = () => {

        if (step === 3) {
            setConfirmed(false);
        }

        if (step > 1) {
            setStep(prev => prev - 1);
        }

    };

    const handleSubmit = async () => {
        try {
            setLoading(true);

            const response = await createAndSubmitPurchaseRequest({
                app_id: formData.app_id,
                purpose: formData.purpose,
                items: selectedItems.map(item => ({
                    ppmp_item_id: item.ppmp_item_id,
                    quantity: item.quantity,
                })),
            });

            const purchaseRequestId = response.data.data.id;

            navigate(`/department/pr/${purchaseRequestId}`);

        } catch (error) {
            console.error(error);
            alert(
                error.response?.data?.error ??
                "Unable to submit Purchase Request."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <DepartmentLayout>

            <PageHeader
                title="Create Purchase Request"
                subtitle="Complete the steps below to prepare and submit your Purchase Request."
            />

            <div className="card shadow-sm border-0">

                <div className="card-body p-4">

                    <PurchaseRequestStepper
                        currentStep={step}
                    />

                    <div className="mt-5">

                        {step === 1 && (

                            <InformationStep
                                formData={formData}
                                setFormData={setFormData}
                                approvedApp={approvedApp}
                                budgetSummary={budgetSummary}
                            />

                        )}

                        {step === 2 && (

                            <ItemsStep
                                availableItems={availableItems}
                                selectedItems={selectedItems}
                                setSelectedItems={setSelectedItems}
                            />

                        )}

                        {step === 3 && (

                            <ReviewStep
                                formData={formData}
                                approvedApp={approvedApp}
                                selectedItems={selectedItems}
                                confirmed={confirmed}
                                setConfirmed={setConfirmed}
                            />

                        )}

                    </div>

                    <hr className="my-5" />

                    <div className="d-flex justify-content-between">

                        <button
                            type="button"
                            className="btn btn-outline-secondary px-4"
                            onClick={() => {

                                if (step === 1) {

                                    navigate(
                                        "/department/pr"
                                    );

                                    return;
                                }

                                previousStep();

                            }}
                        >

                            <i className="bi bi-arrow-left me-2"></i>

                            {step === 1
                                ? "Cancel"
                                : "Back"}

                        </button>

                        {step < 3 ? (

                            <button
                                type="button"
                                className="btn btn-danger px-4"
                                onClick={nextStep}
                            >

                                Next

                                <i className="bi bi-arrow-right ms-2"></i>

                            </button>

                        ) : (

                            <button
                                className="btn btn-success"
                                onClick={handleSubmit}
                                disabled={!confirmed || loading}
                            >
                                {loading ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm me-2"></span>
                                        Submitting...
                                    </>
                                ) : (
                                    <>
                                        <i className="bi bi-check-circle me-2"></i>
                                        Submit Purchase Request
                                    </>
                                )}
                            </button>
                        )}

                    </div>

                </div>

            </div>

        </DepartmentLayout>
    );

};

export default CreatePurchaseRequest;

