import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../style/Membership.css";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

const API_BASE_URL = "http://localhost:8080";

function MembershipPage({ currentUser }) {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [userSession] = useState(currentUser);
  const [existingMembership, setExistingMembership] = useState(null);
  const navigate = useNavigate();

  // Validation schema
  const membershipSchema = yup.object().shape({
    fullName: yup
        .string()
        .required("Full name is required"),
    email: yup
        .string()
        .required("Email is required"),
    phone: yup
        .string()
        .required("Phone number is required"),
    joinDate: yup
        .date()
        .nullable()
        .transform((value, originalValue) => (originalValue === "" ? null : value))
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm({
    resolver: yupResolver(membershipSchema),
  });

  useEffect(() => {
    // Set default join date to today
    const today = new Date().toISOString().split("T")[0];
    setValue("joinDate", today);
    if (currentUser) {
      checkExistingMembership(userSession.accountId || userSession.id);
    }
  }, [setValue, currentUser]);

  const checkExistingMembership = async (accountId) => {
    if (!currentUser || !currentUser.token) {
      console.error("User is not logged in or token is missing");
      toast.error(t("membership.pleaseLoginToCheck"));
      return;
    }

    try {
      const response = await axios.get(
          `${API_BASE_URL}/api/memberships/account/${accountId}`,
          {
            withCredentials: true,
            headers: { Authorization: `Bearer ${currentUser.token}` },
          }
      );
      setExistingMembership(response.data);
    } catch (error) {
      if (error.response?.status !== 404) {
        console.error("Error checking existing membership:", error);
        toast.error(t("membership.cannotCheckMembership"));
      }
    }
  };

  const onSubmit = async (data) => {
    if (!userSession) {
      toast.error(t("membership.pleaseLoginToRegister"));
      return;
    }
    setLoading(true);
    try {
      const membershipData = {
        ...data,
        accountId: userSession.accountId || userSession.id,
        membershipLevel: t("membership.title"), // Set default membership level
      };

      const response = await axios.post(
          `${API_BASE_URL}/api/memberships`,
          membershipData
      );

      toast.success(t("membership.registrationSuccess"));
      setExistingMembership(response.data);
      reset();

      // Reset default join date after successful submission
      const today = new Date().toISOString().split("T")[0];
      setValue("joinDate", today);
    } catch (error) {
      console.error("Error creating membership:", error);

      let errorMessage = t("membership.registrationError");

      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.response?.status === 400) {
        errorMessage = t("membership.invalidRegistrationInfo");
      } else if (error.response?.status === 409) {
        errorMessage = t("membership.emailPhoneAlreadyRegistered");
      }

      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("vi-VN");
  };

  return (
      <>
        <div className="membership-container">
          <div className="membership-header text-center">
            <h1 className="mem-title">{t("membership.cimsCinemaMember")}</h1>
            <p className="mem-subtitle">
              {t("membership.becomeMemberSubtitle")}
            </p>
          </div>

          {/* Existing Membership Display */}
          {existingMembership && (
              <div className="existing-membership-card">
                <h2 className="membership-title">{t("membership.memberInfo")}</h2>
                <div className="membership-info">
                  <div className="info-row">
                    <span className="label">{t("membership.fullName")}:</span>
                    <span className="value">{existingMembership.fullName}</span>
                  </div>
                  <div className="info-row">
                    <span className="label">{t("membership.email")}:</span>
                    <span className="value">{existingMembership.email}</span>
                  </div>
                  <div className="info-row">
                    <span className="label">{t("membership.phone")}:</span>
                    <span className="value">{existingMembership.phone}</span>
                  </div>
                  <div className="info-row">
                    <span className="label">{t("membership.joinDate")}:</span>
                    <span className="value">
                      {formatDate(existingMembership.joinDate)}
                    </span>
                  </div>
                  <div className="info-row">
                    <span className="label">{t("membership.membershipLevel")}:</span>
                    <span className="membership-level">
                      {t("membership.title")}
                    </span>
                  </div>
                  <div className="info-row">
                    <span className="label">{t("membership.loyaltyPoints")}:</span>
                    <span className="value points">
                      {existingMembership.loyaltyPoints} {t("membership.points")}
                    </span>
                  </div>
                </div>
                <button
                    className="submit-button-dis"
                    onClick={() => navigate("/discounts")}
                >
                  {t("membership.viewYourBenefits")}
                </button>
              </div>
          )}

          {/* Registration Form */}
          {!existingMembership && (
              <div className="registration-card">
                <h2 className="registration-title">{t("membership.registrationTitle")}</h2>

                <form
                    className="registration-form"
                    onSubmit={handleSubmit(onSubmit)}
                >
                  <div className="mem-form-group">
                    <input
                        {...register("fullName")}
                        type="text"
                        placeholder={t("membership.fullNamePlaceholder")}
                        className={`mem-input-field ${errors.fullName ? "error" : ""}`}
                    />
                    {errors.fullName && (
                        <span className="error-message">
                          {errors.fullName.message}
                        </span>
                    )}
                  </div>

                  <div className="mem-form-group">
                    <input
                        {...register("email")}
                        type="email"
                        placeholder={t("membership.emailPlaceholder")}
                        className={`mem-input-field ${errors.email ? "error" : ""}`}
                    />
                    {errors.email && (
                        <span className="error-message">
                          {errors.email.message}
                        </span>
                    )}
                  </div>

                  <div className="mem-form-group">
                    <input
                        {...register("phone")}
                        type="tel"
                        placeholder={t("membership.phonePlaceholder")}
                        className={`mem-input-field ${errors.phone ? "error" : ""}`}
                    />
                    {errors.phone && (
                        <span className="error-message">
                          {errors.phone.message}
                        </span>
                    )}
                  </div>

                  <div className="mem-form-group">
                    <input
                        {...register("joinDate")}
                        type="date"
                        placeholder={t("membership.joinDatePlaceholder")}
                        className={`mem-input-field ${errors.joinDate ? "error" : ""}`}
                    />
                    {errors.joinDate && (
                        <span className="error-message">
                          {errors.joinDate.message}
                        </span>
                    )}
                    <small className="field-note">
                      {t("membership.defaultDateNote")}
                    </small>
                  </div>

                  <button
                      type="submit"
                      className="mem-submit-button"
                      disabled={loading}
                  >
                    {loading ? t("membership.registering") : t("membership.registerMembership")}
                  </button>
                </form>

                <div className="form-note">
                  <p>{t("membership.requiredFields")}</p>
                  <p>
                    {t("membership.termsAgreement")}
                  </p>
                </div>
              </div>
          )}
        </div>
        <ToastContainer
            position="top-right"
            autoClose={3000}
            hideProgressBar={false}
            newestOnTop={false}
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
            theme="colored"
        />
      </>
  );
}

export default MembershipPage;