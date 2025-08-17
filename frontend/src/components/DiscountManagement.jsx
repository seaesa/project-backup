import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import axios from "axios";
import "../style/AdminPage.css"; // Sử dụng CSS chung từ AdminPage

function DiscountManagement() {
  const { t } = useTranslation();
  const [discounts, setDiscounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingDiscount, setEditingDiscount] = useState(null);

  const [formData, setFormData] = useState({
    discountCode: "",
    description: "",
    discountPercentage: 1,
    startDate: "",
    endDate: "",
    usageLimit: 999,
    pointCost: 0,
    isActive: true,
  });

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const getToken = () => localStorage.getItem("token") || null;

  useEffect(() => {
    fetchDiscounts();
  }, []);

  // khanh nu

  const fetchDiscounts = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = getToken();
      const res = await axios.get("/api/discounts/data", {});
      setDiscounts(res.data);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || t("discounts.loadError"));
    } finally {
      setLoading(false);
    }
  };

  const openAddModal = () => {
    setFormData({
      discountCode: "",
      description: "",
      discountPercentage: 1,
      startDate: new Date().toISOString().slice(0, 10),
      endDate: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
      usageLimit: 999,
      pointCost: 0,
      isActive: true,
    });
    setShowAddModal(true);
  };

  const openEditModal = (discount) => {
    if (isExpired(discount)) {
      setError(t("discounts.expiredError"));
      setTimeout(() => setError(null), 5000);
      return;
    }
    setEditingDiscount(discount);
    setFormData({
      discountCode: discount.discountCode,
      description: discount.description,
      discountPercentage: discount.discountPercentage,
      startDate: discount.startDate?.slice(0, 10) || "",
      endDate: discount.endDate?.slice(0, 10) || "",
      usageLimit: discount.usageLimit,
      pointCost: discount.pointCost ?? 0,
      isActive: discount.isActive,
    });
    setShowEditModal(true);
  };

  const handleFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        name === "isActive"
          ? value === "true"
          : type === "checkbox"
          ? checked
          : type === "number"
          ? Number(value)
          : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = getToken();
      const method = editingDiscount ? "put" : "post";
      const url = editingDiscount
        ? `/api/discounts/${editingDiscount.discountID}`
        : "/api/discounts";

      const headers = {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      };

      const res = await axios({
        method,
        url,
        headers,
        data: formData,
      });

      setSuccessMessage(res.data.message || t("discounts.saveSuccess"));
      setShowAddModal(false);
      setShowEditModal(false);
      setEditingDiscount(null);
      fetchDiscounts();
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || t("discounts.saveError"));
      setTimeout(() => setError(null), 5000);
    }
  };

  const isExpired = (discount) => {
    const now = new Date();
    const endDate = new Date(discount.endDate);
    return endDate < now;
  };

  const closeAllModals = () => {
    setShowAddModal(false);
    setShowEditModal(false);
    setEditingDiscount(null);
    setError(null);
  };

  const paginate = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  const getPaginationRange = (currentPage, totalPages, siblingCount = 1) => {
    const totalPageNumbers = siblingCount * 2 + 5;

    if (totalPages <= totalPageNumbers) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const leftSiblingIndex = Math.max(currentPage - siblingCount, 2);
    const rightSiblingIndex = Math.min(
      currentPage + siblingCount,
      totalPages - 1
    );

    const showLeftDots = leftSiblingIndex > 2;
    const showRightDots = rightSiblingIndex < totalPages - 1;

    const range = [];

    range.push(1);

    if (showLeftDots) {
      range.push("...");
    }

    for (let i = leftSiblingIndex; i <= rightSiblingIndex; i++) {
      range.push(i);
    }

    if (showRightDots) {
      range.push("...");
    }

    range.push(totalPages);

    return range;
  };

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentDiscounts = discounts.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(discounts.length / itemsPerPage);

  return (
    <div>
      <div className="section-header">
        <h2 className="section-title">{t("discounts.management")}</h2>
        <button className="add-button" onClick={openAddModal}>
          {t("discounts.addDiscountCode")}
        </button>
      </div>

      {successMessage && (
        <div className="success-message">{successMessage}</div>
      )}
      {error && <div className="error-message">{error}</div>}
      {loading && <div className="loading-state">{t("discounts.loading")}</div>}

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>{t("discounts.discountCode")}</th>
              <th>{t("discounts.description")}</th>
              <th>{t("discounts.percentage")}</th>
              <th>{t("discounts.startDate")}</th>
              <th>{t("discounts.endDate")}</th>
              <th>{t("discounts.limit")}</th>
              <th>{t("discounts.pointCost")}</th>
              <th>{t("discounts.status")}</th>
              <th>{t("discounts.actions")}</th>
            </tr>
          </thead>
          <tbody>
            {currentDiscounts.map((discount) => (
              <tr key={discount.discountID}>
                <td>{discount.discountCode}</td>
                <td>{discount.description}</td>
                <td>{discount.discountPercentage}%</td>
                <td>{discount.startDate?.slice(0, 10)}</td>
                <td>{discount.endDate?.slice(0, 10)}</td>
                <td>
                  {discount.usageLimit === 999
                    ? t("discounts.unlimited")
                    : discount.usageLimit}
                </td>
                <td>{discount.pointCost ?? 0}</td>
                <td>
                  <span
                    className={
                      discount.isActive ? "status-active" : "status-inactive"
                    }
                  >
                    {discount.isActive
                      ? t("discounts.statusActive")
                      : t("discounts.statusInactive")}
                  </span>
                </td>
                <td>
                  <div className="action-buttons">
                    <button
                      className="edit-button"
                      onClick={() => openEditModal(discount)}
                    >
                      {t("discounts.editButton")}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {discounts.length > itemsPerPage && (
        <div className="pagination-controls">
          <button
            className="pagination-button"
            onClick={() => paginate(currentPage - 1)}
            disabled={currentPage === 1}
          >
            {t("discounts.previous")}
          </button>
          {getPaginationRange(currentPage, totalPages).map((item, index) =>
            item === "..." ? (
              <span key={`dots-${index}`} className="pagination-ellipsis">
                ...
              </span>
            ) : (
              <button
                key={item}
                className={`pagination-button ${
                  currentPage === item ? "active" : ""
                }`}
                onClick={() => paginate(item)}
              >
                {item}
              </button>
            )
          )}
          <button
            className="pagination-button"
            onClick={() => paginate(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            {t("discounts.next")}
          </button>
          <span className="pagination-info">
            {t("discounts.totalDiscounts", { count: discounts.length })}
          </span>
        </div>
      )}

      {/* Modal Thêm */}
      {showAddModal && (
        <div className="form-overlay" onClick={closeAllModals}>
          <div className="form-container" onClick={(e) => e.stopPropagation()}>
            <div className="form-header">
              <h3 className="form-title">{t("discounts.addNewDiscount")}</h3>
              <button className="close-button" onClick={closeAllModals}>
                ×
              </button>
            </div>
            <form onSubmit={handleSubmit} className="form-grid">
              <div className="input-group">
                <label className="input-label">
                  {t("discounts.discountCodeLabel")}
                </label>
                <input
                  name="discountCode"
                  type="text"
                  value={formData.discountCode}
                  onChange={handleFormChange}
                  className="input-field"
                  placeholder={t("discounts.discountCodePlaceholder")}
                  required
                />
              </div>
              <div className="input-group">
                <label className="input-label">
                  {t("discounts.description")}
                </label>
                <input
                  name="description"
                  type="text"
                  value={formData.description}
                  onChange={handleFormChange}
                  className="input-field"
                  placeholder={t("discounts.descriptionPlaceholder")}
                />
              </div>
              <div className="input-group">
                <label className="input-label">
                  {t("discounts.percentageLabel")}
                </label>
                <input
                  name="discountPercentage"
                  type="number"
                  min="1"
                  max="100"
                  value={formData.discountPercentage}
                  onChange={handleFormChange}
                  className="input-field"
                  required
                />
              </div>
              <div className="input-group">
                <label className="input-label">
                  {t("discounts.startDateLabel")}
                </label>
                <input
                  name="startDate"
                  type="date"
                  value={formData.startDate}
                  onChange={handleFormChange}
                  className="input-field"
                  required
                />
              </div>
              <div className="input-group">
                <label className="input-label">
                  {t("discounts.endDateLabel")}
                </label>
                <input
                  name="endDate"
                  type="date"
                  value={formData.endDate}
                  onChange={handleFormChange}
                  className="input-field"
                  required
                />
              </div>
              <div className="input-group">
                <label className="input-label">
                  {t("discounts.usageLimitLabel")}
                </label>
                <input
                  name="usageLimit"
                  type="number"
                  min="1"
                  value={formData.usageLimit}
                  onChange={handleFormChange}
                  className="input-field"
                  placeholder={t("discounts.usageLimitPlaceholder")}
                  required
                />
                <small className="text-muted">
                  {t("discounts.usageLimitNote")}
                </small>
              </div>
              <div className="input-group">
                <label className="input-label">
                  {t("discounts.pointCost")}
                </label>
                <input
                  name="pointCost"
                  type="number"
                  min="0"
                  value={formData.pointCost}
                  onChange={handleFormChange}
                  className="input-field"
                  placeholder={t("discounts.pointCostPlaceholder")}
                  required
                />
              </div>
              <div className="input-group">
                <label className="input-label">
                  {t("discounts.statusLabel")}
                </label>
                <select
                  name="isActive"
                  value={String(formData.isActive)}
                  onChange={handleFormChange}
                  className="input-field"
                >
                  <option value="true">{t("discounts.statusActive")}</option>
                  <option value="false">{t("discounts.statusInactive")}</option>
                </select>
              </div>
              <div className="form-actions">
                <button type="submit" className="submit-button">
                  {t("discounts.addButton")}
                </button>
                <button
                  type="button"
                  onClick={closeAllModals}
                  className="cancel-button"
                >
                  {t("discounts.cancelButton")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Sửa */}
      {showEditModal && (
        <div className="form-overlay" onClick={closeAllModals}>
          <div className="form-container" onClick={(e) => e.stopPropagation()}>
            <div className="form-header">
              <h3 className="form-title">{t("discounts.editDiscount")}</h3>
              <button className="close-button" onClick={closeAllModals}>
                ×
              </button>
            </div>
            <form onSubmit={handleSubmit} className="form-grid">
              <div className="input-group">
                <label className="input-label">
                  {t("discounts.discountCodeLabel")}
                </label>
                <input
                  name="discountCode"
                  type="text"
                  value={formData.discountCode}
                  onChange={handleFormChange}
                  className="input-field"
                  placeholder={t("discounts.discountCodePlaceholder")}
                  required
                />
              </div>
              <div className="input-group">
                <label className="input-label">
                  {t("discounts.description")}
                </label>
                <input
                  name="description"
                  type="text"
                  value={formData.description}
                  onChange={handleFormChange}
                  className="input-field"
                  placeholder={t("discounts.descriptionPlaceholder")}
                />
              </div>
              <div className="input-group">
                <label className="input-label">
                  {t("discounts.percentageLabel")}
                </label>
                <input
                  name="discountPercentage"
                  type="number"
                  min="1"
                  max="100"
                  value={formData.discountPercentage}
                  onChange={handleFormChange}
                  className="input-field"
                  required
                />
              </div>
              <div className="input-group">
                <label className="input-label">
                  {t("discounts.startDateLabel")}
                </label>
                <input
                  name="startDate"
                  type="date"
                  value={formData.startDate}
                  onChange={handleFormChange}
                  className="input-field"
                  required
                />
              </div>
              <div className="input-group">
                <label className="input-label">
                  {t("discounts.endDateLabel")}
                </label>
                <input
                  name="endDate"
                  type="date"
                  value={formData.endDate}
                  onChange={handleFormChange}
                  className="input-field"
                  required
                />
              </div>
              <div className="input-group">
                <label className="input-label">
                  {t("discounts.usageLimitLabel")}
                </label>
                <input
                  name="usageLimit"
                  type="number"
                  min="1"
                  value={formData.usageLimit}
                  onChange={handleFormChange}
                  className="input-field"
                  placeholder={t("discounts.usageLimitPlaceholder")}
                  required
                />
                <small className="text-muted">
                  {t("discounts.usageLimitNote")}
                </small>
              </div>
              <div className="input-group">
                <label className="input-label">
                  {t("discounts.pointCost")}
                </label>
                <input
                  name="pointCost"
                  type="number"
                  min="0"
                  value={formData.pointCost}
                  onChange={handleFormChange}
                  className="input-field"
                  placeholder={t("discounts.pointCostPlaceholder")}
                  required
                />
              </div>
              <div className="input-group">
                <label className="input-label">
                  {t("discounts.statusLabel")}
                </label>
                <select
                  name="isActive"
                  value={String(formData.isActive)}
                  onChange={handleFormChange}
                  className="input-field"
                >
                  <option value="true">{t("discounts.statusActive")}</option>
                  <option value="false">{t("discounts.statusInactive")}</option>
                </select>
              </div>
              <div className="form-actions">
                <button type="submit" className="submit-button">
                  {t("discounts.updateButton")}
                </button>
                <button
                  type="button"
                  onClick={closeAllModals}
                  className="cancel-button"
                >
                  {t("discounts.cancelButton")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default DiscountManagement;
