import React, { useState } from "react";
import api from "../api/api";
import "./HomePage.css";

function AddCategoryPage() {
  const [name, setName] = useState("");
  const [image, setImage] = useState(null);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccess("");
    setError("");
    const formData = new FormData();
    formData.append("name", name);
    if (image) formData.append("image", image);

    try {
      await api.post("categories/", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      setSuccess("Category added!");
      setName("");
      setImage(null);
    } catch {
      setError("Failed to add category.");
    }
  };

  return (
    <div className="container py-5">
      <h2>Add Category</h2>
      {success && <div className="alert alert-success">{success}</div>}
      {error && <div className="alert alert-danger">{error}</div>}
      <form onSubmit={handleSubmit}>
        <input
          className="form-control mb-2"
          placeholder="Category Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <input
          type="file"
          className="form-control mb-2"
          onChange={(e) => setImage(e.target.files[0])}
        />
        <button className="btn btn-primary" type="submit">
          Add Category
        </button>
      </form>
    </div>
  );
}

export default AddCategoryPage;