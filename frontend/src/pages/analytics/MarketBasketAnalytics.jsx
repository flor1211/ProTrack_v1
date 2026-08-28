import { useEffect, useState } from "react";

import ProcurementHeadLayout from "../../layouts/ProcurementHeadLayout";
import { getMarketBasket } from "../../services/analyticsService";
import { getFiscalYears, getDepartments } from "../../services/planningService";

const MarketBasketAnalytics = () => {

    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [fiscalYear, setFiscalYear] = useState("");
    const [departmentId, setDepartmentId] = useState("");

    const [fiscalYears, setFiscalYears] = useState([]);
    const [departments, setDepartments] = useState([]);

    const [minSupport, setMinSupport] = useState(0.2);
    const [minConfidence, setMinConfidence] = useState(0.5);

    const [appliedFilters, setAppliedFilters] = useState({
        fiscalYear: "",
        departmentId: "",
        minSupport: 0.2,
        minConfidence: 0.5,
    });

    const fetchMarketBasket = async () => {
        try {
            setLoading(true);
            setError("");

            const params = {
                min_support: minSupport,
                min_confidence: minConfidence,
            };

            if (fiscalYear) {
                params.fiscal_year = fiscalYear;
            }

            if (departmentId) {
                params.department_id = departmentId;
            }

            const response = await getMarketBasket(params);
            setAppliedFilters({
                fiscalYear,
                departmentId,
                minSupport,
                minConfidence
            })

            setData(response.data);
        } catch (err) {
            console.error("Market Basket analytics error: ", err);
            setError(
                err.response?.data?.message || "Failed to load Market Basket Analytics"
            )
        } finally {
            setLoading(false);
        }
    }

    const loadFilterData = async () => {
        try {
            const [fiscalYearResponse, departmentResponse] = await Promise.all([
                getFiscalYears(),
                getDepartments(),
            ]);

            setFiscalYears(fiscalYearResponse.data.data || []);
            setDepartments(departmentResponse.data.data || []);
        } catch (err) {
            console.error("Failed to load analytics filters: ", err);
        }
    }

    useEffect(() => {
        fetchMarketBasket();
        loadFilterData();
    }, []);

    if (loading && !data) {
        return (
            <ProcurementHeadLayout>

                <div className="container-fluid">

                    {/* Header */}
                    <div className="mb-4">
                        <h3 className="fw-bold mb-1">
                            Market Basket Analytics
                        </h3>

                        <p className="text-muted mb-0">
                            Analyze procurement items that are frequently
                            purchased together.
                        </p>
                    </div>


                    <div className="text-center">

                        <div
                            className="spinner-border text-danger mb-3"
                            role="status"
                        />

                        <p className="text-muted mb-0">
                            Analyzing procurement patterns...
                        </p>

                    </div>

                </div>
            </ProcurementHeadLayout>
        );
    }

    const getProcurementInsight = (rule) => {
        if (!rule) return null;

        const antecedent = rule.antecedent.join(", ");
        const consequent = rule.consequent.join(", ");

        const confidence = rule.confidence;
        const lift = rule.lift;
        const support = rule.support;

        if (lift >= 1.5 && confidence >= 0.8 && support >= 0.2) {
            return {
                type: "strong",
                title: "Strong Procurement Association",
                description: `${antecedent} and ${consequent} show a strong and reliable purchasing relationship within the analyzed procurement transactions.`,
                recommendation: "Consider coordinated procurement planning for these related items.",
                action: "Consider coordinated procurement planning."
            };
        }

        if (lift > 1 && confidence >= 0.6) {
            return {
                type: "positive",
                title: "Positive Procurement Association",
                description: `${antecedent} and ${consequent} occur together more often than would be expected by chance.`,
                recommendation: "Review whether these items can be considered together during procurement planning.",
                action: "Review for coordinated planning."
            };
        }

        if (lift > 1) {
            return {
                type: "potential",
                title: "Potential Procurement Association",
                description: `${antecedent} and ${consequent} show a positive association, but the available evidence is not strong enough for a firm recommendation.`,
                recommendation: "Monitor future procurement transactions to determine whether this relationship becomes more consistent.",
                action: "Monitor procurement pattern"
            };
        }

        // if (Math.abs(lift - 1) < 0.01) {
        //     return {
        //         type: "neutral",
        //         title: "Limited Procurement Association",
        //         description:
        //             `${antecedent} and ${consequent} do not show a meaningful association beyond what would be expected by chance.`,
        //         recommendation: "No specific coordinated procurement action is suggested based on this association.",
        //         action: "No coordinated action recommended"
        //     };
        // }

        return {
            type: "weak",
            title: "Weak Procurement Association",
            description: `${antecedent} and ${consequent} do not demonstrate a meaningful positive purchasing relationship in the analyzed transactions.`,
            recommendation: "Avoid assuming that these items need to be planned or purchased together.",
            action: "Monitor only"
        };
    };

    const getRuleRecommendation = (rule) => {
        const confidence = rule.confidence;
        const lift = rule.lift;
        const support = rule.support;

        if (lift >= 1.5 && confidence >= 0.8 && support >= 0.2) {
            return {
                label: "Consider coordinated planning",
                text: "These items show a strong and sufficiently frequent purchasing relationship."
            };
        }

        if (lift > 1 && confidence >= 0.6) {
            return {
                label: "Review for coordinated planning",
                text: "These items show a positive purchasing relationship that may be useful during procurement planning."
            };
        }

        if (lift > 1) {
            return {
                label: "Monitor procurement pattern",
                text: "The items show a positive association, but more transactions may be needed before coordinated planning is recommended."
            };
        }

        return {
            label: "No coordinated action recommended",
            text: "The available data does not indicate a meaningful positive purchasing relationship."
        };
    };

    const getRuleExplanation = (rule) => {
        const confidence = rule.confidence;
        const lift = rule.lift;
        const support = rule.support;

        if (lift >= 1.5 && confidence >= 0.8 && support >= 0.2) {
            return "This relationship appears frequently enough in the analyzed transactions and shows a strong association between the items.";
        }

        if (lift > 1 && confidence >= 0.6) {
            return "These items show a positive purchasing relationship that may be useful when reviewing future procurement requirements.";
        }

        if (lift > 1) {
            return "The items show a positive association, but additional procurement transactions may be needed to establish a more consistent pattern.";
        }

        return "The available procurement data does not indicate a meaningful positive relationship between these items.";
    };

    const strongestRule = data?.summary?.strongest_rule ?? null;
    const procurementInsight = strongestRule
        ? getProcurementInsight(strongestRule)
        : null;

    const topRules = data?.association_rules?.slice(0, 3) || [];

    return (
        <ProcurementHeadLayout>
            <div className="container-fluid">

                {/* Header */}
                <div className="mb-4">

                    <h3 className="fw-bold mb-1">
                        Market Basket Analytics
                    </h3>

                    <p className="text-muted mb-3">
                        Analyze procurement items that are frequently
                        purchased together.
                    </p>

                    <div className="d-flex flex-wrap align-items-center gap-2">

                        <span className="text-muted small fw-semibold">
                            Current Analysis:
                        </span>

                        {appliedFilters.fiscalYear ? (
                            <span className="badge bg-light text-dark border">
                                Fiscal Year:{" "}
                                {
                                    fiscalYears.find(
                                        (year) =>
                                            String(year.year) ===
                                            String(appliedFilters.fiscalYear)
                                    )?.year
                                }
                            </span>
                        ) : (
                            <span className="badge bg-light text-dark border">
                                All Fiscal Years
                            </span>
                        )}

                        {appliedFilters.departmentId ? (
                            <span className="badge bg-light text-dark border">
                                Department:{" "}
                                {
                                    departments.find(
                                        (department) =>
                                            department.id ===
                                            appliedFilters.departmentId
                                    )?.name
                                }
                            </span>
                        ) : (
                            <span className="badge bg-light text-dark border">
                                All Departments
                            </span>
                        )}

                        <span className="badge bg-light text-dark border">
                            Support:{" "}
                            {(appliedFilters.minSupport * 100).toFixed(0)}%
                        </span>

                        <span className="badge bg-light text-dark border">
                            Confidence:{" "}
                            {(appliedFilters.minConfidence * 100).toFixed(0)}%
                        </span>

                    </div>

                </div>

                {error && (
                    <div className="alert alert-danger d-flex justify-content-between align-items-center mb-4">

                        <div>
                            <strong>Unable to load analytics.</strong>
                            <div>{error}</div>
                        </div>

                        <button
                            className="btn btn-outline-danger btn-sm"
                            onClick={fetchMarketBasket}
                        >
                            Retry
                        </button>

                    </div>
                )}

                {/* Filters */}
                <div className="card border-0 shadow-sm mb-4">
                    <div className="card-body">

                        <div className="row g-3 align-items-end">

                            {/* Fiscal Year */}
                            <div className="col-lg-3 col-md-6">
                                <label className="form-label fw-semibold">
                                    Fiscal Year
                                </label>

                                <select
                                    className="form-select"
                                    value={fiscalYear}
                                    onChange={(e) =>
                                        setFiscalYear(e.target.value)
                                    }
                                >
                                    <option value="">
                                        All Fiscal Years
                                    </option>
                                    {fiscalYears.map((year) => (
                                        <option
                                            key={year.year}
                                            value={year.year}
                                        >
                                            {year.year}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Department */}
                            <div className="col-lg-3 col-md-6">
                                <label className="form-label fw-semibold">
                                    Department
                                </label>

                                <select
                                    className="form-select"
                                    value={departmentId}
                                    onChange={(e) =>
                                        setDepartmentId(e.target.value)
                                    }
                                >
                                    <option value="">
                                        All Departments
                                    </option>
                                    {departments.map((department) => (
                                        <option
                                            key={department.id}
                                            value={department.id}
                                        >
                                            {department.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Minimum Support */}
                            <div className="col-lg-2 col-md-6">
                                <label className="form-label fw-semibold">
                                    Min. Support
                                </label>

                                <select
                                    className="form-select"
                                    value={minSupport}
                                    onChange={(e) =>
                                        setMinSupport(Number(e.target.value))
                                    }
                                >
                                    <option value={0.1}>10%</option>
                                    <option value={0.2}>20%</option>
                                    <option value={0.3}>30%</option>
                                    <option value={0.4}>40%</option>
                                    <option value={0.5}>50%</option>
                                </select>
                            </div>

                            {/* Minimum Confidence */}
                            <div className="col-lg-2 col-md-6">
                                <label className="form-label fw-semibold">
                                    Min. Confidence
                                </label>

                                <select
                                    className="form-select"
                                    value={minConfidence}
                                    onChange={(e) =>
                                        setMinConfidence(Number(e.target.value))
                                    }
                                >
                                    <option value={0.3}>30%</option>
                                    <option value={0.4}>40%</option>
                                    <option value={0.5}>50%</option>
                                    <option value={0.6}>60%</option>
                                    <option value={0.7}>70%</option>
                                    <option value={0.8}>80%</option>
                                    <option value={0.9}>90%</option>
                                </select>
                            </div>

                            {/* Analyze */}
                            <div className="col-lg-2 col-md-12">
                                <button
                                    className="btn btn-danger w-100"
                                    onClick={fetchMarketBasket}
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm me-2" />
                                            Analyzing...
                                        </>
                                    ) : (
                                        "Analyze"
                                    )}
                                </button>
                            </div>

                        </div>

                    </div>
                </div>

                {data && data.transaction_count === 0 && (
                    <div className="alert alert-warning border-0 shadow-sm mb-4">

                        <div className="d-flex align-items-start gap-3">

                            <div className="fs-4">
                                ⚠️
                            </div>

                            <div>
                                <h6 className="fw-bold mb-1">
                                    No Procurement Transactions Found
                                </h6>

                                <p className="mb-0 text-muted">
                                    No Purchase Requests match the selected
                                    Fiscal Year and Department filters.
                                    Try selecting different filters.
                                </p>
                            </div>

                        </div>

                    </div>
                )}

                {/* Summary Cards */}
                <div className="row g-3 mb-4">

                    <div className="col-md-3">
                        <div className="card border-0 shadow-sm h-100">
                            <div className="card-body">
                                <small className="text-muted">
                                    Transactions
                                </small>

                                <h3 className="fw-bold mb-0">
                                    {data?.transaction_count ?? 0}
                                </h3>
                            </div>
                        </div>
                    </div>

                    <div className="col-md-3">
                        <div className="card border-0 shadow-sm h-100">
                            <div className="card-body">
                                <small className="text-muted">
                                    Unique Items
                                </small>

                                <h3 className="fw-bold mb-0">
                                    {data?.summary?.unique_items ?? 0}
                                </h3>
                            </div>
                        </div>
                    </div>

                    <div className="col-md-3">
                        <div className="card border-0 shadow-sm h-100">
                            <div className="card-body">
                                <small className="text-muted">
                                    Frequent Itemsets
                                </small>

                                <h3 className="fw-bold mb-0">
                                    {data?.summary?.frequent_itemsets ?? 0}
                                </h3>
                            </div>
                        </div>
                    </div>

                    <div className="col-md-3">
                        <div className="card border-0 shadow-sm h-100">
                            <div className="card-body">
                                <small className="text-muted">
                                    Association Rules
                                </small>

                                <h3 className="fw-bold mb-0">
                                    {data?.summary?.association_rules ?? 0}
                                </h3>
                            </div>
                        </div>
                    </div>

                </div>

                {/* Strongest Association */}
                <div className="card border-0 shadow-sm mb-4">

                    <div className="card-body">

                        <div className="mb-3">
                            <h5 className="fw-bold mb-1">
                                Top Procurement Association
                            </h5>

                            <small className="text-muted">
                                Highest-ranked association based on lift, support, and confidence
                            </small>
                        </div>

                        <div className="py-4">

                            {data?.summary?.strongest_rule ? (

                                <div className="text-center">

                                    {/* Association */}
                                    <div className="d-flex justify-content-center align-items-center gap-3 mb-4">

                                        <span className="badge bg-light text-dark fs-6 px-3 py-2">
                                            {data.summary.strongest_rule.antecedent.join(", ")}
                                        </span>

                                        <span className="fs-4 text-danger">
                                            →
                                        </span>

                                        <span className="badge bg-danger fs-6 px-3 py-2">
                                            {data.summary.strongest_rule.consequent.join(", ")}
                                        </span>

                                    </div>

                                    {/* Metrics */}
                                    <div className="row justify-content-center g-3">

                                        {/* Support */}
                                        <div className="col-md-3">
                                            <div className="border rounded-3 p-3 h-100">

                                                <small className="text-muted d-block mb-1">
                                                    Support
                                                </small>

                                                <strong className="fs-4 d-block">
                                                    {(
                                                        data.summary.strongest_rule.support * 100
                                                    ).toFixed(0)}%
                                                </strong>

                                                <small className="text-muted">
                                                    Transactions containing both items
                                                </small>

                                            </div>
                                        </div>

                                        {/* Confidence */}
                                        <div className="col-md-3">
                                            <div className="border rounded-3 p-3 h-100">

                                                <small className="text-muted d-block mb-1">
                                                    Confidence
                                                </small>

                                                <strong className="fs-4 d-block">
                                                    {(
                                                        data.summary.strongest_rule.confidence * 100
                                                    ).toFixed(0)}%
                                                </strong>

                                                <small className="text-muted">
                                                    Likelihood of the consequent when the antecedent occurs
                                                </small>

                                            </div>
                                        </div>

                                        {/* Lift */}
                                        <div className="col-md-3">
                                            <div className="border rounded-3 p-3 h-100">

                                                <small className="text-muted d-block mb-1">
                                                    Lift
                                                </small>

                                                <strong className="fs-4 d-block">
                                                    {data.summary.strongest_rule.lift.toFixed(2)}
                                                </strong>

                                                <small className="text-muted">
                                                    Strength of association
                                                </small>

                                            </div>
                                        </div>

                                    </div>

                                    <p className="text-muted mt-4 mb-0">
                                        This is the highest-ranked association identified from the selected procurement transactions.
                                    </p>

                                    <small className="text-muted">
                                        A higher lift indicates a stronger relationship between the
                                        items, while support shows how frequently the combination occurs.
                                        Confidence indicates how often the consequent appears when the
                                        antecedent is present.
                                    </small>

                                </div>

                            ) : (

                                <div className="text-center py-4">

                                    <h4 className="fw-bold">
                                        No analysis available
                                    </h4>

                                    <p className="text-muted mb-0">
                                        Run the analysis to see procurement associations.
                                    </p>

                                </div>

                            )}

                        </div>

                    </div>

                </div>

                {/* Procurement Insights */}
                {procurementInsight && (
                    <div className="card border-0 shadow-sm mb-4">

                        <div className="card-body">

                            <div className="mb-3">
                                <h5 className="fw-bold mb-1">
                                    Procurement Insights
                                </h5>

                                <small className="text-muted">
                                    Decision-support interpretation based on the
                                    strongest association rule.
                                </small>
                            </div>

                            <div className="border rounded-3 p-4">

                                <div className="d-flex align-items-start gap-3">

                                    <div
                                        className="rounded-circle bg-danger bg-opacity-10
                                   text-danger d-flex align-items-center
                                   justify-content-center"
                                        style={{
                                            width: "42px",
                                            height: "42px",
                                            flexShrink: 0
                                        }}
                                    >
                                        <i className="bi bi-lightbulb-fill"></i>
                                    </div>

                                    <div>

                                        <h6 className="fw-bold mb-2">
                                            {procurementInsight.title}
                                        </h6>

                                        <p className="text-muted mb-3">
                                            {procurementInsight.description}
                                        </p>

                                        <div className="bg-light rounded-3 p-3">

                                            <small className="text-muted d-block mb-1">
                                                Recommendation
                                            </small>

                                            <span className="fw-semibold">
                                                {procurementInsight.recommendation}
                                            </span>

                                        </div>

                                        <div className="mt-3">

                                            <small className="text-muted d-block mb-1">
                                                Suggested Action
                                            </small>

                                            <span className="badge bg-danger">
                                                {procurementInsight.action}
                                            </span>

                                        </div>

                                        <div className="d-flex flex-wrap gap-2 mt-3">

                                            <span className="badge bg-light text-dark border">
                                                Support: {(strongestRule.support * 100).toFixed(0)}%
                                            </span>

                                            <span className="badge bg-light text-dark border">
                                                Confidence: {(strongestRule.confidence * 100).toFixed(0)}%
                                            </span>

                                            <span className="badge bg-danger">
                                                Lift: {strongestRule.lift.toFixed(2)}
                                            </span>

                                        </div>

                                    </div>

                                </div>

                            </div>

                        </div>

                    </div>
                )}

                {/* Top Procurement Associations */}
                {topRules.length > 0 && (
                    <div className="card border-0 shadow-sm mb-4">

                        <div className="card-body">

                            <div className="mb-3">
                                <h5 className="fw-bold mb-1">
                                    Top Procurement Associations
                                </h5>

                                <small className="text-muted">
                                    Highest-ranked item relationships identified
                                    from the selected procurement transactions.
                                </small>
                            </div>

                            <div className="row g-3">

                                {topRules.map((rule, index) => {

                                    const recommendation = getRuleRecommendation(rule);
                                    const explanation = getRuleExplanation(rule);

                                    return (
                                        <div
                                            className="col-lg-4 col-md-6"
                                            key={index}
                                        >

                                            <div className="border rounded-3 p-3 h-100">
                                                <div className="d-flex justify-content-between align-items-center mb-3">
                                                    <span className="badge bg-light text-dark border">
                                                        #{index + 1}
                                                    </span>

                                                    <span className="badge bg-danger">
                                                        Lift {rule.lift.toFixed(2)}
                                                    </span>
                                                </div>

                                                <div className="d-flex align-items-center flex-wrap gap-2 mb-3">
                                                    {rule.antecedent.map((item) => (
                                                        <span
                                                            key={item}
                                                            className="badge bg-light text-dark border"
                                                        >
                                                            {item}
                                                        </span>
                                                    ))}

                                                    <span className="text-danger fw-bold">
                                                        →
                                                    </span>

                                                    {rule.consequent.map((item) => (
                                                        <span
                                                            key={item}
                                                            className="badge bg-danger"
                                                        >
                                                            {item}
                                                        </span>
                                                    ))}
                                                </div>

                                                <div className="row g-2">
                                                    <div className="col-6">
                                                        <small className="text-muted d-block">
                                                            Support
                                                        </small>

                                                        <strong>
                                                            {(rule.support * 100).toFixed(0)}%
                                                        </strong>
                                                    </div>

                                                    <div className="col-6">
                                                        <small className="text-muted d-block">
                                                            Confidence
                                                        </small>

                                                        <strong>
                                                            {(rule.confidence * 100).toFixed(0)}%
                                                        </strong>
                                                    </div>
                                                </div>

                                                <div className="bg-light rounded-3 p-3 mt-3">
                                                    <small className="text-muted d-block mb-1">
                                                        Procurement Recommendation
                                                    </small>

                                                    <strong className="d-block mb-1">
                                                        {recommendation.label}
                                                    </strong>

                                                    <small className="text-muted">
                                                        {recommendation.text}
                                                    </small>
                                                </div>

                                                <div className="mt-3">
                                                    <small className="text-muted d-block mb-1">
                                                        Why This Matters
                                                    </small>

                                                    <small className="text-muted">
                                                        {explanation}
                                                    </small>
                                                </div>

                                            </div>

                                        </div>
                                    )

                                })}

                            </div>

                        </div>

                    </div>
                )}

                {/* Association Rules */}
                <div className="card border-0 shadow-sm mb-4">

                    <div className="card-body">

                        <div className="mb-3">
                            <h5 className="fw-bold mb-1">
                                Association Rules
                            </h5>

                            <small className="text-muted">
                                Directional relationships identified from procurement transactions
                            </small>
                        </div>

                        <div className="d-flex flex-wrap gap-2 mb-3">

                            <span className="badge bg-light text-dark border">
                                Lift &gt; 1 = Positive Association
                            </span>

                            <span className="badge bg-light text-dark border">
                                Higher Lift = Stronger Association
                            </span>

                        </div>

                        <div className="table-responsive">

                            <table className="table align-middle">

                                <thead>
                                    <tr>
                                        <th>Antecedent</th>
                                        <th>Consequent</th>
                                        <th>Support</th>
                                        <th>Confidence</th>
                                        <th>Lift</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {data?.association_rules?.length > 0 ? (

                                        data.association_rules.map((rule, index) => (

                                            <tr key={index}>
                                                <td>
                                                    <div className="d-flex flex-wrap gap-1">
                                                        {rule.antecedent.map((item) => (
                                                            <span
                                                                key={item}
                                                                className="badge bg-light text-dark border"
                                                            >
                                                                {item}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </td>

                                                <td>
                                                    <div className="d-flex align-items-center gap-2">

                                                        <span className="text-danger fw-bold">
                                                            →
                                                        </span>

                                                        <div className="d-flex flex-wrap gap-1">
                                                            {rule.consequent.map((item) => (
                                                                <span
                                                                    key={item}
                                                                    className="badge bg-danger"
                                                                >
                                                                    {item}
                                                                </span>
                                                            ))}
                                                        </div>

                                                    </div>
                                                </td>

                                                <td>
                                                    <span className="fw-semibold">
                                                        {(rule.support * 100).toFixed(0)}%
                                                    </span>
                                                </td>

                                                <td>
                                                    <span className="fw-semibold">
                                                        {(rule.confidence * 100).toFixed(0)}%
                                                    </span>
                                                </td>

                                                <td>
                                                    <span className="badge bg-danger">
                                                        {rule.lift.toFixed(2)}
                                                    </span>
                                                </td>
                                            </tr>

                                        ))

                                    ) : (

                                        <tr>
                                            <td colSpan="5">
                                                <div className="text-center py-5">

                                                    <div className="mb-3">
                                                        <span className="fs-1">
                                                            📊
                                                        </span>
                                                    </div>

                                                    <h6 className="fw-bold mb-2">
                                                        No Association Rules Found
                                                    </h6>

                                                    <p className="text-muted mb-0">
                                                        There are not enough procurement transactions
                                                        matching the selected filters to generate
                                                        association rules.
                                                    </p>

                                                </div>
                                            </td>
                                        </tr>

                                    )}

                                </tbody>

                            </table>

                        </div>

                    </div>

                </div>

                {/* Frequent Itemsets */}
                <div className="card border-0 shadow-sm">

                    <div className="card-body">

                        <div className="mb-3">
                            <h5 className="fw-bold mb-1">
                                Frequent Itemsets
                            </h5>

                            <small className="text-muted">
                                Items or item combinations frequently
                                appearing in Purchase Requests
                            </small>
                        </div>

                        <div className="table-responsive">

                            <table className="table align-middle">

                                <thead>
                                    <tr>
                                        <th>Items</th>
                                        <th>Support</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {data?.frequent_itemsets?.length > 0 ? (

                                        data.frequent_itemsets.map((itemset, index) => (

                                            <tr key={index}>

                                                <td>
                                                    {itemset.items.join(", ")}
                                                </td>

                                                <td>
                                                    {(itemset.support * 100).toFixed(0)}%
                                                </td>

                                            </tr>

                                        ))

                                    ) : (

                                        <tr>
                                            <td colSpan="2">
                                                <div className="text-center py-5">

                                                    <div className="mb-3">
                                                        <span className="fs-1">
                                                            📦
                                                        </span>
                                                    </div>

                                                    <h6 className="fw-bold mb-2">
                                                        No Frequent Itemsets Found
                                                    </h6>

                                                    <p className="text-muted mb-0">
                                                        Try lowering the minimum support or
                                                        changing the selected filters.
                                                    </p>

                                                </div>
                                            </td>
                                        </tr>

                                    )}

                                </tbody>

                            </table>

                        </div>

                    </div>

                </div>

            </div>


        </ProcurementHeadLayout>
    );
};

export default MarketBasketAnalytics;