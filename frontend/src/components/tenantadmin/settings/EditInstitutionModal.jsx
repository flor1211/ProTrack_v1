import { useState, useEffect, useRef } from "react";
import { Modal } from "bootstrap";
import {
    X,
    Building2,
    Camera,
    Save,
    Image as ImageIcon,
    Trash2,
    MapPin,
    Globe2,
    Palette,
    CheckCircle2,
} from "lucide-react";

const CRIMSON = "var(--brand-primary)";
const CRIMSON_DARK = "var(--brand-primary-hover)";
const BORDER = "#E8E1DF";
const BORDER_DARK = "#D8CECB";
const MUTED = "#77706D";
const INK = "#292322";
const WHITE = "#FFFFFF";

const fontFamily = "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";

const revokePreviewObjectUrl = (objectUrlRef) => {
    if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
    }
};

const FormLabel = ({ children, required = false }) => (
    <label
        style={{
            display: "flex",
            alignItems: "center",
            gap: "4px",
            marginBottom: "7px",
            fontSize: "13px",
            fontWeight: 600,
            color: INK,
        }}
    >
        {children}

        {required && (
            <span
                style={{
                    color: CRIMSON,
                    fontSize: "13px",
                }}
            >
                *
            </span>
        )}
    </label>
);


const InputWrapper = ({ icon, children }) => (
    <div
        style={{
            position: "relative",
            width: "100%",
        }}
    >
        {icon && (
            <div
                style={{
                    position: "absolute",
                    left: "12px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: MUTED,
                    display: "flex",
                    alignItems: "center",
                    pointerEvents: "none",
                    zIndex: 1,
                }}
            >
                {icon}
            </div>
        )}

        {children}
    </div>
);

const SectionHeader = ({ icon, title, description }) => (
    <div
        style={{
            marginBottom: "16px",
        }}
    >
        <div
            style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
            }}
        >
            <span
                style={{
                    color: CRIMSON,
                    display: "flex",
                    alignItems: "center",
                }}
            >
                {icon}
            </span>

            <h3
                style={{
                    margin: 0,
                    fontSize: "14px",
                    fontWeight: 700,
                    color: INK,
                }}
            >
                {title}
            </h3>
        </div>

        {description && (
            <p
                style={{
                    margin: "4px 0 0",
                    fontSize: "12px",
                    color: MUTED,
                    lineHeight: 1.4,
                }}
            >
                {description}
            </p>
        )}
    </div>
);

const PrimaryButton = ({
    children,
    disabled,
    onClick,
}) => {
    const [hover, setHover] = useState(false);

    return (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            onMouseEnter={() => setHover(true)}
            onMouseLeave={() => setHover(false)}
            style={{
                height: "40px",
                padding: "0 17px",
                borderRadius: "7px",
                border: "none",
                backgroundColor: disabled
                    ? "var(--brand-primary-soft)"
                    : hover
                        ? CRIMSON_DARK
                        : CRIMSON,
                color: disabled ? "var(--text-muted)" : "var(--brand-primary-foreground)",
                fontSize: "13px",
                fontWeight: 600,
                fontFamily,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "7px",
                cursor: disabled
                    ? "not-allowed"
                    : "pointer",
                transition: "background-color 0.15s ease",
            }}
        >
            {children}
        </button>
    );
};

const SecondaryButton = ({
    children,
    onClick,
}) => {
    const [hover, setHover] = useState(false);

    return (
        <button
            type="button"
            onClick={onClick}
            onMouseEnter={() => setHover(true)}
            onMouseLeave={() => setHover(false)}
            style={{
                height: "40px",
                padding: "0 17px",
                borderRadius: "7px",
                border: `1px solid ${hover ? BORDER_DARK : BORDER
                    }`,
                backgroundColor: hover
                    ? "#F8F6F5"
                    : WHITE,
                color: INK,
                fontSize: "13px",
                fontWeight: 600,
                fontFamily,
                cursor: "pointer",
                transition: "all 0.15s ease",
            }}
        >
            {children}
        </button>
    );
};

const EditInstitutionModal = ({
    open,
    initialData,
    onSave,
    onLogoUpload,
    onLogoDelete,
    onClose,
    focusPhoto,
}) => {
    const [form, setForm] = useState({});
    const [saving, setSaving] = useState(false);
    const [deletingLogo, setDeletingLogo] = useState(false);
    const [success, setSuccess] = useState(false);
    const [successMessage, setSuccessMessage] = useState("");
    const [error, setError] = useState("");

    const [previewUrl, setPreviewUrl] = useState("");

    const [selectedLogo, setSelectedLogo] = useState(null);

    const fileInputRef = useRef(null);
    const bsModalRef = useRef(null);
    const previewObjectUrlRef = useRef(null);
    const wasOpenRef = useRef(false);
    const savedProfileRef = useRef(null);

    useEffect(() => {
        if (open && !wasOpenRef.current) {
            revokePreviewObjectUrl(previewObjectUrlRef);
            setForm({ ...(initialData || {}) });
            setPreviewUrl(initialData?.logoUrl || "");
            setSelectedLogo(null);
            setSuccess(false);
            setSuccessMessage("");
            setError("");
            savedProfileRef.current = null;
        } else if (!open && wasOpenRef.current) {
            revokePreviewObjectUrl(previewObjectUrlRef);
            setSelectedLogo(null);
        }

        wasOpenRef.current = open;
    }, [initialData, open]);


    useEffect(() => () => {
        revokePreviewObjectUrl(previewObjectUrlRef);
    }, []);


    useEffect(() => {
        const modalElement = document.getElementById(
            "editInstitutionModal"
        );

        if (!modalElement) return;

        let modal = Modal.getInstance(modalElement);

        if (!modal) {
            modal = new Modal(modalElement, {
                backdrop: true,
                keyboard: true,
            });
        }

        bsModalRef.current = modal;

        const handleHidden = () => {
            if (onClose) {
                onClose();
            }
        };

        modalElement.addEventListener(
            "hidden.bs.modal",
            handleHidden
        );

        if (open) {
            modal.show();

            if (focusPhoto) {
                setTimeout(() => {
                    fileInputRef.current?.click();
                }, 300);
            }
        } else {
            modal.hide();
        }

        return () => {
            modalElement.removeEventListener(
                "hidden.bs.modal",
                handleHidden
            );
        };
    }, [open, focusPhoto, onClose]);

    const handleChange = (field) => (event) => {
        const value = event.target.value;

        setForm((prev) => ({
            ...prev,
            [field]: value,
        }));

        setError("");
    };

    const handleLogoSelect = (event) => {
        const file = event.target.files?.[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            setError("Please select a valid image file.");
            event.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError("Logo image must be 5MB or smaller.");
            event.target.value = "";
            return;
        }

        revokePreviewObjectUrl(previewObjectUrlRef);
        const objectUrl = URL.createObjectURL(file);

        previewObjectUrlRef.current = objectUrl;
        setSelectedLogo(file);
        setPreviewUrl(objectUrl);
        setError("");
        setSuccess(false);
        setSuccessMessage("");

        event.target.value = "";
    };

    const closeModal = () => {
        if (bsModalRef.current) {
            bsModalRef.current.hide();
        } else if (onClose) {
            onClose();
        }
    };


    const handleLogoDelete = async () => {
        if (!form.logoUrl || !onLogoDelete) return;
        if (!window.confirm("Remove the institution logo?")) return;

        try {
            setDeletingLogo(true);
            setError("");
            setSuccess(false);
            setSuccessMessage("");
            await onLogoDelete();

            revokePreviewObjectUrl(previewObjectUrlRef);
            setSelectedLogo(null);
            setPreviewUrl("");
            setForm((current) => ({ ...current, logoUrl: "" }));
            setSuccessMessage("Institution logo removed successfully.");
        } catch (err) {
            console.error("Failed to remove institution logo:", err);
            setError(
                err?.response?.data?.message ||
                err?.message ||
                "Failed to remove institution logo. Please try again."
            );
        } finally {
            setDeletingLogo(false);
        }
    };


    const handleSubmit = async () => {
        if (!form.name?.trim()) {
            setError("Institution name is required.");
            return;
        }

        if (!form.address?.trim()) {
            setError("Institution address is required.");
            return;
        }

        const saveData = {
            name: form.name,
            address: form.address,
            primaryColor: form.primaryColor,
            secondaryColor: form.secondaryColor,
        };
        const shouldSaveProfile = JSON.stringify(savedProfileRef.current) !== JSON.stringify(saveData);
        const logoToUpload = selectedLogo;
        let profileSaved = false;
        let logoSaved = false;
        let profileError = null;
        let logoError = null;

        try {
            setSaving(true);
            setError("");
            setSuccess(false);
            setSuccessMessage("");

            if (shouldSaveProfile) {
                try {
                    await onSave(saveData);
                    savedProfileRef.current = saveData;
                    profileSaved = true;
                } catch (err) {
                    profileError = err;
                }
            }

            if (logoToUpload && onLogoUpload) {
                try {
                    const logoUrl = await onLogoUpload(logoToUpload);
                    revokePreviewObjectUrl(previewObjectUrlRef);
                    setSelectedLogo(null);
                    setPreviewUrl(logoUrl || "");
                    setForm((current) => ({ ...current, logoUrl: logoUrl || "" }));
                    logoSaved = true;
                } catch (err) {
                    logoError = err;
                }
            }

            if (profileError || logoError) {
                const detail = (err) =>
                    err?.response?.data?.message || err?.message || "Please try again.";
                let message;

                if (profileError && logoError) {
                    message = `Institution details and logo could not be saved. Details: ${detail(profileError)} Logo: ${detail(logoError)}`;
                } else if (profileError && logoSaved) {
                    message = `Logo uploaded successfully, but institution details were not saved: ${detail(profileError)}`;
                } else if (profileError) {
                    message = `Institution details were not saved: ${detail(profileError)}`;
                } else if (profileSaved) {
                    message = `Institution details were saved, but the logo upload failed: ${detail(logoError)}`;
                } else {
                    message = `Logo upload failed: ${detail(logoError)}`;
                }

                setError(message);
                return;
            }

            if (profileSaved && logoSaved) {
                setSuccessMessage("Institution profile and logo updated successfully.");
            } else if (logoSaved) {
                setSuccessMessage("Institution logo uploaded successfully.");
            } else if (profileSaved) {
                setSuccessMessage("Institution profile updated successfully.");
            } else {
                setSuccessMessage("Institution profile is up to date.");
            }
            setSuccess(true);

            setTimeout(() => {
                setSuccess(false);
                closeModal();
            }, 900);
        } finally {
            setSaving(false);
        }
    };

    const initials =
        (form.name || "")
            .split(" ")
            .filter(Boolean)
            .slice(0, 2)
            .map((word) => word[0])
            .join("")
            .toUpperCase() || "PT";

    return (

        <div
            className="modal fade modal-md"
            id="editInstitutionModal"
            tabIndex="-1"
            aria-hidden="true"
        >
            <style>{`
                #editInstitutionModal .modal-dialog {
                    max-width: 700px;
                    margin: 1rem auto;
                }

                #editInstitutionModal .modal-content {
                    max-height: 92vh;
                }

                #editInstitutionModal .modal-body::-webkit-scrollbar {
                    width: 5px;
                }

                #editInstitutionModal .modal-body::-webkit-scrollbar-track {
                    background: transparent;
                }

                #editInstitutionModal .modal-body::-webkit-scrollbar-thumb {
                    background: #D9D2CF;
                    border-radius: 10px;
                }

                #editInstitutionModal input:focus,
                #editInstitutionModal textarea:focus {
                    border-color: ${CRIMSON} !important;
                    box-shadow: 0 0 0 2px rgba(122, 22, 32, 0.08);
                }

                @media (max-width: 700px) {
                    #editInstitutionModal .modal-dialog {
                        margin: 0.75rem;
                        max-width: none;
                    }
                }

                @media (max-width: 560px) {
                    #editInstitutionModal .institution-form-grid {
                        grid-template-columns: 1fr !important;
                    }
                }
            `}</style>

            <div className="modal-dialog modal-dialog-centered">
                <div
                    className="modal-content"
                    style={{
                        fontFamily,
                        border: `1px solid ${BORDER}`,
                        borderRadius: "10px",
                        overflow: "hidden",
                        boxShadow: "0 8px 30px rgba(0, 0, 0, 0.12)",
                        backgroundColor: WHITE,
                        display: "flex",
                        flexDirection: "column",
                    }}
                >

                    <div
                        style={{
                            padding: "18px 22px",
                            borderBottom: `1px solid ${BORDER}`,
                            backgroundColor: WHITE,
                        }}
                    >
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: 15,
                            }}
                        >
                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 10,
                                }}
                            >
                                <Building2
                                    size={19}
                                    color={CRIMSON}
                                    strokeWidth={2}
                                />

                                <div>
                                    <h2
                                        style={{
                                            margin: 0,
                                            fontSize: 17,
                                            lineHeight: 1.3,
                                            fontWeight: 700,
                                            color: INK,
                                        }}
                                    >
                                        Edit Institution Profile
                                    </h2>

                                    <p
                                        style={{
                                            margin:
                                                "3px 0 0",
                                            fontSize: 12,
                                            color: MUTED,
                                        }}
                                    >
                                        Update your institution information
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={closeModal}
                                aria-label="Close"
                                style={{
                                    width: 32,
                                    height: 32,
                                    borderRadius: 7,
                                    border: `1px solid ${BORDER}`,
                                    backgroundColor: WHITE,
                                    color: MUTED,
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    cursor: "pointer",
                                    flexShrink: 0,
                                }}
                            >
                                <X size={17} />
                            </button>
                        </div>
                    </div>

                    <div
                        className="modal-body"
                        style={{
                            padding:
                                "22px 24px 6px",
                            overflowY: "auto",
                            flex: 1,
                        }}
                    >

                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 15,
                                paddingBottom: 22,
                                marginBottom: 22,
                                borderBottom: `1px solid ${BORDER}`,
                            }}
                        >
                            <div
                                style={{
                                    position: "relative",
                                    width: 72,
                                    height: 72,
                                    minWidth: 72,
                                }}
                            >
                                <div
                                    style={{
                                        width: 72,
                                        height: 72,
                                        borderRadius: 10,
                                        border: `1px solid ${BORDER_DARK}`,
                                        backgroundColor: "#FAF9F8",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        overflow: "hidden",
                                    }}
                                >
                                    {previewUrl ? (
                                        <img
                                            src={
                                                previewUrl
                                            }
                                            alt="Institution logo"
                                            style={{
                                                width: "100%",
                                                height: "100%",
                                                objectFit: "contain",
                                            }}
                                        />
                                    ) : (
                                        <span
                                            style={{
                                                color: CRIMSON,
                                                fontSize: 19,
                                                fontWeight: 800,
                                            }}
                                        >
                                            {initials}
                                        </span>
                                    )}
                                </div>

                                <button
                                    type="button"
                                    disabled={saving || deletingLogo}
                                    onClick={() =>
                                        fileInputRef.current?.click()
                                    }
                                    title="Change institution logo"
                                    style={{
                                        position: "absolute",
                                        right: -5,
                                        bottom: -5,
                                        width: 28,
                                        height: 28,
                                        borderRadius: "50%",
                                        border: "2px solid white",
                                        backgroundColor: CRIMSON,
                                        color: "var(--brand-primary-foreground)",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        cursor: "pointer",
                                    }}
                                >
                                    <Camera size={12} />
                                </button>

                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/png,image/jpeg,image/jpg,image/webp"
                                    disabled={saving || deletingLogo}
                                    style={{ display: "none", }}
                                    onChange={
                                        handleLogoSelect
                                    }
                                />
                            </div>

                            <div>
                                <div
                                    style={{
                                        fontSize: 14,
                                        fontWeight: 700,
                                        color: INK,
                                        marginBottom: 3,
                                    }}
                                >
                                    Institution Logo
                                </div>

                                <div
                                    style={{
                                        fontSize: 12,
                                        color: MUTED,
                                        marginBottom: 8,
                                    }}
                                >
                                    Upload your institution logo.
                                </div>

                                <button
                                    type="button"
                                    disabled={saving || deletingLogo}
                                    onClick={() =>
                                        fileInputRef.current?.click()
                                    }
                                    style={{
                                        display: "inline-flex",
                                        alignItems: "center",
                                        gap: 6,
                                        padding: "6px 10px",
                                        borderRadius: 6,
                                        border: `1px solid ${BORDER}`,
                                        backgroundColor: WHITE,
                                        color: CRIMSON,
                                        fontSize: 11.5,
                                        fontWeight: 600,
                                        cursor: "pointer",
                                    }}
                                >
                                    <ImageIcon size={12} />
                                    Change Logo
                                </button>

                                {form.logoUrl && !selectedLogo && onLogoDelete && (
                                    <button
                                        type="button"
                                        disabled={saving || deletingLogo}
                                        onClick={handleLogoDelete}
                                        style={{
                                            display: "inline-flex",
                                            alignItems: "center",
                                            gap: 6,
                                            marginLeft: 8,
                                            padding: "6px 10px",
                                            borderRadius: 6,
                                            border: "1px solid #F2C7CC",
                                            backgroundColor: "#FFF1F2",
                                            color: "#8B1E2B",
                                            fontSize: 11.5,
                                            fontWeight: 600,
                                            cursor: saving || deletingLogo ? "not-allowed" : "pointer",
                                        }}
                                    >
                                        <Trash2 size={12} />
                                        {deletingLogo ? "Removing..." : "Remove Logo"}
                                    </button>
                                )}

                                <span
                                    style={{
                                        marginLeft: 8,
                                        fontSize: 10.5,
                                        color: MUTED,
                                    }}
                                >
                                    PNG, JPG or WebP · Max 5MB
                                </span>
                            </div>
                        </div>

                        <SectionHeader
                            icon={
                                <Building2 size={16} />
                            }
                            title="Institution Details"
                            description="Basic information displayed throughout the system."
                        />

                        <div
                            className="institution-form-grid"
                            style={{
                                display: "grid",
                                gridTemplateColumns:
                                    "1fr",
                                gap: 16,
                                marginBottom: 24,
                            }}
                        >
                            {/* Institution Name */}

                            <div>
                                <FormLabel required>
                                    Institution Name
                                </FormLabel>

                                <InputWrapper
                                    icon={
                                        <Building2
                                            size={15}
                                        />
                                    }
                                >
                                    <input
                                        type="text"
                                        value={
                                            form.name ||
                                            ""
                                        }
                                        onChange={handleChange(
                                            "name"
                                        )}
                                        placeholder="Enter institution name"
                                        style={{
                                            width:
                                                "100%",
                                            height:
                                                "42px",
                                            border:
                                                `1px solid ${BORDER}`,
                                            borderRadius:
                                                7,
                                            backgroundColor:
                                                WHITE,
                                            color:
                                                INK,
                                            fontSize:
                                                13.5,
                                            fontFamily,
                                            outline:
                                                "none",
                                            padding:
                                                "0 12px 0 37px",
                                            boxSizing:
                                                "border-box",
                                        }}
                                    />
                                </InputWrapper>
                            </div>

                            {/* Address */}

                            <div>
                                <FormLabel required>
                                    Address
                                </FormLabel>

                                <InputWrapper
                                    icon={
                                        <MapPin
                                            size={15}
                                        />
                                    }
                                >
                                    <input
                                        type="text"
                                        value={
                                            form.address ||
                                            ""
                                        }
                                        onChange={handleChange(
                                            "address"
                                        )}
                                        placeholder="Enter institution address"
                                        style={{
                                            width:
                                                "100%",
                                            height:
                                                "42px",
                                            border:
                                                `1px solid ${BORDER}`,
                                            borderRadius:
                                                7,
                                            backgroundColor:
                                                WHITE,
                                            color:
                                                INK,
                                            fontSize:
                                                13.5,
                                            fontFamily,
                                            outline:
                                                "none",
                                            padding:
                                                "0 12px 0 37px",
                                            boxSizing:
                                                "border-box",
                                        }}
                                    />
                                </InputWrapper>
                            </div>
                        </div>

                        <SectionHeader
                            icon={
                                <Globe2 size={16} />
                            }
                            title="Tenant Domain"
                            description="Your institution's unique tenant address."
                        />

                        <div
                            style={{
                                marginBottom: 24,
                            }}
                        >
                            <FormLabel>
                                Subdomain
                            </FormLabel>

                            <InputWrapper
                                icon={
                                    <Globe2
                                        size={15}
                                    />
                                }
                            >
                                <input
                                    type="text"
                                    value={
                                        form.domain ||
                                        ""
                                    }
                                    readOnly
                                    style={{
                                        width:
                                            "100%",
                                        height:
                                            "42px",
                                        border:
                                            `1px solid ${BORDER}`,
                                        borderRadius:
                                            7,
                                        backgroundColor:
                                            "#F7F6F5",
                                        color:
                                            MUTED,
                                        fontSize:
                                            13.5,
                                        fontFamily,
                                        outline:
                                            "none",
                                        padding:
                                            "0 12px 0 37px",
                                        boxSizing:
                                            "border-box",
                                        cursor:
                                            "not-allowed",
                                    }}
                                />
                            </InputWrapper>

                            <p
                                style={{
                                    margin:
                                        "6px 0 0",
                                    fontSize:
                                        11.5,
                                    color:
                                        MUTED,
                                }}
                            >
                                Tenant subdomain is managed by the
                                platform and cannot be changed here.
                            </p>
                        </div>

                        <SectionHeader
                            icon={
                                <Palette size={16} />
                            }
                            title="Brand Colors"
                            description="Customize the colors used for your institution's branding."
                        />

                        <div
                            className="institution-form-grid"
                            style={{
                                display: "grid",
                                gridTemplateColumns:
                                    "1fr 1fr",
                                gap: 16,
                                marginBottom: 20,
                            }}
                        >
                            {/* Primary Color */}

                            <div>
                                <FormLabel>
                                    Primary Color
                                </FormLabel>

                                <div
                                    style={{
                                        display:
                                            "flex",
                                        alignItems:
                                            "center",
                                        gap: 8,
                                    }}
                                >
                                    <input
                                        type="color"
                                        value={
                                            form.primaryColor ||
                                            CRIMSON
                                        }
                                        onChange={handleChange(
                                            "primaryColor"
                                        )}
                                        style={{
                                            width: 42,
                                            height: 42,
                                            padding: 2,
                                            border:
                                                `1px solid ${BORDER}`,
                                            borderRadius:
                                                7,
                                            background:
                                                WHITE,
                                            cursor:
                                                "pointer",
                                        }}
                                    />

                                    <input
                                        type="text"
                                        value={
                                            form.primaryColor ||
                                            CRIMSON
                                        }
                                        onChange={handleChange(
                                            "primaryColor"
                                        )}
                                        placeholder="#7A1620"
                                        style={{
                                            width:
                                                "100%",
                                            height:
                                                "42px",
                                            border:
                                                `1px solid ${BORDER}`,
                                            borderRadius:
                                                7,
                                            backgroundColor:
                                                WHITE,
                                            color:
                                                INK,
                                            fontSize:
                                                13,
                                            fontFamily,
                                            outline:
                                                "none",
                                            padding:
                                                "0 10px",
                                            boxSizing:
                                                "border-box",
                                        }}
                                    />
                                </div>
                            </div>

                            {/* Secondary Color */}

                            <div>
                                <FormLabel>
                                    Secondary Color
                                </FormLabel>

                                <div
                                    style={{
                                        display:
                                            "flex",
                                        alignItems:
                                            "center",
                                        gap: 8,
                                    }}
                                >
                                    <input
                                        type="color"
                                        value={
                                            form.secondaryColor ||
                                            "#FFFFFF"
                                        }
                                        onChange={handleChange(
                                            "secondaryColor"
                                        )}
                                        style={{
                                            width: 42,
                                            height: 42,
                                            padding: 2,
                                            border:
                                                `1px solid ${BORDER}`,
                                            borderRadius:
                                                7,
                                            background:
                                                WHITE,
                                            cursor:
                                                "pointer",
                                        }}
                                    />

                                    <input
                                        type="text"
                                        value={
                                            form.secondaryColor ||
                                            "#FFFFFF"
                                        }
                                        onChange={handleChange(
                                            "secondaryColor"
                                        )}
                                        placeholder="#FFFFFF"
                                        style={{
                                            width:
                                                "100%",
                                            height:
                                                "42px",
                                            border:
                                                `1px solid ${BORDER}`,
                                            borderRadius:
                                                7,
                                            backgroundColor:
                                                WHITE,
                                            color:
                                                INK,
                                            fontSize:
                                                13,
                                            fontFamily,
                                            outline:
                                                "none",
                                            padding:
                                                "0 10px",
                                            boxSizing:
                                                "border-box",
                                        }}
                                    />
                                </div>
                            </div>
                        </div>

                        {error && (
                            <div
                                style={{
                                    padding:
                                        "10px 12px",
                                    marginBottom:
                                        15,
                                    borderRadius:
                                        7,
                                    backgroundColor:
                                        "#FFF1F2",
                                    border:
                                        "1px solid #F2C7CC",
                                    color:
                                        "#8B1E2B",
                                    fontSize:
                                        12.5,
                                    lineHeight:
                                        1.4,
                                }}
                            >
                                {error}
                            </div>
                        )}

                        {successMessage && (
                            <div
                                style={{
                                    display:
                                        "flex",
                                    alignItems:
                                        "center",
                                    gap: 7,
                                    padding:
                                        "10px 12px",
                                    marginBottom:
                                        15,
                                    borderRadius:
                                        7,
                                    backgroundColor:
                                        "#F3F8F4",
                                    border:
                                        "1px solid #C8DDCE",
                                    color:
                                        "#17663A",
                                    fontSize:
                                        12.5,
                                    fontWeight:
                                        600,
                                }}
                            >
                                <CheckCircle2
                                    size={15}
                                />

                                {successMessage}
                            </div>
                        )}
                    </div>

                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "flex-end",
                            gap: 9,
                            padding:
                                "14px 24px 16px",
                            borderTop:
                                `1px solid ${BORDER}`,
                            backgroundColor:
                                WHITE,
                            flexShrink: 0,
                        }}
                    >
                        <SecondaryButton
                            onClick={closeModal}
                        >
                            Cancel
                        </SecondaryButton>

                        <PrimaryButton
                            disabled={
                                saving ||
                                deletingLogo ||
                                success
                            }
                            onClick={handleSubmit}
                        >
                            <Save size={14} />

                            {saving
                                ? "Saving..."
                                : deletingLogo
                                    ? "Removing Logo..."
                                    : "Save Changes"}
                        </PrimaryButton>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EditInstitutionModal;
