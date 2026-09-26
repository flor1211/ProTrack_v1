import { useEffect, useState } from "react";
import SuperAdminLayout from "../../layouts/SuperAdminLayout";

import ProcurementCategoryModal from "../../components/superadmin/modals/ProcurementCategoryModal";
import ProcurementKnowledgeModal from "../../components/superadmin/modals/ProcurementKnowledgeModal";

import {
    BookOpen,
    Plus,
    Pencil,
    Search,
    Filter,
    RotateCcw,
} from "lucide-react";

import {
    getKnowledgeBase,
    createKnowledgeBase,
    updateKnowledgeBase,
    getProcurementCategories,
    createProcurementCategory,
    updateProcurementCategory,
} from "../../services/superadminService";


const CRIMSON = "#22167a";
const CRIMSON_DARK = "#10205e";
const CRIMSON_LIGHT = "#FBE8EC";
const BORDER = "#E8E1DF";
const MUTED = "#77706D";
const INK = "#232229";
const WHITE = "#FFFFFF";

const fontFamily =
    "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";


const SuperAdminSettings = () => {

    /* =====================================================
       KNOWLEDGE BASE STATE
    ====================================================== */

    const [knowledge, setKnowledge] = useState([]);
    const [knowledgeLoading, setKnowledgeLoading] = useState(true);
    const [knowledgeError, setKnowledgeError] = useState("");

    const [showKnowledgeModal, setShowKnowledgeModal] = useState(false);
    const [editingKnowledge, setEditingKnowledge] = useState(null);


    /* =====================================================
       PROCUREMENT CATEGORY STATE
    ====================================================== */

    const [procurementCategories, setProcurementCategories] = useState([]);
    const [procurementCategoriesLoading, setProcurementCategoriesLoading] =
        useState(true);
    const [procurementCategoriesError, setProcurementCategoriesError] =
        useState("");

    const [showCategoryModal, setShowCategoryModal] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);

    const [searchTerm, setSearchTerm] = useState("");
    const [knowledgeTypeFilter, setKnowledgeTypeFilter] = useState("");
    const [activeFilter, setActiveFilter] = useState("");


    const loadKnowledge = async () => {
        try {
            setKnowledgeLoading(true);
            setKnowledgeError("");

            const params = {};

            if (knowledgeTypeFilter) {
                params.knowledge_type = knowledgeTypeFilter;
            }

            if (activeFilter !== "") {
                params.active = activeFilter;
            }

            if (searchTerm.trim()) {
                params.search = searchTerm.trim();
            }

            const response = await getKnowledgeBase(params);

            if (response?.success) {
                setKnowledge(response.data || []);
            } else {
                setKnowledge([]);
                setKnowledgeError(
                    response?.message ||
                    "Failed to load procurement knowledge base."
                );
            }

        } catch (error) {

            console.error("Error loading knowledge base:", error);

            setKnowledge([]);

            setKnowledgeError(
                error?.response?.data?.message ||
                error?.message ||
                "Failed to load procurement knowledge base."
            );

        } finally {
            setKnowledgeLoading(false);
        }
    };


    const loadProcurementCategories = async () => {

        try {
            setProcurementCategoriesLoading(true);
            setProcurementCategoriesError("");
            const response = await getProcurementCategories();

            if (response?.success) {
                setProcurementCategories(
                    response.data || []
                );
            } else {
                setProcurementCategories([]);
                setProcurementCategoriesError(
                    response?.message ||
                    "Failed to load procurement categories."
                );
            }
        } catch (error) {
            console.error(
                "Error loading procurement categories:",
                error
            );
            setProcurementCategories([]);
            setProcurementCategoriesError(
                error?.response?.data?.message ||
                error?.message ||
                "Failed to load procurement categories."
            );
        } finally {
            setProcurementCategoriesLoading(false);
        }
    };


    useEffect(() => {
        loadKnowledge();
        loadProcurementCategories();
    }, []);

    const handleKnowledgeSave = async (formData) => {

        try {

            let response;

            if (editingKnowledge) {

                response = await updateKnowledgeBase(
                    editingKnowledge.id,
                    formData
                );

            } else {

                response = await createKnowledgeBase(
                    formData
                );

            }

            if (!response?.success) {

                throw new Error(
                    response?.message ||
                    "Failed to save knowledge base record."
                );

            }

            setShowKnowledgeModal(false);
            setEditingKnowledge(null);

            await loadKnowledge();

        } catch (error) {

            console.error(
                "Error saving knowledge base:",
                error
            );

            throw error;
        }
    };

    const handleAddKnowledge = () => {
        setEditingKnowledge(null);
        setShowKnowledgeModal(true);
    };

    const handleEditKnowledge = (record) => {
        setEditingKnowledge(record);
        setShowKnowledgeModal(true);
    };

    const handleCloseModal = () => {

        setShowKnowledgeModal(false);
        setEditingKnowledge(null);

    };

    const handleCategorySave = async (formData) => {
        try {
            let response;
            if (editingCategory) {
                response = await updateProcurementCategory(
                    editingCategory.id,
                    formData
                );
            } else {
                response = await createProcurementCategory(
                    formData
                );
            }

            if (!response?.success) {
                throw new Error(
                    response?.message ||
                    "Failed to save procurement category."
                );
            }

            setShowCategoryModal(false);
            setEditingCategory(null);

            await loadProcurementCategories();

        } catch (error) {

            console.error(
                "Error saving procurement category:",
                error
            );

            throw error;
        }
    };

    const handleAddCategory = () => {

        setEditingCategory(null);
        setShowCategoryModal(true);

    };

    const handleEditCategory = (category) => {
        setEditingCategory(category);
        setShowCategoryModal(true);
    };

    const handleCloseCategoryModal = () => {
        setShowCategoryModal(false);
        setEditingCategory(null);
    };

    const handleResetFilters = async () => {

        setSearchTerm("");
        setKnowledgeTypeFilter("");
        setActiveFilter("");

        try {

            setKnowledgeLoading(true);
            setKnowledgeError("");

            const response = await getKnowledgeBase();

            if (response?.success) {

                setKnowledge(response.data || []);

            } else {

                setKnowledge([]);

                setKnowledgeError(
                    response?.message ||
                    "Failed to reset knowledge base filters."
                );
            }

        } catch (error) {

            console.error(
                "Error resetting filters:",
                error
            );

            setKnowledgeError(
                error?.response?.data?.message ||
                error?.message ||
                "Failed to reset filters."
            );

        } finally {

            setKnowledgeLoading(false);

        }
    };

    const handleSearch = (event) => {

        if (event.key === "Enter") {
            loadKnowledge();
        }

    };

    const formatValue = (value) => {
        if (
            value === null ||
            value === undefined ||
            value === ""
        ) {
            return "-";
        }
        return String(value)
            .replace(/_/g, " ")
            .replace(/\b\w/g, (letter) =>
                letter.toUpperCase()
            );
    };


    const getKnowledgeTypeClass = (type) => {
        switch (type) {
            case "CATEGORY":
                return "type-category";
            case "METHOD":
                return "type-method";
            case "THRESHOLD":
                return "type-threshold";
            case "DOCUMENT":
                return "type-document";
            case "RULE":
                return "type-rule";
            case "DEFINITION":
                return "type-definition";
            default:
                return "type-default";
        }
    };


    const getStatusClass = (active) => {

        return active
            ? "status-active"
            : "status-inactive";

    };

    return (
        <SuperAdminLayout>

            <div
                className="knowledge-base-page"
                style={{ fontFamily }}
            >

                <div className="page-header">

                    <div className="page-header-left">

                        <div>

                            <h1>
                                SuperAdmin Settings
                            </h1>

                            <p>
                                Manage global procurement categories
                                and the knowledge used by ProTrack AI.
                            </p>

                        </div>

                    </div>


                    <button
                        type="button"
                        className="add-knowledge-button"
                        onClick={handleAddKnowledge}
                    >
                        <Plus size={18} />

                        Add Knowledge
                    </button>

                </div>

                <div className="knowledge-card">

                    <div className="knowledge-card-header">

                        <div>

                            <h2>
                                Procurement Knowledge Base
                            </h2>

                            <p>
                                Manage procurement rules,
                                definitions, thresholds, methods,
                                and other knowledge used by ProTrack AI.
                            </p>

                        </div>


                        <div className="record-count">

                            <span>
                                {knowledge.length}
                            </span>

                            {knowledge.length === 1
                                ? " Record"
                                : " Records"}

                        </div>

                    </div>


                    {/* FILTERS */}

                    <div className="filter-container">

                        {/* SEARCH */}

                        <div className="search-wrapper">

                            <Search
                                size={18}
                                className="search-icon"
                            />

                            <input
                                type="text"
                                placeholder="Search title, content, or source..."
                                value={searchTerm}
                                onChange={(event) =>
                                    setSearchTerm(
                                        event.target.value
                                    )
                                }
                                onKeyDown={handleSearch}
                            />

                        </div>


                        {/* KNOWLEDGE TYPE */}

                        <div className="filter-wrapper">

                            <Filter
                                size={16}
                                className="filter-icon"
                            />

                            <select
                                value={knowledgeTypeFilter}
                                onChange={(event) => {
                                    setKnowledgeTypeFilter(
                                        event.target.value
                                    );
                                }}
                            >

                                <option value="">
                                    All Types
                                </option>

                                <option value="CATEGORY">
                                    Category
                                </option>

                                <option value="METHOD">
                                    Method
                                </option>

                                <option value="THRESHOLD">
                                    Threshold
                                </option>

                                <option value="DOCUMENT">
                                    Required Document
                                </option>

                                <option value="RULE">
                                    Rule
                                </option>

                                <option value="DEFINITION">
                                    Definition
                                </option>

                            </select>

                        </div>


                        {/* ACTIVE STATUS */}

                        <div className="filter-wrapper">

                            <select
                                value={activeFilter}
                                onChange={(event) =>
                                    setActiveFilter(
                                        event.target.value
                                    )
                                }
                            >

                                <option value="">
                                    All Status
                                </option>

                                <option value="true">
                                    Active
                                </option>

                                <option value="false">
                                    Inactive
                                </option>

                            </select>

                        </div>


                        {/* APPLY */}

                        <button
                            type="button"
                            className="apply-filter-button"
                            onClick={loadKnowledge}
                        >
                            Apply
                        </button>


                        {/* RESET */}

                        <button
                            type="button"
                            className="reset-filter-button"
                            onClick={handleResetFilters}
                            title="Reset filters"
                        >
                            <RotateCcw size={17} />
                        </button>

                    </div>


                    {/* ERROR */}

                    {knowledgeError && (

                        <div className="error-message">

                            <strong>
                                Error:
                            </strong>

                            <span>
                                {knowledgeError}
                            </span>

                        </div>

                    )}


                    {/* KNOWLEDGE TABLE */}

                    <div className="table-container">

                        <table className="knowledge-table">

                            <thead>

                                <tr>

                                    <th>
                                        Title
                                    </th>

                                    <th>
                                        Type
                                    </th>

                                    <th>
                                        Content
                                    </th>

                                    <th>
                                        Source Reference
                                    </th>

                                    <th>
                                        Status
                                    </th>

                                    <th className="action-header">
                                        Action
                                    </th>

                                </tr>

                            </thead>


                            <tbody>

                                {knowledgeLoading ? (

                                    <tr>

                                        <td
                                            colSpan="6"
                                            className="loading-cell"
                                        >

                                            <div className="loading-container">

                                                <div className="loading-spinner"></div>

                                                <span>
                                                    Loading knowledge base...
                                                </span>

                                            </div>

                                        </td>

                                    </tr>

                                ) : knowledge.length === 0 ? (

                                    <tr>

                                        <td
                                            colSpan="6"
                                            className="empty-cell"
                                        >

                                            <div className="empty-container">

                                                <div className="empty-icon">

                                                    <BookOpen
                                                        size={28}
                                                    />

                                                </div>

                                                <h3>
                                                    No Knowledge Records
                                                </h3>

                                                <p>
                                                    No procurement knowledge
                                                    records were found.
                                                </p>

                                                <button
                                                    type="button"
                                                    onClick={
                                                        handleAddKnowledge
                                                    }
                                                >

                                                    <Plus size={17} />

                                                    Add Knowledge

                                                </button>

                                            </div>

                                        </td>

                                    </tr>

                                ) : (

                                    knowledge.map((record) => (

                                        <tr key={record.id}>

                                            {/* TITLE */}

                                            <td>

                                                <div className="title-cell">

                                                    <div className="title-icon">

                                                        <BookOpen
                                                            size={17}
                                                        />

                                                    </div>

                                                    <div>

                                                        <div className="knowledge-title">

                                                            {record.title}

                                                        </div>

                                                        <div className="knowledge-id">

                                                            ID: {record.id}

                                                        </div>

                                                    </div>

                                                </div>

                                            </td>


                                            {/* TYPE */}

                                            <td>

                                                <span
                                                    className={`type-badge ${getKnowledgeTypeClass(
                                                        record.knowledge_type
                                                    )}`}
                                                >

                                                    {record.knowledge_type_display ||
                                                        formatValue(
                                                            record.knowledge_type
                                                        )}

                                                </span>

                                            </td>


                                            {/* CONTENT */}

                                            <td>

                                                <div
                                                    className="content-preview"
                                                    title={record.content}
                                                >

                                                    {record.content || "—"}

                                                </div>

                                            </td>


                                            {/* SOURCE */}

                                            <td>

                                                {record.source_reference ? (

                                                    <div
                                                        className="source-reference"
                                                        title={
                                                            record.source_reference
                                                        }
                                                    >

                                                        {
                                                            record.source_reference
                                                        }

                                                    </div>

                                                ) : (

                                                    <span className="muted-text">
                                                        —
                                                    </span>

                                                )}

                                            </td>


                                            {/* STATUS */}

                                            <td>

                                                <span
                                                    className={`status-badge ${getStatusClass(
                                                        record.active
                                                    )}`}
                                                >

                                                    <span className="status-dot"></span>

                                                    {record.active
                                                        ? "Active"
                                                        : "Inactive"}

                                                </span>

                                            </td>


                                            {/* ACTION */}

                                            <td className="action-cell">

                                                <button
                                                    type="button"
                                                    className="edit-button"
                                                    onClick={() =>
                                                        handleEditKnowledge(
                                                            record
                                                        )
                                                    }
                                                    title="Edit knowledge"
                                                >

                                                    <Pencil
                                                        size={16}
                                                    />

                                                    <span>
                                                        Edit
                                                    </span>

                                                </button>

                                            </td>

                                        </tr>

                                    ))

                                )}

                            </tbody>

                        </table>

                    </div>

                </div>

                <div className="knowledge-card procurement-category-card">

                    <div className="knowledge-card-header">

                        <div>

                            <h2>
                                Procurement Categories
                            </h2>

                            <p>
                                Manage the global procurement categories
                                used across all tenants.
                            </p>

                        </div>


                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "12px",
                            }}
                        >

                            <div className="record-count">

                                <span>
                                    {procurementCategories.length}
                                </span>

                                {procurementCategories.length === 1
                                    ? " Category"
                                    : " Categories"}

                            </div>


                            <button
                                type="button"
                                className="add-knowledge-button"
                                onClick={handleAddCategory}
                            >

                                <Plus size={18} />

                                Add Category

                            </button>

                        </div>

                    </div>


                    {/* CATEGORY ERROR */}

                    {procurementCategoriesError && (

                        <div className="error-message">

                            <strong>
                                Error:
                            </strong>

                            <span>
                                {procurementCategoriesError}
                            </span>

                        </div>

                    )}


                    {/* CATEGORY TABLE */}

                    <div className="table-container">

                        <table className="knowledge-table">

                            <thead>

                                <tr>

                                    <th>
                                        Name
                                    </th>

                                    <th>
                                        Description
                                    </th>

                                    <th>
                                        Status
                                    </th>

                                    <th className="action-header">
                                        Action
                                    </th>

                                </tr>

                            </thead>


                            <tbody>

                                {procurementCategoriesLoading ? (

                                    <tr>

                                        <td
                                            colSpan="4"
                                            className="loading-cell"
                                        >

                                            <div className="loading-container">

                                                <div className="loading-spinner"></div>

                                                <span>
                                                    Loading procurement categories...
                                                </span>

                                            </div>

                                        </td>

                                    </tr>

                                ) : procurementCategories.length === 0 ? (

                                    <tr>

                                        <td
                                            colSpan="4"
                                            className="empty-cell"
                                        >

                                            <div className="empty-container">

                                                <div className="empty-icon">

                                                    <BookOpen
                                                        size={28}
                                                    />

                                                </div>

                                                <h3>
                                                    No Procurement Categories
                                                </h3>

                                                <p>
                                                    No procurement categories
                                                    were found.
                                                </p>

                                                <button
                                                    type="button"
                                                    onClick={
                                                        handleAddCategory
                                                    }
                                                >

                                                    <Plus size={17} />

                                                    Add Category

                                                </button>

                                            </div>

                                        </td>

                                    </tr>

                                ) : (

                                    procurementCategories.map(
                                        (category) => (

                                            <tr key={category.id}>

                                                {/* NAME */}

                                                <td>

                                                    <div className="title-cell">

                                                        <div className="title-icon">

                                                            <BookOpen
                                                                size={17}
                                                            />

                                                        </div>

                                                        <div>

                                                            <div className="knowledge-title">

                                                                {category.name}

                                                            </div>

                                                            <div className="knowledge-id">

                                                                ID: {category.id}

                                                            </div>

                                                        </div>

                                                    </div>

                                                </td>


                                                {/* DESCRIPTION */}

                                                <td>

                                                    <div className="content-preview">

                                                        {
                                                            category.description ||
                                                            "-"
                                                        }

                                                    </div>

                                                </td>


                                                {/* STATUS */}

                                                <td>

                                                    <span
                                                        className={`status-badge ${getStatusClass(
                                                            category.active
                                                        )}`}
                                                    >

                                                        <span className="status-dot"></span>

                                                        {category.active
                                                            ? "Active"
                                                            : "Inactive"}

                                                    </span>

                                                </td>


                                                {/* ACTION */}

                                                <td className="action-cell">

                                                    <button
                                                        type="button"
                                                        className="edit-button"
                                                        onClick={() =>
                                                            handleEditCategory(
                                                                category
                                                            )
                                                        }
                                                        title="Edit procurement category"
                                                    >

                                                        <Pencil size={16} />

                                                        <span>
                                                            Edit
                                                        </span>

                                                    </button>

                                                </td>

                                            </tr>

                                        )
                                    )

                                )}

                            </tbody>

                        </table>

                    </div>

                </div>

                {showKnowledgeModal && (

                    <ProcurementKnowledgeModal
                        show={showKnowledgeModal}
                        onClose={handleCloseModal}
                        onSave={handleKnowledgeSave}
                        editingKnowledge={editingKnowledge}
                    />

                )}

                {showCategoryModal && (

                    <ProcurementCategoryModal
                        show={showCategoryModal}
                        category={editingCategory}
                        onClose={handleCloseCategoryModal}
                        onSave={handleCategorySave}
                    />

                )}

            </div>

            <style>{`

                * {
                    box-sizing: border-box;
                }


                .knowledge-base-page {
                    width: 100%;
                    min-height: 100%;
                    background: #FAF9F8;
                    color: ${INK};
                }


                /* =====================================================
                   PAGE HEADER
                ====================================================== */

                .page-header {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 20px;
                    margin-bottom: 24px;
                }


                .page-header-left {
                    display: flex;
                    align-items: center;
                    gap: 15px;
                }


                .page-icon {
                    width: 50px;
                    height: 50px;
                    border-radius: 13px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: ${CRIMSON_LIGHT};
                    color: ${CRIMSON};
                    flex-shrink: 0;
                }


                .page-header h1 {
                    margin: 0 0 5px;
                    font-size: 25px;
                    font-weight: 700;
                    color: ${INK};
                    letter-spacing: -0.3px;
                }


                .page-header p {
                    margin: 0;
                    font-size: 13px;
                    color: ${MUTED};
                    line-height: 1.5;
                }


                .add-knowledge-button {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    gap: 8px;
                    height: 42px;
                    padding: 0 18px;
                    border: none;
                    border-radius: 9px;
                    background: ${CRIMSON};
                    color: ${WHITE};
                    font-size: 13px;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.2s ease;
                    box-shadow: 0 3px 8px rgba(122, 22, 32, 0.16);
                    white-space: nowrap;
                }


                .add-knowledge-button:hover {
                    background: ${CRIMSON_DARK};
                    transform: translateY(-1px);
                    box-shadow: 0 5px 12px rgba(122, 22, 32, 0.22);
                }


                /* =====================================================
                   CARD
                ====================================================== */

                .knowledge-card {
                    background: ${WHITE};
                    border: 1px solid ${BORDER};
                    border-radius: 14px;
                    overflow: hidden;
                    box-shadow: 0 2px 8px rgba(40, 30, 28, 0.04);
                    margin-bottom: 24px;
                }


                .knowledge-card-header {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 20px;
                    padding: 22px 24px;
                    border-bottom: 1px solid ${BORDER};
                }


                .knowledge-card-header h2 {
                    margin: 0 0 4px;
                    font-size: 17px;
                    font-weight: 700;
                    color: ${INK};
                }


                .knowledge-card-header p {
                    margin: 0;
                    color: ${MUTED};
                    font-size: 12px;
                }


                .record-count {
                    display: flex;
                    align-items: center;
                    gap: 5px;
                    padding: 7px 11px;
                    border-radius: 8px;
                    background: #F7F4F3;
                    color: ${MUTED};
                    font-size: 12px;
                    font-weight: 600;
                    white-space: nowrap;
                }


                .record-count span {
                    color: ${CRIMSON};
                    font-weight: 700;
                }


                /* =====================================================
                   FILTERS
                ====================================================== */

                .filter-container {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    padding: 16px 24px;
                    background: #FCFBFA;
                    border-bottom: 1px solid ${BORDER};
                    flex-wrap: wrap;
                }


                .search-wrapper {
                    position: relative;
                    flex: 1;
                    min-width: 250px;
                }


                .search-wrapper input {
                    width: 100%;
                    height: 39px;
                    padding: 0 13px 0 38px;
                    border: 1px solid ${BORDER};
                    border-radius: 8px;
                    background: ${WHITE};
                    color: ${INK};
                    font-size: 12px;
                    outline: none;
                    transition: border 0.2s ease, box-shadow 0.2s ease;
                }


                .search-wrapper input:focus {
                    border-color: ${CRIMSON};
                    box-shadow: 0 0 0 3px ${CRIMSON_LIGHT};
                }


                .search-wrapper input::placeholder {
                    color: #A09A97;
                }


                .search-icon {
                    position: absolute;
                    left: 13px;
                    top: 50%;
                    transform: translateY(-50%);
                    color: #A09A97;
                    pointer-events: none;
                }


                .filter-wrapper {
                    position: relative;
                }


                .filter-wrapper select {
                    height: 39px;
                    min-width: 145px;
                    padding: 0 32px 0 12px;
                    border: 1px solid ${BORDER};
                    border-radius: 8px;
                    background: ${WHITE};
                    color: ${INK};
                    font-size: 12px;
                    outline: none;
                    cursor: pointer;
                }


                .filter-wrapper select:focus {
                    border-color: ${CRIMSON};
                    box-shadow: 0 0 0 3px ${CRIMSON_LIGHT};
                }


                .filter-wrapper .filter-icon {
                    position: absolute;
                    left: 11px;
                    top: 50%;
                    transform: translateY(-50%);
                    color: ${MUTED};
                    pointer-events: none;
                    z-index: 1;
                }


                .filter-wrapper .filter-icon + select {
                    padding-left: 32px;
                }


                .apply-filter-button {
                    height: 39px;
                    padding: 0 15px;
                    border: none;
                    border-radius: 8px;
                    background: ${CRIMSON};
                    color: ${WHITE};
                    font-size: 12px;
                    font-weight: 600;
                    cursor: pointer;
                    transition: background 0.2s ease;
                }


                .apply-filter-button:hover {
                    background: ${CRIMSON_DARK};
                }


                .reset-filter-button {
                    width: 39px;
                    height: 39px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border: 1px solid ${BORDER};
                    border-radius: 8px;
                    background: ${WHITE};
                    color: ${MUTED};
                    cursor: pointer;
                    transition: all 0.2s ease;
                }


                .reset-filter-button:hover {
                    color: ${CRIMSON};
                    border-color: ${CRIMSON};
                    background: ${CRIMSON_LIGHT};
                }


                /* =====================================================
                   ERROR
                ====================================================== */

                .error-message {
                    margin: 16px 24px 0;
                    padding: 11px 13px;
                    display: flex;
                    align-items: center;
                    gap: 7px;
                    border: 1px solid #E8BFC4;
                    border-radius: 8px;
                    background: #FFF4F5;
                    color: ${CRIMSON_DARK};
                    font-size: 12px;
                }


                .error-message strong {
                    font-weight: 700;
                }


                /* =====================================================
                   TABLE
                ====================================================== */

                .table-container {
                    width: 100%;
                    overflow-x: auto;
                }


                .knowledge-table {
                    width: 100%;
                    border-collapse: collapse;
                    table-layout: fixed;
                }


                .knowledge-table th {
                    padding: 13px 16px;
                    background: #FCFBFA;
                    border-bottom: 1px solid ${BORDER};
                    color: #625B58;
                    font-size: 10px;
                    font-weight: 700;
                    text-transform: uppercase;
                    letter-spacing: 0.6px;
                    text-align: left;
                    white-space: nowrap;
                }


                .knowledge-table th:nth-child(1) {
                    width: 20%;
                }


                .knowledge-table th:nth-child(2) {
                    width: 13%;
                }


                .knowledge-table th:nth-child(3) {
                    width: 29%;
                }


                .knowledge-table th:nth-child(4) {
                    width: 18%;
                }


                .knowledge-table th:nth-child(5) {
                    width: 10%;
                }


                .knowledge-table th:nth-child(6) {
                    width: 10%;
                }


                .knowledge-table td {
                    padding: 15px 16px;
                    border-bottom: 1px solid #F0ECEA;
                    vertical-align: middle;
                    font-size: 12px;
                    color: ${INK};
                }


                .knowledge-table tbody tr {
                    transition: background 0.15s ease;
                }


                .knowledge-table tbody tr:hover {
                    background: #FFFCFC;
                }


                .knowledge-table tbody tr:last-child td {
                    border-bottom: none;
                }


                .action-header {
                    text-align: center !important;
                }


                .action-cell {
                    text-align: center;
                }


                /* =====================================================
                   TITLE
                ====================================================== */

                .title-cell {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    min-width: 0;
                }


                .title-icon {
                    width: 34px;
                    height: 34px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    flex-shrink: 0;
                    border-radius: 8px;
                    background: ${CRIMSON_LIGHT};
                    color: ${CRIMSON};
                }


                .knowledge-title {
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                    font-size: 12px;
                    font-weight: 650;
                    color: ${INK};
                }


                .knowledge-id {
                    margin-top: 3px;
                    color: #9A9491;
                    font-size: 10px;
                }


                /* =====================================================
                   TYPE BADGES
                ====================================================== */

                .type-badge {
                    display: inline-flex;
                    align-items: center;
                    padding: 5px 9px;
                    border-radius: 6px;
                    font-size: 10px;
                    font-weight: 700;
                    white-space: nowrap;
                }


                .type-category {
                    background: #eae8fb;
                    color: #16167a;
                }


                .type-method {
                    background: #e8e7f5;
                    color: #33278a;
                }


                .type-threshold {
                    background: #edecf8;
                    color: #47349a;
                }


                .type-document {
                    background: #e8e8f3;
                    color: #292172;
                }


                .type-rule {
                    background: #eeedfa;
                    color: #251f8d;
                }


                .type-definition {
                    background: #eaeaf6;
                    color: #2e2b7f;
                }


                .type-default {
                    background: #F2EFEE;
                    color: #655E5B;
                }


                /* =====================================================
                   CONTENT
                ====================================================== */

                .content-preview {
                    display: -webkit-box;
                    overflow: hidden;
                    color: #57514E;
                    line-height: 1.45;
                    -webkit-line-clamp: 3;
                    -webkit-box-orient: vertical;
                    word-break: break-word;
                }


                /* =====================================================
                   SOURCE
                ====================================================== */

                .source-reference {
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                    color: #625B58;
                    font-size: 11px;
                }


                .muted-text {
                    color: #AAA4A1;
                }


                /* =====================================================
                   STATUS
                ====================================================== */

                .status-badge {
                    display: inline-flex;
                    align-items: center;
                    gap: 6px;
                    padding: 5px 9px;
                    border-radius: 6px;
                    font-size: 10px;
                    font-weight: 700;
                    white-space: nowrap;
                }


                .status-dot {
                    width: 6px;
                    height: 6px;
                    border-radius: 50%;
                    flex-shrink: 0;
                }


                .status-active {
                    background: #EDF8F1;
                    color: #25733F;
                }


                .status-active .status-dot {
                    background: #2E8B57;
                }


                .status-inactive {
                    background: #F2EFEE;
                    color: #77706D;
                }


                .status-inactive .status-dot {
                    background: #A39D99;
                }


                /* =====================================================
                   EDIT BUTTON
                ====================================================== */

                .edit-button {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    gap: 6px;
                    height: 32px;
                    padding: 0 10px;
                    border: 1px solid ${BORDER};
                    border-radius: 7px;
                    background: ${WHITE};
                    color: ${MUTED};
                    font-size: 11px;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.2s ease;
                }


                .edit-button:hover {
                    color: ${CRIMSON};
                    border-color: ${CRIMSON};
                    background: ${CRIMSON_LIGHT};
                }


                /* =====================================================
                   LOADING
                ====================================================== */

                .loading-cell {
                    height: 280px;
                    text-align: center;
                }


                .loading-container {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    gap: 12px;
                    color: ${MUTED};
                    font-size: 12px;
                }


                .loading-spinner {
                    width: 28px;
                    height: 28px;
                    border: 3px solid #EAD8DB;
                    border-top-color: ${CRIMSON};
                    border-radius: 50%;
                    animation: spin 0.8s linear infinite;
                }


                @keyframes spin {

                    to {
                        transform: rotate(360deg);
                    }

                }


                /* =====================================================
                   EMPTY STATE
                ====================================================== */

                .empty-cell {
                    height: 320px;
                    text-align: center;
                }


                .empty-container {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                }


                .empty-icon {
                    width: 58px;
                    height: 58px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin-bottom: 14px;
                    border-radius: 14px;
                    background: ${CRIMSON_LIGHT};
                    color: ${CRIMSON};
                }


                .empty-container h3 {
                    margin: 0 0 5px;
                    color: ${INK};
                    font-size: 14px;
                    font-weight: 700;
                }


                .empty-container p {
                    margin: 0 0 16px;
                    color: ${MUTED};
                    font-size: 12px;
                }


                .empty-container button {
                    display: inline-flex;
                    align-items: center;
                    gap: 7px;
                    height: 36px;
                    padding: 0 14px;
                    border: none;
                    border-radius: 8px;
                    background: ${CRIMSON};
                    color: ${WHITE};
                    font-size: 11px;
                    font-weight: 600;
                    cursor: pointer;
                }


                .empty-container button:hover {
                    background: ${CRIMSON_DARK};
                }


                /* =====================================================
                   RESPONSIVE
                ====================================================== */

                @media (max-width: 1100px) {

                    .knowledge-base-page {
                        padding: 20px;
                    }


                    .knowledge-table {
                        min-width: 950px;
                    }


                    .table-container {
                        overflow-x: auto;
                    }

                }


                @media (max-width: 768px) {

                    .knowledge-base-page {
                        padding: 16px;
                    }


                    .page-header {
                        align-items: flex-start;
                        flex-direction: column;
                    }


                    .add-knowledge-button {
                        width: 100%;
                    }


                    .filter-container {
                        flex-direction: column;
                        align-items: stretch;
                    }


                    .search-wrapper {
                        min-width: 100%;
                    }


                    .filter-wrapper {
                        width: 100%;
                    }


                    .filter-wrapper select {
                        width: 100%;
                    }


                    .apply-filter-button {
                        width: 100%;
                    }


                    .reset-filter-button {
                        width: 100%;
                    }

                }

            `}</style>

        </SuperAdminLayout>
    );
};


export default SuperAdminSettings;