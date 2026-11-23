import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import DepartmentLayout from "../../../layouts/DepartmentLayout";

import PurchaseRequestStepper from "../../../components/procurement/pr/PurchaseRequestStepper";
import InformationStep from "../../../components/procurement/pr/InformationStep";
import ItemsStep from "../../../components/procurement/pr/ItemStep";
import ReviewStep from "../../../components/procurement/pr/ReviewStep";

import {
    getCurrentApprovedAPP,
    createAndSubmitPurchaseRequest
} from "../../../services/procurementService";
import { useAlert } from "../../../contexts/useAlert";

const CreatePurchaseRequest = () => {

    const navigate = useNavigate();
    const { showAlert } = useAlert();

    const [loading, setLoading] = useState(false);
    const [step, setStep] = useState(1);
    const [approvedApp, setApprovedApp] = useState(null);
    const [availableItems, setAvailableItems] = useState([]);
    const [selectedItems, setSelectedItems] = useState([]);
    const [selectedPpmp, setSelectedPpmp] = useState(null);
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

    // shared style tokens (matches Purchase Request Details page)
    const cardStyle = {
        backgroundColor: "#FFFFFF",
        borderRadius: "14px",
        boxShadow: "0 2px 10px rgba(0,0,0,0.06)",
        border: "1px solid #F0F0F0",
        overflow: "hidden",
    };

    // Back button + title row - same pattern as PurchaseRequestDetails' PageTitleRow.
    // Replaces the old "Cancel" button; navigates back to the PR list.
    const PageTitleRow = ({ subtitle }) => (

        <div
            style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                marginBottom: "20px",
            }}
        >

            <button
                type="button"
                onClick={() => navigate("/department/pr")}
                style={{
                    background: "none",
                    border: "1px solid #D1D5DB",
                    borderRadius: "6px",
                    width: "34px",
                    height: "34px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    flexShrink: 0,
                }}
            >
                <svg width="10" height="16" viewBox="0 0 10 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M8 2L2 8L8 14" stroke="var(--brand-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            </button>

            <div>

                <h4
                    style={{
                        margin: 0,
                        fontWeight: 700,
                        fontSize: "1.4rem",
                        color: "#1F2329",
                    }}
                >

                    Create Purchase Request

                </h4>

                <p
                    style={{
                        margin: 0,
                        color: "#6B6B6B",
                        fontSize: "0.88rem",
                    }}
                >

                    {subtitle}

                </p>

            </div>

        </div>

    );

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

                <PageTitleRow subtitle="Complete the steps below to prepare your Purchase Request." />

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
                showAlert({ type: "warning", message: "Please select an Approved APP." });
                return;
            }
            if (!formData.purpose.trim()) {
                showAlert({ type: "warning", message: "Please enter the purpose." });
                return;
            }
        }

        if (step === 2) {

            if (availableItems.length === 0) {
                showAlert({ type: "warning", message: "The selected APP does not contain any procurement items." });
                return;
            }

            if (!selectedPpmp) {
                showAlert({ type: "warning", message: "Please select a PPMP / procurement project." });
                return;
            }

            if (selectedItems.length === 0) {
                showAlert({ type: "warning", message: "Please select at least one procurement item from the selected PPMP." });
                return;
            }

            const mixedPpmpSelection = selectedItems.some(
                (item) =>
                    String(item.ppmp_id) !== String(selectedPpmp.ppmp_id)
            );

            if (mixedPpmpSelection) {
                showAlert({ type: "warning", message: "All items in one Purchase Request must belong to the selected PPMP." });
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
            showAlert({
                type: "error",
                message:
                    error.response?.data?.message ??
                    error.response?.data?.error ??
                    "Unable to submit Purchase Request.",
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <DepartmentLayout>

            <div style={{ "--pr-brand-primary": "var(--brand-primary)", "--pr-brand-primary-foreground": "var(--brand-primary-foreground)" }}>

                <PageTitleRow subtitle="Complete the steps below to prepare and submit your Purchase Request." />

                {/* ===================================== */}
                {/* Step-er - its own card, separate from the step content */}
                {/* ===================================== */}

                <div style={{ ...cardStyle, marginBottom: "20px" }}>

                    <div style={{ padding: "24px" }}>

                        <PurchaseRequestStepper
                            currentStep={step}
                        />

                    </div>

                </div>

                {/* ===================================== */}
                {/* Step content */}
                {/* ===================================== */}

                <div>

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
                            selectedPpmp={selectedPpmp}
                            setSelectedPpmp={setSelectedPpmp}
                        />

                    )}

                    {step === 3 && (

                        <ReviewStep
                            formData={formData}
                            approvedApp={approvedApp}
                            selectedItems={selectedItems}
                            selectedPpmp={selectedPpmp}
                            confirmed={confirmed}
                            setConfirmed={setConfirmed}
                        />

                    )}

                </div>

                {/* ===================================== */}
                {/* Actions */}
                {/* ===================================== */}

                <div
                    style={{
                        marginTop: "24px",
                        paddingTop: "20px",
                        borderTop: "1px solid #E5E5E5",
                        display: "flex",
                        justifyContent: "flex-end",
                        gap: "12px",
                    }}
                >

                    {step > 1 && (

                        <button
                            type="button"
                            style={{
                                backgroundColor: "#FFFFFF",
                                color: "var(--brand-primary)",
                                border: "1.5px solid var(--brand-primary)",
                                borderRadius: "8px",
                                padding: "10px 22px",
                                fontWeight: 600,
                                fontSize: "14px",
                                cursor: "pointer",
                            }}
                            onClick={previousStep}
                        >
                            Back
                        </button>

                    )}

                    {step < 3 ? (
                        <button
                            type="button"
                            style={{
                                backgroundColor: "var(--brand-primary)",
                                color: "var(--brand-primary-foreground)",
                                border: "none",
                                borderRadius: "8px",
                                padding: "10px 22px",
                                fontWeight: 600,
                                fontSize: "14px",
                                cursor: "pointer",
                            }}
                            onClick={nextStep}
                        >
                            Next
                        </button>
                    ) : (
                        <button
                            style={{
                                backgroundColor: "var(--brand-primary)",
                                color: "var(--brand-primary-foreground)",
                                border: "none",
                                borderRadius: "8px",
                                padding: "10px 22px",
                                fontWeight: 600,
                                fontSize: "14px",
                                cursor: !confirmed || loading ? "not-allowed" : "pointer",
                                opacity: !confirmed || loading ? 0.6 : 1,
                                display: "flex",
                                alignItems: "center",
                                gap: "8px",
                            }}
                            onClick={handleSubmit}
                            disabled={!confirmed || loading}
                        >
                            {loading ? (
                                <>
                                    <span className="spinner-border spinner-border-sm"></span>
                                    Submitting...
                                </>
                            ) : (
                                "Submit Purchase Request"
                            )}
                        </button>
                    )}

                </div>

            </div>

        </DepartmentLayout>
    );

};

export default CreatePurchaseRequest;
