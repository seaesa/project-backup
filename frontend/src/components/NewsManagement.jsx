import React, { useState, useEffect } from "react";
import axios from "axios";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useTranslation } from "react-i18next";

export default function NewsManagement({ currentUser }) {
  const { t } = useTranslation();

  // Validation schema
  const newsSchema = yup.object().shape({
    title: yup.string().required(t("news.titleRequired")),
    content: yup.string().required(t("news.contentRequired")),
    category: yup
      .string()
      .required(t("news.categoryRequired"))
      .oneOf(["news", "promotion", "event"], t("news.categoryInvalid")),
    publishDate: yup.string().required(t("news.publishDateRequired")),
    imageUrl: yup.string().required(t("news.imageRequired")),
  });

  const API_BASE_URL = "http://localhost:8080";

  const [newsItems, setNewsItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [editingNews, setEditingNews] = useState(null);
  const [newsToDelete, setNewsToDelete] = useState(null);

  // React Hook Form
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(newsSchema),
    defaultValues: {
      title: "",
      content: "",
      category: "news",
      imageUrl: "",
      publishDate: new Date().toISOString().split("T")[0],
      featured: false,
    },
  });

  const watchedImageUrl = watch("imageUrl");

  // Fetch news list
  const fetchNews = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/api/news`, {
        headers: { Authorization: `Bearer ${currentUser.token}` },
      });
      setNewsItems(response.data || []);
      setError(null);
    } catch (err) {
      console.error("Error fetching news:", err);
      setError(t("news.loadingError"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser?.token) {
      fetchNews();
    }
  }, [currentUser]);

  // Modal handlers
  const openAddModal = () => {
    reset({
      title: "",
      content: "",
      category: "news",
      imageUrl: "",
      publishDate: new Date().toISOString().split("T")[0],
      featured: false,
    });
    setEditingNews(null);
    setShowAddModal(true);
    setError(null);
  };

  const openEditModal = (news) => {
    setEditingNews(news);
    reset({
      title: news.title || "",
      content: news.content || "",
      category: news.category || "news",
      imageUrl: news.imageUrl || "",
      publishDate: news.publishDate
        ? news.publishDate
        : new Date().toISOString().split("T")[0],
      featured: news.featured || false,
    });
    setShowEditModal(true);
    setError(null);
  };

  const openDeleteModal = (news) => {
    setNewsToDelete(news);
    setShowDeleteModal(true);
  };

  const closeAllModals = () => {
    setShowAddModal(false);
    setShowEditModal(false);
    setShowDeleteModal(false);
    setEditingNews(null);
    setNewsToDelete(null);
    setError(null);
    setSuccessMessage(null);
  };

  // Handle image upload to Cloudinary
  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      setUploadingImage(true);
      const formData = new FormData();
      formData.append("file", file);
      formData.append("upload_preset", "unsigned_preset");
      formData.append("folder", "CIMS_news");
      const response = await fetch(
        "https://api.cloudinary.com/v1_1/dzaja457b/image/upload",
        {
          method: "POST",
          body: formData,
        }
      );
      // uyen

      const data = await response.json();

      if (data.secure_url) {
        setValue("imageUrl", data.secure_url);
        setSuccessMessage(t("news.imageUploadSuccess"));
        setTimeout(() => setSuccessMessage(null), 3000);
        setError(null);
      } else {
        throw new Error("Failed to get secure URL from Cloudinary");
      }
    } catch (err) {
      console.error("Upload error:", err);
      setError(err.message);
    } finally {
      setUploadingImage(false);
    }
  };

  // Handle form submission
  const onSubmit = async (data) => {
    const payload = {
      title: data.title,
      content: data.content,
      category: data.category,
      imageUrl: data.imageUrl,
      publishDate: data.publishDate,
      featured: data.featured || false,
      active: true,
    };

    try {
      if (editingNews) {
        await axios.put(`${API_BASE_URL}/api/news/${editingNews.id}`, payload, {
          headers: { Authorization: `Bearer ${currentUser.token}` },
        });
        setSuccessMessage(t("news.newsUpdated"));
        setShowEditModal(false);
      } else {
        await axios.post(`${API_BASE_URL}/api/news`, payload, {
          headers: { Authorization: `Bearer ${currentUser.token}` },
        });
        setSuccessMessage(t("news.newsAdded"));
        setShowAddModal(false);
      }

      await fetchNews();
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      console.error("Error saving news:", err);
      setError(
        t("news.saveError") + (err.response?.data?.message || err.message)
      );
    }
  };

  // Handle delete news
  const handleDeleteNews = async () => {
    if (!newsToDelete) return;

    try {
      setLoading(true);
      await axios.delete(`${API_BASE_URL}/api/news/${newsToDelete.id}`, {
        headers: { Authorization: `Bearer ${currentUser.token}` },
      });

      setSuccessMessage(t("news.newsDeleted"));
      await fetchNews();
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      console.error("Error deleting news:", err);
      setError(
        t("news.deleteError") + (err.response?.data?.message || err.message)
      );
    } finally {
      setLoading(false);
      setShowDeleteModal(false);
      setNewsToDelete(null);
    }
  };

  const getCategoryName = (category) => {
    switch (category) {
      case "news":
        return t("news.newsType");
      case "promotion":
        return t("news.promotionType");
      case "event":
        return t("news.eventType");
      default:
        return t("news.otherType");
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return t("common.na");
    return new Date(dateString).toLocaleDateString("vi-VN");
  };

  return (
    <div>
      <div className="section-header">
        <h2 className="section-title">{t("news.management")}</h2>
        <button onClick={openAddModal} className="add-button">
          {t("news.addNews")}
        </button>
      </div>

      {/* Success/Error Messages */}
      {successMessage && (
        <div className="success-message">{successMessage}</div>
      )}
      {error && <div className="error-message">{error}</div>}

      {/* News Table */}
      <div className="table-container">
        {loading && !showAddModal && !showEditModal ? (
          <div style={{ textAlign: "center", padding: "20px" }}>
            {t("common.loading")}
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>{t("news.image")}</th>
                <th>{t("news.title")}</th>
                <th>{t("news.category")}</th>
                <th>{t("news.publishDate")}</th>
                <th>{t("news.views")}</th>
                <th>{t("news.status")}</th>
                <th>{t("common.actions")}</th>
              </tr>
            </thead>
            <tbody>
              {newsItems.length === 0 ? (
                <tr>
                  <td
                    colSpan="7"
                    style={{ textAlign: "center", padding: "20px" }}
                  >
                    {t("news.noNews")}
                  </td>
                </tr>
              ) : (
                newsItems.map((news) => (
                  <tr key={news.id}>
                    <td>
                      {news.imageUrl && (
                        <img
                          src={news.imageUrl}
                          alt={news.title}
                          style={{
                            width: "60px",
                            height: "40px",
                            objectFit: "cover",
                            borderRadius: "4px",
                          }}
                        />
                      )}
                    </td>
                    <td style={{ maxWidth: "200px" }}>
                      <div
                        style={{
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {news.title}
                      </div>
                    </td>
                    <td>
                      <span
                        className={
                          news.category === "news"
                            ? "status-news"
                            : news.category === "promotion"
                            ? "status-promotion"
                            : "status-event"
                        }
                      >
                        {getCategoryName(news.category)}
                      </span>
                    </td>
                    <td>{formatDate(news.publishDate || news.createdAt)}</td>
                    <td>{news.views || 0}</td>
                    <td>
                      <span
                        className={
                          news.active ? "status-active" : "status-inactive"
                        }
                      >
                        {news.active ? t("news.active") : t("news.inactive")}
                      </span>
                      {news.featured && (
                        <span
                          style={{
                            marginLeft: "8px",
                            padding: "2px 6px",
                            background: "#fbbf24",
                            color: "#92400e",
                            borderRadius: "4px",
                            fontSize: "12px",
                          }}
                        >
                          {t("news.featured")}
                        </span>
                      )}
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button
                          onClick={() => openEditModal(news)}
                          className="edit-button"
                        >
                          {t("common.edit")}
                        </button>
                        <button
                          onClick={() => openDeleteModal(news)}
                          className="delete-button"
                        >
                          {t("common.delete")}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Add Form */}
      {showAddModal && (
        <div className="form-overlay">
          <div className="form-container">
            <div className="form-header">
              <h3 className="form-title">{t("news.addNewNews")}</h3>
              <button className="close-button" onClick={closeAllModals}>
                ×
              </button>
            </div>
            <form onSubmit={handleSubmit(onSubmit)} className="form-grid">
              <div className="input-group">
                <label className="input-label">{t("news.title")} *</label>
                <input
                  {...register("title")}
                  type="text"
                  className="input-field"
                  placeholder={t("news.enterTitle")}
                  required
                />
                {errors.title && (
                  <span style={{ color: "#ff1744", fontSize: "0.875rem" }}>
                    {errors.title.message}
                  </span>
                )}
              </div>
              <div className="input-group">
                <label className="input-label">{t("news.content")} *</label>
                <textarea
                  {...register("content")}
                  className="input-field"
                  placeholder={t("news.enterContent")}
                  rows="4"
                  required
                />
                {errors.content && (
                  <span style={{ color: "#ff1744", fontSize: "0.875rem" }}>
                    {errors.content.message}
                  </span>
                )}
              </div>
              <div className="input-group">
                <label className="input-label">{t("news.category")}</label>
                <select {...register("category")} className="input-field">
                  <option value="news">{t("news.newsType")}</option>
                  <option value="promotion">{t("news.promotionType")}</option>
                  <option value="event">{t("news.eventType")}</option>
                </select>
                {errors.category && (
                  <span style={{ color: "#ff1744", fontSize: "0.875rem" }}>
                    {errors.category.message}
                  </span>
                )}
              </div>
              <div className="input-group">
                <label className="input-label">{t("news.publishDate")}</label>
                <input
                  {...register("publishDate")}
                  type="date"
                  className="input-field"
                  required
                />
                {errors.publishDate && (
                  <span style={{ color: "#ff1744", fontSize: "0.875rem" }}>
                    {errors.publishDate.message}
                  </span>
                )}
              </div>
              <div className="input-group">
                <label className="input-label">{t("news.image")} *</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="input-field"
                  disabled={uploadingImage}
                />
                {uploadingImage && (
                  <p style={{ color: "blue" }}>{t("news.uploadingImage")}</p>
                )}
                {watchedImageUrl && (
                  <div style={{ marginTop: "10px" }}>
                    <p style={{ color: "green" }}>{t("news.imageUploaded")}</p>
                    <img
                      src={watchedImageUrl}
                      alt="Preview"
                      style={{
                        width: "200px",
                        height: "auto",
                        border: "1px solid #ccc",
                      }}
                    />
                  </div>
                )}
                {errors.imageUrl && (
                  <span style={{ color: "#ff1744", fontSize: "0.875rem" }}>
                    {errors.imageUrl.message}
                  </span>
                )}
              </div>
              <div className="input-group">
                <label className="input-label">
                  <input
                    {...register("featured")}
                    type="checkbox"
                    style={{ marginRight: "8px" }}
                  />
                  {t("news.featured")}
                </label>
              </div>
              <div className="form-actions">
                <button
                  type="submit"
                  className="submit-button"
                  disabled={isSubmitting || uploadingImage}
                >
                  {t("news.add")}
                </button>
                <button
                  type="button"
                  onClick={closeAllModals}
                  className="cancel-button"
                >
                  {t("common.cancel")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Form */}
      {showEditModal && (
        <div className="form-overlay">
          <div className="form-container">
            <div className="form-header">
              <h3 className="form-title">{t("news.editNews")}</h3>
              <button className="close-button" onClick={closeAllModals}>
                ×
              </button>
            </div>
            <form onSubmit={handleSubmit(onSubmit)} className="form-grid">
              <div className="input-group">
                <label className="input-label">{t("news.title")} *</label>
                <input
                  {...register("title")}
                  type="text"
                  className="input-field"
                  placeholder={t("news.enterTitle")}
                  required
                />
                {errors.title && (
                  <span style={{ color: "#ff1744", fontSize: "0.875rem" }}>
                    {errors.title.message}
                  </span>
                )}
              </div>
              <div className="input-group">
                <label className="input-label">{t("news.content")} *</label>
                <textarea
                  {...register("content")}
                  className="input-field"
                  placeholder={t("news.enterContent")}
                  rows="4"
                  required
                />
                {errors.content && (
                  <span style={{ color: "#ff1744", fontSize: "0.875rem" }}>
                    {errors.content.message}
                  </span>
                )}
              </div>
              <div className="input-group">
                <label className="input-label">{t("news.category")}</label>
                <select {...register("category")} className="input-field">
                  <option value="news">{t("news.newsType")}</option>
                  <option value="promotion">{t("news.promotionType")}</option>
                  <option value="event">{t("news.eventType")}</option>
                </select>
                {errors.category && (
                  <span style={{ color: "#ff1744", fontSize: "0.875rem" }}>
                    {errors.category.message}
                  </span>
                )}
              </div>
              <div className="input-group">
                <label className="input-label">{t("news.publishDate")}</label>
                <input
                  {...register("publishDate")}
                  type="date"
                  className="input-field"
                  required
                />
                {errors.publishDate && (
                  <span style={{ color: "#ff1744", fontSize: "0.875rem" }}>
                    {errors.publishDate.message}
                  </span>
                )}
              </div>
              <div className="input-group">
                <label className="input-label">{t("news.image")} *</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="input-field"
                  disabled={uploadingImage}
                />
                {uploadingImage && (
                  <p style={{ color: "blue" }}>{t("news.uploadingImage")}</p>
                )}
                {watchedImageUrl && (
                  <div style={{ marginTop: "10px" }}>
                    <p style={{ color: "green" }}>{t("news.imageUploaded")}</p>
                    <img
                      src={watchedImageUrl}
                      alt="Preview"
                      style={{
                        width: "200px",
                        height: "auto",
                        border: "1px solid #ccc",
                      }}
                    />
                  </div>
                )}
                {errors.imageUrl && (
                  <span style={{ color: "#ff1744", fontSize: "0.875rem" }}>
                    {errors.imageUrl.message}
                  </span>
                )}
              </div>
              <div className="input-group">
                <label className="input-label">
                  <input
                    {...register("featured")}
                    type="checkbox"
                    style={{ marginRight: "8px" }}
                  />
                  {t("news.featured")}
                </label>
              </div>
              <div className="form-actions">
                <button
                  type="submit"
                  className="submit-button"
                  disabled={isSubmitting || uploadingImage}
                >
                  {t("news.update")}
                </button>
                <button
                  type="button"
                  onClick={closeAllModals}
                  className="cancel-button"
                >
                  {t("common.cancel")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && newsToDelete && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3 className="modal-title">{t("news.confirmDelete")}</h3>
            <p className="modal-text">
              {t("news.confirmDeleteMessage")} "{newsToDelete.title}"?
            </p>
            <div className="modal-actions">
              <button
                onClick={handleDeleteNews}
                className="submit-button"
                disabled={loading}
              >
                {loading ? t("news.deleting") : t("common.ok")}
              </button>
              <button onClick={closeAllModals} className="cancel-button">
                {t("common.cancel")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
