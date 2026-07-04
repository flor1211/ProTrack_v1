import {
    FolderClosed, Clock, Check, Eye, Trophy, FileBox,
    BarChart3, FileText, History, RefreshCw, ArrowLeft,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import SupplierLayout from "../../layouts/SupplierLayout";
import PageHeader from "../../components/supplier/SupplierPageHeader";

const quotation = {
    rfqNumber: "RFQ-2026-001",
    amount: "₱269,500.00",
    submittedOn: "Jun 20, 2026",
    documents: ["Technical_Proposal_v2.pdf", "Pricing_Schedule_Final.xlsx"],
};

const timeline = [
    { key: "submitted", label: "Submitted", date: "Jun 20, 2026 • 02:15 PM", description: "Initial proposal received and logged in the system.", icon: Check, state: "done" },
    { key: "under-review", label: "Under Review", date: "Jun 21, 2026 • 09:00 AM", description: "Committee members are performing technical and financial validation.", icon: Eye, state: "current", badge: "CURRENT STATE" },
    { key: "awarded", label: "Awarded", date: "Estimated: Jun 28, 2026", description: null, icon: Trophy, state: "upcoming" },
    { key: "purchase-order", label: "Purchase Order (PO)", date: "Pending award decision", description: null, icon: FileBox, state: "upcoming" },
];

const TimelineItem = ({ item, isLast }) => {
    const { label, date, description, icon: Icon, state, badge } = item;
    return (
        <li className={`ur-timeline__item ur-timeline__item--${state}`}>
            <span className="ur-timeline__marker"><Icon size={16} /></span>
            {!isLast && <span className="ur-timeline__line" />}
            <div className="ur-timeline__content">
                <div className="ur-timeline__heading">
                    <span className="ur-timeline__label">{label}</span>
                    {badge && <span className="ur-timeline__badge">{badge}</span>}
                </div>
                <p className="ur-timeline__date">{date}</p>
                {description && <p className="ur-timeline__desc">{description}</p>}
            </div>
        </li>
    );
};

const SummaryRow = ({ label, children }) => (
    <div className="ur-summary-row">
        <p className="ur-summary-label">{label}</p>
        <div>{children}</div>
    </div>
);

const UnderReview = () => {
    const navigate = useNavigate();
    return (
        <SupplierLayout>
            <div className="ur-page">
                {/* Page header with back button */}
                <div className="ur-page-header">
                    <button
                        type="button"
                        className="ur-back-btn"
                        aria-label="Go back"
                        onClick={() => navigate(-1)}
                    >
                        <ArrowLeft size={18} />
                    </button>
                    <PageHeader
                        title="Quotation Status"
                        subtitle="Your quotation is currently under review by the procurement officer"
                    />
                </div>

                <div className="ur-stack">
                    {/* Status banner */}
                    <div className="ur-card ur-banner">
                        <div className="ur-banner__content">
                            <span className="ur-banner__icon-wrap">
                                <FolderClosed size={18} />
                                <span className="ur-banner__icon-badge"><Clock size={10} /></span>
                            </span>
                            <div className="ur-banner__text-col">
                                <h3 className="ur-banner__title">Quotation Evaluation in Progress</h3>
                                <p className="ur-banner__text">
                                    Your quotation is currently being evaluated by the Procurement Office. We are reviewing technical specifications and pricing compliance.
                                </p>
                            </div>
                            <div className="ur-banner__meta-row">
                                <span className="ur-pill ur-pill--amber">UNDER REVIEW</span>
                                <span className="ur-updated"><RefreshCw size={14} />Updated Jun 21, 2026</span>
                            </div>
                        </div>
                    </div>

                    <div className="ur-grid">
                        <div className="ur-card">
                            <h4 className="ur-card__title"><BarChart3 size={16} />Quotation Summary</h4>
                            <SummaryRow label="RFQ Number"><p className="ur-summary-value">{quotation.rfqNumber}</p></SummaryRow>
                            <SummaryRow label="Quotation Amount"><p className="ur-summary-value ur-summary-value--amount">{quotation.amount}</p></SummaryRow>
                            <SummaryRow label="Submitted On"><p className="ur-summary-value">{quotation.submittedOn}</p></SummaryRow>
                            <div className="ur-docs-box">
                                <p className="ur-docs-box__title"><FileText size={14} />Documents</p>
                                <ul className="ur-docs-list">{quotation.documents.map((doc) => <li key={doc}>{doc}</li>)}</ul>
                            </div>
                            <button type="button" className="ur-btn ur-btn--primary" onClick={() => navigate("/supplier/quotations")}>
                                <Eye size={16} />Back to My Quotations
                            </button>
                        </div>

                        <div className="ur-card">
                            <div className="ur-card__header">
                                <h4 className="ur-card__title"><History size={16} />Process Timeline</h4>
                                <button type="button" className="ur-link-btn">Tracking History</button>
                            </div>
                            <ol className="ur-timeline">
                                {timeline.map((item, index) => (
                                    <TimelineItem key={item.key} item={item} isLast={index === timeline.length - 1} />
                                ))}
                            </ol>
                        </div>
                    </div>
                </div>
            </div>

            <style>{`
                .ur-page { --maroon: #7a1f2b; --maroon-dark: #5c1620; --maroon-soft-bg: #fdeceb; --border: #e7e2dc; --text: #2b2622; --text-soft: #7a736a; --text-faint: #b3aca4; --amber-bg: #fdf0d5; --amber-text: #92660a; --amber-icon-bg: #fbe3ae; --amber-icon: #c9881a; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: var(--text); width: 100%; max-width: 100%; box-sizing: border-box; overflow-x: hidden; }
                .ur-page * { box-sizing: border-box; min-width: 0; }
                .ur-page-header { display: flex; align-items: flex-start; gap: 14px; margin-bottom: 4px; }
                .ur-back-btn { display: flex; align-items: center; justify-content: center; width: 38px; height: 38px; flex-shrink: 0; margin-top: 4px; background: #fff; border: 1px solid var(--border); border-radius: 8px; color: var(--maroon); cursor: pointer; transition: background 0.15s ease, transform 0.1s ease; }
                .ur-back-btn:hover { background: #f5f3f0; }
                .ur-back-btn:active { transform: translateY(1px); }
                .ur-stack { display: flex; flex-direction: column; gap: 24px; margin-top: -10px; width: 100%; max-width: 100%; }
                .ur-card { background: #fff; border: 1px solid var(--border); border-radius: 12px; padding: 24px; width: 100%; box-sizing: border-box; position: relative; }
                .ur-card__header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; }
                .ur-card__title { display: flex; align-items: center; gap: 8px; font-size: 15px; font-weight: 700; color: var(--maroon); margin: 0 0 4px; }
                .ur-banner { overflow: hidden; background: #ffffff; padding: 18px 24px; }
                .ur-banner__content { position: relative; display: flex; align-items: center; gap: 14px; }
                .ur-banner__text-col { flex: 1; min-width: 0; }
                .ur-banner__icon-wrap { position: relative; flex-shrink: 0; width: 40px; height: 40px; border-radius: 10px; background: var(--amber-icon-bg); display: flex; align-items: center; justify-content: center; color: var(--amber-icon); }
                .ur-banner__icon-badge { position: absolute; bottom: -3px; right: -3px; width: 16px; height: 16px; border-radius: 50%; background: #e0a528; color: #fff; display: flex; align-items: center; justify-content: center; }
                .ur-banner__meta-row { display: flex; flex-direction: column; align-items: flex-end; gap: 6px; flex-shrink: 0; }
                .ur-banner__title { font-size: 19px; font-weight: 700; margin: 0; color: var(--text); }
                .ur-banner__text { margin: 6px 0 0; font-size: 14px; color: var(--text-soft); max-width: none; word-break: break-word; }
                .ur-updated { display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--text-faint); white-space: nowrap; }
                @media (max-width: 640px) { .ur-banner__content { flex-direction: column; } .ur-banner__meta-row { align-items: flex-start; flex-direction: row; } }
                .ur-pill { border-radius: 999px; padding: 4px 12px; font-size: 11px; font-weight: 700; letter-spacing: 0.03em; }
                .ur-pill--amber { background: var(--amber-bg); color: var(--amber-text); }
                .ur-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; align-items: start; }
                @media (max-width: 900px) { .ur-grid { grid-template-columns: 1fr; } }
                .ur-summary-row { display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #f3f1ee; padding: 12px 0; }
                .ur-summary-label { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.03em; color: var(--text-faint); }
                .ur-summary-value { font-weight: 600; margin: 0; color: var(--text); }
                .ur-summary-value--amount { font-size: 20px; font-weight: 800; color: var(--maroon); }
                .ur-docs-box { margin-top: 12px; background: #f9f8f6; border-radius: 10px; padding: 12px 14px; }
                .ur-docs-box__title { display: flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 700; color: var(--text-soft); margin: 0 0 8px; }
                .ur-docs-list { list-style: disc; margin: 0; padding-left: 18px; font-size: 12px; color: var(--text-soft); display: flex; flex-direction: column; gap: 4px; }
                .ur-btn { margin-top: 16px; width: 100%; display: flex; align-items: center; justify-content: center; gap: 8px; border-radius: 8px; padding: 8px 10px; font-size: 13px; font-weight: 600; border: none; cursor: pointer; transition: background 0.15s ease, transform 0.1s ease; min-height: 36px; }
                .ur-btn:active { transform: translateY(1px); }
                .ur-btn--primary { background: var(--maroon); color: #fff; }
                .ur-btn--primary:hover { background: var(--maroon-dark); }
                .ur-link-btn { background: none; border: none; cursor: pointer; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.03em; color: var(--text-faint); }
                .ur-link-btn:hover { color: var(--text-soft); }
                .ur-timeline { list-style: none; margin: 0; padding: 0; }
                .ur-timeline__item { position: relative; display: flex; gap: 14px; padding-bottom: 28px; }
                .ur-timeline__item:last-child { padding-bottom: 0; }
                .ur-timeline__marker { position: relative; z-index: 1; flex-shrink: 0; width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 2px solid var(--border); background: #fff; color: var(--text-faint); }
                .ur-timeline__item--done .ur-timeline__marker { border-color: var(--maroon); background: var(--maroon); color: #fff; }
                .ur-timeline__item--current .ur-timeline__marker { border-color: var(--maroon); background: #fff; color: var(--maroon); }
                .ur-timeline__line { position: absolute; left: 19px; top: 40px; bottom: 0; width: 2px; background: var(--border); }
                .ur-timeline__item--done .ur-timeline__line { background: var(--maroon); }
                .ur-timeline__content { padding-top: 6px; }
                .ur-timeline__heading { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
                .ur-timeline__label { font-size: 14px; font-weight: 700; color: var(--text-faint); }
                .ur-timeline__item--done .ur-timeline__label { color: var(--text); }
                .ur-timeline__item--current .ur-timeline__label { color: var(--maroon); }
                .ur-timeline__badge { background: var(--maroon-soft-bg); color: var(--maroon); border-radius: 999px; padding: 2px 8px; font-size: 10px; font-weight: 700; letter-spacing: 0.03em; }
                .ur-timeline__date { font-size: 12px; color: var(--text-faint); margin: 4px 0 0; }
                .ur-timeline__item--done .ur-timeline__date, .ur-timeline__item--current .ur-timeline__date { color: var(--text-soft); }
                .ur-timeline__desc { font-size: 13px; font-style: italic; color: var(--text-faint); margin: 4px 0 0; }
            `}</style>
        </SupplierLayout>
    );
};

export default UnderReview;