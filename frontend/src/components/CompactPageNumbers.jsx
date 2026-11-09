import React from "react";

/** Renders a compact set of page buttons inside an existing Bootstrap pagination list. */
export function getCompactPageItems(currentPage, totalPages, maxButtons = 7) {
    const pageCount = Math.max(0, Number(totalPages) || 0);
    if (pageCount === 0) return [];

    const current = Math.min(Math.max(1, Number(currentPage) || 1), pageCount);
    if (pageCount <= maxButtons) {
        return Array.from({ length: pageCount }, (_, index) => index + 1);
    }

    const innerCount = Math.max(1, maxButtons - 2);
    let start = Math.max(2, current - Math.floor(innerCount / 2));
    let end = Math.min(pageCount - 1, start + innerCount - 1);
    start = Math.max(2, end - innerCount + 1);

    const pages = [1];
    if (start > 2) pages.push("ellipsis-start");
    for (let page = start; page <= end; page += 1) pages.push(page);
    if (end < pageCount - 1) pages.push("ellipsis-end");
    pages.push(pageCount);
    return pages;
}

export default function CompactPageNumbers({ currentPage, totalPages, onPageChange, maxButtons = 7 }) {
    return getCompactPageItems(currentPage, totalPages, maxButtons).map((item) => (
        typeof item === "number" ? (
            <li className={`page-item ${Number(currentPage) === item ? "active" : ""}`} key={item}>
                <button
                    type="button"
                    className="page-link"
                    aria-current={Number(currentPage) === item ? "page" : undefined}
                    style={Number(currentPage) === item ? { backgroundColor: "var(--brand-primary)", borderColor: "var(--brand-primary)" } : undefined}
                    onClick={() => onPageChange(item)}
                >
                    {item}
                </button>
            </li>
        ) : (
            <li className="page-item disabled" key={item} aria-hidden="true">
                <span className="page-link">…</span>
            </li>
        )
    ));
}
