import { X, RefreshCw, FileText, Activity, Check, Eye, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import SupplierLayout from "../../layouts/SupplierLayout";
import PageHeader from "../../components/supplier/SupplierPageHeader";

const quotation = {
    referenceNumber: "RFQ-2026-003",
    projectName: "Janitorial Supplies",
    totalAmount: "₱134,400.00",
    submissionDate: "June 10, 2026",
    feedback: "The committee noted that while your proposal was technically sound, the offered unit pricing exceeded the approved budget ceiling for this procurement.",
};

const history = [
    { key: "submitted", label: "Submitted", date: "Jun 10, 2026 — 09:00 AM", icon: Check, state: "done" },
    { key: "under-review", label: "Under Review", date: "Jun 11, 2026 — 08:45 AM", icon: Check, state: "done" },
    { key: "not-awarded", label: "Not Awarded", date: "Jun 18, 2026 — 02:30 PM", icon: null, state: "current" },
];

const HistoryItem = ({ item, isLast }) => {
    const { label, date, icon: Icon, state } = item;
    return (
        <li className={`na-timeline__item na-timeline__item--${state}`}>
            <span className="na-timeline__marker">
                {Icon ? <Icon size={14} /> : <span className="na-timeline__dot" />}
            </span>
            {!isLast && <span className="na-timeline__line" />}
            <div className="na-timeline__content">
                <span className="na-timeline__label">{label}</span>
                <p className="na-timeline__date">{date}</p>
            </div>
        </li>
    );
};

const SummaryCell = ({ label, children }) => (
    <div className="na-summary-cell">
        <p className="na-summary-label">{label}</p>
        {children}
    </div>
);

const NotAwarded = () => {
    const navigate = useNavigate();
    return (
        <SupplierLayout>
            <div className="na-page">
                <div className="na-page-header">
                    <button
                        type="button"
                        className="na-back-btn"
                        aria-label="Go back"
                        onClick={() => navigate(-1)}
                    >
                        <ArrowLeft size={18} />
                    </button>
                    <PageHeader
                        title="Quotation Status"
                        subtitle="Your quotation was reviewed but was not selected for this requirement"
                    />
                </div>

                <div className="na-stack">
                    <div className="na-card na-banner">
                        <div className="na-banner__content">
                            <span className="na-banner__icon-wrap"><X size={18} strokeWidth={3} /></span>
                            <div className="na-banner__text-col">
                                <h3 className="na-banner__title">Quotation Not Awarded</h3>
                                <p className="na-banner__text">
                                    Thank you for participating. After careful evaluation, your quotation was not selected for this particular requirement.
                                </p>
                            </div>
                            <div className="na-banner__meta-row">
                                <span className="na-pill na-pill--maroon">NOT AWARDED</span>
                                <span className="na-updated"><RefreshCw size={14} />Updated Jun 18, 2026</span>
                            </div>
                        </div>
                    </div>

                    <div className="na-grid">
                        <div className="na-card">
                            <h4 className="na-card__title"><FileText size={16} />Quotation Summary</h4>
                            <div className="na-summary-grid">
                                <SummaryCell label="Reference Number"><p className="na-summary-value">{quotation.referenceNumber}</p></SummaryCell>
                                <SummaryCell label="Project Name"><p className="na-summary-value">{quotation.projectName}</p></SummaryCell>
                                <SummaryCell label="Total Amount Submitted"><p className="na-summary-value na-summary-value--amount">{quotation.totalAmount}</p></SummaryCell>
                                <SummaryCell label="Submission Date"><p className="na-summary-value">{quotation.submissionDate}</p></SummaryCell>
                            </div>
                            <p className="na-feedback"><em>Feedback: {quotation.feedback}</em></p>
                            <button type="button" className="na-btn na-btn--primary" onClick={() => navigate(-1)}>
                                <Eye size={16} />View Reasons for Non-Award
                            </button>
                        </div>

                        <div className="na-card">
                            <h4 className="na-card__title"><Activity size={16} />Status History</h4>
                            <ol className="na-timeline">
                                {history.map((item, index) => (
                                    <HistoryItem key={item.key} item={item} isLast={index === history.length - 1} />
                                ))}
                            </ol>
                        </div>
                    </div>
                </div>
            </div>

            <style>{`
                .na-page { --maroon: #7a1f2b; --maroon-dark: #5c1620; --border: #e7e2dc; --text: #2b2622; --text-soft: #7a736a; --text-faint: #b3aca4; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: var(--text); width: 100%; max-width: 100%; box-sizing: border-box; overflow-x: hidden; }
                .na-page * { box-sizing: border-box; min-width: 0; }
                .na-page-header { display: flex; align-items: flex-start; gap: 14px; margin-bottom: 4px; }
                .na-back-btn { display: flex; align-items: center; justify-content: center; width: 38px; height: 38px; flex-shrink: 0; margin-top: 4px; background: #fff; border: 1px solid var(--border); border-radius: 8px; color: var(--maroon); cursor: pointer; transition: background 0.15s ease, transform 0.1s ease; }
                .na-back-btn:hover { background: #f5f3f0; }
                .na-back-btn:active { transform: translateY(1px); }
                .na-stack { display: flex; flex-direction: column; gap: 24px; margin-top: -10px; width: 100%; max-width: 100%; }
                .na-card { background: #fff; border: 1px solid var(--border); border-radius: 12px; padding: 24px; width: 100%; box-sizing: border-box; position: relative; }
                .na-card__title { display: flex; align-items: center; gap: 8px; font-size: 15px; font-weight: 700; color: var(--maroon); margin: 0 0 20px; }
                .na-banner { overflow: hidden; background: #ffffff; padding: 18px 24px; }
                .na-banner__content { position: relative; display: flex; align-items: center; gap: 14px; }
                .na-banner__text-col { flex: 1; min-width: 0; }
                .na-banner__icon-wrap { flex-shrink: 0; width: 40px; height: 40px; border-radius: 10px; background: var(--maroon); color: #fff; display: flex; align-items: center; justify-content: center; }
                .na-banner__meta-row { display: flex; flex-direction: column; align-items: flex-end; gap: 6px; flex-shrink: 0; }
                .na-banner__title { font-size: 19px; font-weight: 700; margin: 0; color: var(--text); }
                .na-banner__text { margin: 6px 0 0; font-size: 14px; color: var(--text-soft); max-width: none; word-break: break-word; }
                .na-updated { display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--text-faint); white-space: nowrap; }
                @media (max-width: 640px) { .na-banner__content { flex-direction: column; } .na-banner__meta-row { align-items: flex-start; flex-direction: row; } }
                .na-pill { display: inline-flex; align-items: center; gap: 4px; border-radius: 999px; padding: 4px 12px; font-size: 11px; font-weight: 700; letter-spacing: 0.03em; white-space: nowrap; }
                .na-pill--maroon { background: var(--maroon); color: #fff; }
                .na-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; align-items: start; }
                @media (max-width: 900px) { .na-grid { grid-template-columns: 1fr; } }
                .na-summary-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 18px 24px; padding-bottom: 18px; margin-bottom: 16px; border-bottom: 1px solid #f3f1ee; }
                .na-summary-cell { min-width: 0; }
                .na-summary-label { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.03em; color: var(--text-faint); margin: 0 0 6px; }
                .na-summary-value { font-weight: 600; margin: 0; color: var(--text); line-height: 1.4; word-break: break-word; }
                .na-summary-value--amount { font-size: 20px; font-weight: 800; color: var(--maroon); }
                .na-feedback { font-size: 13px; color: var(--text-soft); line-height: 1.6; margin: 0 0 20px; word-break: break-word; }
                .na-btn { width: 100%; display: flex; align-items: center; justify-content: center; gap: 8px; border-radius: 8px; padding: 8px 10px; font-size: 13px; font-weight: 600; border: none; cursor: pointer; transition: background 0.15s ease, transform 0.1s ease; min-height: 36px; }
                .na-btn:active { transform: translateY(1px); }
                .na-btn--primary { background: var(--maroon); color: #fff; }
                .na-btn--primary:hover { background: var(--maroon-dark); }
                .na-timeline { list-style: none; margin: 0; padding: 0; }
                .na-timeline__item { position: relative; display: flex; gap: 14px; padding-bottom: 28px; }
                .na-timeline__item:last-child { padding-bottom: 0; }
                .na-timeline__marker { position: relative; z-index: 1; flex-shrink: 0; width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 2px solid var(--border); background: #fff; color: var(--text-faint); }
                .na-timeline__item--done .na-timeline__marker { border-color: var(--maroon); background: var(--maroon); color: #fff; }
                .na-timeline__item--current .na-timeline__marker { border-color: var(--maroon); background: #fff; color: var(--maroon); }
                .na-timeline__dot { width: 8px; height: 8px; border-radius: 50%; background: var(--maroon); }
                .na-timeline__line { position: absolute; left: 13px; top: 28px; bottom: 0; width: 2px; background: var(--maroon); }
                .na-timeline__content { padding-top: 3px; }
                .na-timeline__label { font-size: 15px; font-weight: 700; color: var(--text-faint); }
                .na-timeline__item--done .na-timeline__label { color: var(--text); }
                .na-timeline__item--current .na-timeline__label { color: var(--text); }
                .na-timeline__date { font-size: 13px; color: var(--text-faint); margin: 4px 0 0; }
                .na-timeline__item--done .na-timeline__date, .na-timeline__item--current .na-timeline__date { color: var(--text-soft); }
            `}</style>
        </SupplierLayout>
    );
};

export default NotAwarded;