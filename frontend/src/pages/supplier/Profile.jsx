import { useEffect, useState } from "react";

import SupplierLayout from "../../layouts/SupplierLayout";
import PageHeader from "../../components/supplier/SupplierPageHeader";

import { getMyProfile } from "../../services/supplierService";

import EditProfileModal from "../../components/supplier/modals/EditProfileModal";
import { updateProfile } from "../../services/supplierService";

import { uploadSupplierLogo } from "../../services/uploadService";
import { updateLogo } from "../../services/supplierService";

const Profile = () => {

    const [loading, setLoading] = useState(false);

    const [profile, setProfile] = useState({

        company_name: "",
        contact_person: "",
        email: "",
        phone_number: "",
        mobile_number: "",
        business_type: "",
        address: "",
        logo_url: "",

        verification_status: "",

        profile_completion_percentage: 0,
        document_completion_percentage: 0,

        uploaded_documents_count: 0,
        required_documents_count: 0,

    });

    useEffect(() => {

        loadProfile();

    }, []);

    const loadProfile = async () => {

        try {

            const response =
                await getMyProfile();

            setProfile(
                response.data
            );

        } catch (error) {

            console.error(error);
        }
    };

    const handleSaveProfile = async (updatedData) => {

        try {

            await updateProfile(updatedData);

            await loadProfile();

            alert("Profile updated successfully")

        } catch (error) {

            console.log(error);

            alert(
                error.response?.data?.message ||
                "Failed to update profile"
            );

        }

    };

    const handleLogoUpload = async (e) => {

        try {

            const file = e.target.files[0];

            if (!file) return;

            if (
                !file.type.startsWith("image/")
            ) {

                alert(
                    "Please upload an image file."
                );

                return;
            }

            if (
                file.size >
                2 * 1024 * 1024
            ) {

                alert(
                    "Maximum file size is 2MB."
                );

                return;
            }

            setLoading(true);

            const logoUrl =
                await uploadSupplierLogo(
                    file
                );

            await updateLogo(
                logoUrl
            );

            await loadProfile();

            alert(
                "Logo updated successfully"
            );

        } catch (error) {

            console.error(error);

            alert(
                "Upload failed"
            );
        } finally {
            setLoading(false);
        }
    };

    return (

        <SupplierLayout>

            <PageHeader
                title="Company Profile"
                subtitle="Manage your supplier information"
            />

            <div className="row">

                {/* LEFT COLUMN */}

                <div className="col-lg-8">

                    {/* Company Information */}

                    <div className="card shadow-sm border-0 mb-4">

                        <div className="card-header bg-white">

                            <h5 className="mb-0">
                                Company Information
                            </h5>

                        </div>

                        <div className="card-body">

                            <div className="row">

                                <div className="col-md-6 mb-3">

                                    <label className="form-label text-muted">
                                        Company Name
                                    </label>

                                    <div className="fw-semibold">
                                        {profile.company_name || "-"}
                                    </div>

                                </div>

                                <div className="col-md-6 mb-3">

                                    <label className="form-label text-muted">
                                        Business Type
                                    </label>

                                    <div className="fw-semibold">
                                        {profile.business_type || "-"}
                                    </div>

                                </div>

                                <div className="col-md-12 mb-3">

                                    <label className="form-label text-muted">
                                        Address
                                    </label>

                                    <div className="fw-semibold">
                                        {profile.address || "-"}
                                    </div>

                                </div>

                            </div>

                        </div>

                    </div>

                    {/* Contact Information */}

                    <div className="card shadow-sm border-0">

                        <div className="card-header bg-white">

                            <h5 className="mb-0">
                                Contact Information
                            </h5>

                        </div>

                        <div className="card-body">

                            <div className="row">

                                <div className="col-md-6 mb-3">

                                    <label className="form-label text-muted">
                                        Contact Person
                                    </label>

                                    <div className="fw-semibold">
                                        {profile.contact_person || "-"}
                                    </div>

                                </div>

                                <div className="col-md-6 mb-3">

                                    <label className="form-label text-muted">
                                        Mobile Number
                                    </label>

                                    <div className="fw-semibold">
                                        {profile.mobile_number || "-"}
                                    </div>

                                </div>

                                <div className="col-md-6 mb-3">

                                    <label className="form-label text-muted">
                                        Email Address
                                    </label>

                                    <div className="fw-semibold">
                                        {profile.email || "-"}
                                    </div>

                                </div>

                                <div className="col-md-6 mb-3">

                                    <label className="form-label text-muted">
                                        Telephone Number
                                    </label>

                                    <div className="fw-semibold">
                                        {profile.phone_number || "-"}
                                    </div>

                                </div>

                            </div>

                        </div>

                    </div>

                </div>

                {/* RIGHT COLUMN */}

                <div className="col-lg-4">

                    {/* Company Card */}

                    <div className="card shadow-sm border-0 mb-4">

                        <div className="card-body text-center">


                            <div className="position-relative">

                                <img
                                    src={
                                        profile.logo_url ||
                                        "https://via.placeholder.com/120"
                                    }
                                    alt="Company Logo"
                                    className="rounded-circle mb-3 border"
                                    style={{
                                        width: "120px",
                                        height: "120px",
                                        objectFit: "cover"
                                    }}
                                />


                                <h5>
                                    {profile.company_name}
                                </h5>

                                <span
                                    className={`badge ${profile.verification_status === "VERIFIED"
                                        ? "bg-success"
                                        : profile.verification_status === "REJECTED"
                                            ? "bg-danger"
                                            : "bg-warning text-dark"
                                        }`}
                                >
                                    {profile.verification_status}
                                </span>

                                <input
                                    id="logoUpload"
                                    type="file"
                                    accept="image/*"
                                    className="d-none"
                                    onChange={handleLogoUpload}
                                />

                                <label
                                    htmlFor="logoUpload"
                                    className="btn btn-outline-primary btn-sm d-block mt-3"
                                    disabled={loading}
                                >
                                    {
                                        loading
                                            ? "Please wait..."
                                            : "Change Logo"
                                    }
                                </label>
                            </div>

                            <div className="mt-3">

                                <button
                                    className="btn btn-primary btn-sm"
                                    data-bs-toggle="modal"
                                    data-bs-target="#editProfileModal"
                                >
                                    Edit Profile
                                </button>

                            </div>

                        </div>

                    </div>

                    {/* Profile Completion */}

                    <div className="card shadow-sm border-0 mb-4">

                        <div className="card-body">

                            <h6>
                                Profile Completion
                            </h6>

                            <div className="progress mb-2">

                                <div
                                    className="progress-bar"
                                    style={{
                                        width:
                                            `${profile.profile_completion_percentage || 0}%`
                                    }}
                                >
                                    {
                                        profile.profile_completion_percentage || 0
                                    }%
                                </div>

                            </div>

                            <small className="text-muted">

                                Complete your profile to improve accreditation approval.

                            </small>

                        </div>

                    </div>

                    {/* Documents Completion */}

                    <div className="card shadow-sm border-0">

                        <div className="card-body">

                            <h6>
                                Documents Completion
                            </h6>

                            <div className="progress mb-2">

                                <div
                                    className="progress-bar bg-success"
                                    style={{
                                        width:
                                            `${profile.document_completion_percentage || 0}%`
                                    }}
                                >
                                    {
                                        profile.document_completion_percentage || 0
                                    }%
                                </div>

                            </div>

                            <small className="text-muted d-block">

                                Uploaded Documents:
                                {" "}
                                {profile.uploaded_documents_count || 0}
                                {" / "}
                                {profile.required_documents_count || 0}

                            </small>

                        </div>

                    </div>

                </div>

            </div>

            <EditProfileModal
                profile={profile}
                onSave={handleSaveProfile}
            />

        </SupplierLayout>
    );
};

export default Profile;