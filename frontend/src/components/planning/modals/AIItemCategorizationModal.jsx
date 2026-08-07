import { useEffect, useState } from 'react';
import { Modal } from "react-bootstrap";

import { analyzePPMPItem, getPPMPItemAnalysis } from "../../../services/planningService";

const AIItemCategorizationModal = ({
    show,
    item,
    onClose,
    onSuccess
}) => {

    const [analysis, setAnalysis] = useState(null);
    const [loadingAnalysis, setLoadingAnalysis] = useState(false);
    const [analyzing, setAnalyzing] = useState(false);

    useEffect(() => {
        if (!show || !item?.id) return;
        loadAnalysis();
    }, [show, item]);

    const loadAnalysis = async () => {
        if (!item?.id) return;

        try {
            setLoadingAnalysis(true);
            const response = await getPPMPItemAnalysis(item.id);
            setAnalysis(response.data.data);
        } catch (err) {
            console.error(err);
            alert(
                err.response?.data?.message ?? "Unable to load item analysis."
            );
        } finally {
            setLoadingAnalysis(false);
        }
    }

    const handleAnalyze = async () => {
        try {
            setAnalyzing(true);
            await analyzePPMPItem(item.id);
            await loadAnalysis();
            await onSuccess();
        } catch (err) {
            console.error(err);
            alert(
                err.response?.data?.message ?? "Unable to analyze item."
            );
        } finally {
            setAnalyzing(false);
        }
    };

    return (
        <Modal
            show={show}
            onHide={onClose}
            centered
            size="lg"
        >
            <Modal.Header closeButton>
                <Modal.Title>
                    AI Item Categorization
                </Modal.Title>

            </Modal.Header>

            <Modal.Body>
                <h5 className="fw-bold">
                    {item?.item_name}
                </h5>
                <p className="text-muted">
                    {item?.description}
                </p>
                <hr />

                {

                    loadingAnalysis ? (
                        <div className="text-center py-4">
                            <div
                                className="spinner-border text-danger mb-3"
                            />

                            <h5>

                                Loading AI Analysis...

                            </h5>

                            <p className="text-muted mb-0">

                                Please wait while we retrieve the latest AI analysis.

                            </p>
                        </div>

                    ) :

                        !analysis?.analyzed ?

                            (

                                <div
                                    className="text-center py-4"
                                >

                                    <div
                                        style={{
                                            fontSize: "50px"
                                        }}
                                    >

                                        🤖

                                    </div>

                                    <h5
                                        className="mt-3"
                                    >

                                        AI Analysis Required

                                    </h5>

                                    <p
                                        className="text-muted mb-0"
                                    >

                                        This PPMP item has not yet been analyzed.

                                    </p>

                                </div>

                            )

                            :

                            (

                                <>

                                    <div className="mb-3">
                                        <span
                                            className={`badge ${analysis.compliance_status === "COMPLIANT"
                                                ? "bg-success"
                                                : analysis.compliance_status === "REVIEW_REQUIRED"
                                                    ? "bg-warning text-dark"
                                                    : "bg-danger"
                                                }`}
                                        >
                                            {analysis.compliance_status}
                                        </span>
                                    </div>

                                    <div className="mb-3">

                                        <strong>

                                            Procurement Category

                                        </strong>

                                        <div>

                                            {analysis.procurement_category}

                                        </div>

                                    </div>

                                    <div className="mb-3">

                                        <strong>

                                            Item Category

                                        </strong>

                                        <div>

                                            {analysis.item_category}

                                        </div>

                                    </div>

                                    <div className="mb-3">

                                        <strong>

                                            Budget Object

                                        </strong>

                                        <div>

                                            {analysis.budget_object}

                                        </div>

                                    </div>

                                    <div className="mb-3">

                                        <strong>

                                            Confidence

                                        </strong>

                                        <div className="progress mb-2">
                                            <div
                                                className="progress-bar fw-semibold"
                                                style={{
                                                    width: `${analysis.confidence}%`
                                                }}
                                            >
                                                {analysis.confidence}%
                                            </div>
                                        </div>

                                    </div>

                                    <div>

                                        <strong>

                                            AI Reasoning

                                        </strong>

                                        <div
                                            className="border rounded p-3 bg-light mt-2"
                                        >

                                            {analysis.reasoning}

                                        </div>

                                    </div>

                                </>

                            )

                }
            </Modal.Body>

            <Modal.Footer>
                <div className="d-flex justify-content-between w-100">

                    <button
                        className="btn btn-secondary"
                        onClick={onClose}
                        disabled={analyzing || loadingAnalysis}
                    >
                        Close
                    </button>

                    <button
                        className="btn btn-danger"
                        onClick={handleAnalyze}
                        disabled={analyzing || loadingAnalysis}
                    >

                        {
                            analyzing
                                ? (
                                    <>
                                        <span
                                            className="spinner-border spinner-border-sm me-2"
                                        />
                                        Analyzing...
                                    </>
                                )

                                : analysis?.analyzed

                                    ? "Re-analyze"

                                    : "Analyze with AI"
                        }
                    </button>

                </div>
            </Modal.Footer>
        </Modal>
    );
};

export default AIItemCategorizationModal;