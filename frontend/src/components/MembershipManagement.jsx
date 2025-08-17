import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import axios from "axios";
import { useTranslation } from "react-i18next";
import "../style/AdminPage.css";

const API_BASE_URL = "http://localhost:8080";

export default function MembershipManagement() {
  const { t } = useTranslation();

  const membershipSchema = yup.object().shape({
    fullName: yup.string().required(t("membership.fullNameRequired")),
    email: yup
      .string()
      .required(t("auth.email") + " " + t("common.required"))
      .email(t("auth.email") + " " + t("common.invalid")),
    phone: yup.string().required(t("auth.phone") + " " + t("common.required")),
    joinDate: yup
      .date()
      .nullable()
      .transform((value, originalValue) =>
        originalValue === "" ? null : value
      )
      .test(
        "not-future",
        t("membership.joinDateFutureError"),
        function (value) {
          if (!value) return true;
          const today = new Date();
          const joinDate = new Date(value);
          return joinDate <= today;
        }
      ),
  });

  const [memberships, setMemberships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState("edit");
  const [selectedMembership, setSelectedMembership] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showBanUnbanModal, setShowBanUnbanModal] = useState(false);
  const [banUnbanAction, setBanUnbanAction] = useState("");
  const [membershipToBanUnban, setMembershipToBanUnban] = useState(null);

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
    fetchMemberships();
  }, []);

  const fetchMemberships = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/api/memberships`, {
        withCredentials: true,
      });
      setMemberships(response.data || []);
      setError("");
    } catch (error) {
      console.error("Error fetching memberships:", error);
      setError(t("membership.loadingError"));
    } finally {
      setLoading(false);
    }
  };

  const filteredMemberships = memberships.filter((membership) => {
    const matchesSearch =
      membership.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      membership.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      membership.phone.includes(searchTerm);

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && membership.status === "ACTIVE") ||
      (statusFilter !== "active" && membership.status !== "ACTIVE");

    return matchesSearch && matchesStatus;
  });

  const handleEditMembership = (membership) => {
    setModalType("edit");
    setSelectedMembership(membership);
    setValue("fullName", membership.fullName);
    setValue("email", membership.email);
    setValue("phone", membership.phone);
    setValue("joinDate", membership.joinDate || "");
    setShowModal(true);
  };

  const confirmBanUnban = (membership, action) => {
    setMembershipToBanUnban(membership);
    setBanUnbanAction(action);
    setShowBanUnbanModal(true);
  };

  const handleConfirmBanUnban = async () => {
    try {
      const newStatus = banUnbanAction === "ban" ? "INACTIVE" : "ACTIVE";
      await axios.patch(
        `${API_BASE_URL}/api/memberships/${membershipToBanUnban.membershipId}/status`,
        { status: newStatus }
      );
      alert(
        t(
          `membership.member${banUnbanAction === "ban" ? "Banned" : "Unbanned"}`
        )
      );
      setShowBanUnbanModal(false);
      setMembershipToBanUnban(null);
      setBanUnbanAction("");
      fetchMemberships();
    } catch (error) {
      console.error(`Error ${banUnbanAction} membership:`, error);
      const errorMessage =
        error.response?.data?.message || t(`membership.${banUnbanAction}Error`);
      alert(errorMessage);
    }
  };

  const onSubmit = async (data) => {
    try {
      if (modalType === "edit") {
        await axios.put(
          `${API_BASE_URL}/api/memberships/${selectedMembership.membershipId}`,
          { ...data, accountId: selectedMembership.accountId }
        );
        alert(t("membership.updateSuccess"));
      }
      setShowModal(false);
      fetchMemberships();
      reset();
    } catch (error) {
      console.error("Error saving membership:", error);
      const errorMessage =
        error.response?.data?.message || t("membership.saveError");
      alert(errorMessage);
    }
  };

  const updateLoyaltyPoints = async (membershipId, points) => {
    const newPoints = prompt(t("membership.enterNewPoints"), points);
    if (newPoints !== null && !isNaN(newPoints) && parseInt(newPoints) >= 0) {
      try {
        await axios.patch(
          `${API_BASE_URL}/api/memberships/${membershipId}/points`,
          { points: parseInt(newPoints) }
        );
        alert(t("membership.pointsUpdated"));
        fetchMemberships();
      } catch (error) {
        console.error("Error updating points:", error);
        const errorMessage =
          error.response?.data?.message || t("membership.updateError");
        alert(errorMessage);
      }
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return t("common.na");
    return new Date(dateString).toLocaleDateString("vi-VN");
  };

  if (loading) {
    return (
      <div className="admin-section">
        <div className="section-header">
          <h2 className="section-title">{t("membership.management")}</h2>
        </div>
        <div className="loading-container">
          <p>{t("common.loading")}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-section">
      <div className="section-header">
        <h2 className="section-title">{t("membership.management")}</h2>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="filters-container">
        <div className="filter-group">
          <input
            type="text"
            placeholder={t("membership.searchPlaceholder")}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="admin-search-input"
          />
        </div>
        <div className="filter-group">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="mem-filter-select"
          >
            <option value="all">{t("membership.allStatuses")}</option>
            <option value="active">{t("membership.active")}</option>
            <option value="banned">{t("membership.banned")}</option>
          </select>
        </div>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>{t("membership.id")}</th>
              <th>{t("membership.fullName")}</th>
              <th>{t("membership.email")}</th>
              <th>{t("membership.phone")}</th>
              <th>{t("membership.joinDate")}</th>
              <th>{t("membership.membershipLevel")}</th>
              <th>{t("membership.loyaltyPoints")}</th>
              <th>{t("membership.status")}</th>
              <th>{t("membership.actions")}</th>
            </tr>
          </thead>
          <tbody>
            {filteredMemberships.length === 0 ? (
              <tr>
                <td colSpan="9" className="no-data">
                  {t("membership.noMembers")}
                </td>
              </tr>
            ) : (
              filteredMemberships.map((membership) => (
                <tr key={membership.membershipId}>
                  <td>{membership.membershipId}</td>
                  <td>{membership.fullName}</td>
                  <td>{membership.email}</td>
                  <td>{membership.phone}</td>
                  <td>{formatDate(membership.joinDate)}</td>
                  <td>
                    <span className="membership-level-badge">
                      {membership.membershipLevel}
                    </span>
                  </td>
                  <td>
                    <span
                      className="points-badge clickable"
                      onClick={() =>
                        updateLoyaltyPoints(
                          membership.membershipId,
                          membership.loyaltyPoints
                        )
                      }
                      title={t("membership.updatePointsTitle")}
                    >
                      {membership.loyaltyPoints} {t("membership.points")}
                    </span>
                  </td>
                  <td>
                    <span
                      className={
                        membership.status === "ACTIVE"
                          ? "status-active"
                          : "status-banned"
                      }
                    >
                      {membership.status === "ACTIVE"
                        ? t("membership.active")
                        : t("membership.banned")}
                    </span>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button
                        onClick={() => handleEditMembership(membership)}
                        className="edit-button"
                        title={t("membership.editMember")}
                      >
                        {t("membership.edit")}
                      </button>
                      <button
                        onClick={() =>
                          confirmBanUnban(
                            membership,
                            membership.status === "ACTIVE" ? "ban" : "unban"
                          )
                        }
                        className={
                          membership.status === "ACTIVE"
                            ? "ban-button"
                            : "unban-button"
                        }
                        title={
                          membership.status === "ACTIVE"
                            ? t("membership.banMember")
                            : t("membership.unbanMember")
                        }
                      >
                        {membership.status === "ACTIVE"
                          ? t("membership.ban")
                          : t("membership.unban")}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="form-overlay">
          <div className="form-container">
            <div className="form-header">
              <h3 className="form-title">{t("membership.editMember")}</h3>
              <button
                className="close-button"
                onClick={() => setShowModal(false)}
              >
                ×
              </button>
            </div>
            <div className="form-grid">
              <form onSubmit={handleSubmit(onSubmit)} className="modal-form">
                <div className="input-group">
                  <label className="form-label">
                    {t("membership.fullName")} *
                  </label>
                  <input
                    {...register("fullName")}
                    type="text"
                    className={`input-field ${errors.fullName ? "error" : ""}`}
                    placeholder={t("membership.fullNamePlaceholder")}
                  />
                  {errors.fullName && (
                    <span className="error-text">
                      {errors.fullName.message}
                    </span>
                  )}
                </div>
                <div className="input-group">
                  <label className="form-label">
                    {t("membership.email")} *
                  </label>
                  <input
                    {...register("email")}
                    type="email"
                    className={`input-field ${errors.email ? "error" : ""}`}
                    placeholder={t("membership.emailPlaceholder")}
                  />
                  {errors.email && (
                    <span className="error-text">{errors.email.message}</span>
                  )}
                </div>
                <div className="input-group">
                  <label className="form-label">
                    {t("membership.phone")} *
                  </label>
                  <input
                    {...register("phone")}
                    type="tel"
                    className={`input-field ${errors.phone ? "error" : ""}`}
                    placeholder={t("membership.phonePlaceholder")}
                  />
                  {errors.phone && (
                    <span className="error-text">{errors.phone.message}</span>
                  )}
                </div>
                <div className="input-group">
                  <label className="form-label">
                    {t("membership.joinDate")}
                  </label>
                  <input
                    {...register("joinDate")}
                    type="date"
                    className={`input-field ${errors.joinDate ? "error" : ""}`}
                  />
                  {errors.joinDate && (
                    <span className="error-text">
                      {errors.joinDate.message}
                    </span>
                  )}
                </div>
              </form>
            </div>
            <div
              className="form-actions"
              style={{ marginBottom: "10px", marginRight: "10px" }}
            >
              <button
                onClick={handleSubmit(onSubmit)}
                className="submit-button"
              >
                {t("common.update")}
              </button>
              <button
                onClick={() => setShowModal(false)}
                className="cancel-button"
              >
                {t("common.cancel")}
              </button>
            </div>
          </div>
        </div>
      )}

      {showBanUnbanModal && (
        <div className="form-overlay">
          <div className="form-container">
            <div className="form-header">
              <h3 className="form-title">
                {t(
                  `membership.confirm${
                    banUnbanAction === "ban" ? "Ban" : "Unban"
                  }`
                )}
              </h3>
              <button
                className="close-button"
                onClick={() => setShowBanUnbanModal(false)}
              >
                ×
              </button>
            </div>
            <div className="admin-modal-text" style={{ marginLeft: "25px" }}>
              <p>
                {t(
                  `membership.confirm${
                    banUnbanAction === "ban" ? "Ban" : "Unban"
                  }Message`
                )}
                <strong>{membershipToBanUnban?.fullName}</strong>?
              </p>
            </div>
            <div
              className="form-actions"
              style={{ marginBottom: "10px", marginRight: "10px" }}
            >
              <button onClick={handleConfirmBanUnban} className="submit-button">
                {t("common.ok")}
              </button>
              <button
                onClick={() => setShowBanUnbanModal(false)}
                className="cancel-button"
              >
                {t("common.cancel")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
