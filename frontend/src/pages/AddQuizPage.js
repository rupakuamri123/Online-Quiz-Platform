// import React, { useState, useEffect } from "react";
// import api from "../api/api";

// function AddQuizPage() {
//   const [title, setTitle] = useState("");
//   const [category, setCategory] = useState("");
//   const [categories, setCategories] = useState([]);
//   const [duration, setDuration] = useState(10);
//   const [level, setLevel] = useState("");
//   const [success, setSuccess] = useState("");
//   const [error, setError] = useState("");

//   useEffect(() => {
//     api.get("categories/").then(res => setCategories(res.data));
//   }, []);

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setSuccess("");
//     setError("");
//     try {
//       await api.post("quizzes/", {
//         title,
//         category: parseInt(category),
//         duration_minutes: duration,
//         level
//       });
//       setSuccess("Quiz added!");
//       setTitle("");
//       setCategory("");
//       setDuration(10);
//       setLevel("");
//     } catch (err) {
//       setError(
//   err.response?.data?.error ||
//   JSON.stringify(err.response?.data) ||
//   "Failed to add quiz."
// );
//     }
//   };

//   return (
//     <div className="container py-5">
//       <h2>Add Quiz</h2>
//       {success && <div className="alert alert-success">{success}</div>}
//       {error && <div className="alert alert-danger">{error}</div>}
//       <form onSubmit={handleSubmit}>
//         <input
//           className="form-control mb-2"
//           placeholder="Quiz Title"
//           value={title}
//           onChange={(e) => setTitle(e.target.value)}
//           required
//         />
//         <select
//           className="form-control mb-2"
//           value={category}
//           onChange={(e) => setCategory(e.target.value)}
//           required
//         >
//           <option value="">Select Category</option>
//           {categories.map(cat => (
//             <option key={cat.id} value={cat.id}>{cat.name} (ID: {cat.id})</option>
//           ))}
//         </select>
//         <input
//           type="number"
//           className="form-control mb-2"
//           placeholder="Duration (minutes)"
//           value={duration}
//           onChange={(e) => setDuration(e.target.value)}
//           required
//         />
//         <input
//           className="form-control mb-2"
//           placeholder="Level"
//           value={level}
//           onChange={(e) => setLevel(e.target.value)}
//           required
//         />
//         <button className="btn btn-primary" type="submit">
//           Add Quiz
//         </button>
//       </form>
//     </div>
//   );
// }

// export default AddQuizPage;

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";

function AddQuizPage() {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [categories, setCategories] = useState([]);
  const [duration, setDuration] = useState(10);
  const [level, setLevel] = useState("easy");
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Fetch categories
    api
      .get("categories/")
      .then((res) => setCategories(res.data))
      .catch((err) => {
        console.error("Error fetching categories:", err);
        setError("Failed to load categories");
      });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccess("");
    setError("");
    setLoading(true);

    // Validate inputs
    if (!title.trim()) {
      setError("Quiz title is required");
      setLoading(false);
      return;
    }

    if (!category) {
      setError("Please select a category");
      setLoading(false);
      return;
    }

    if (!level) {
      setError("Please select a difficulty level");
      setLoading(false);
      return;
    }

    try {
      await api.post("quizzes/", {
        title: title.trim(),
        category_id: parseInt(category),
        duration_minutes: parseInt(duration),
        level: level,
      });

      setSuccess("Quiz added successfully!");
      // Reset form
      setTitle("");
      setCategory("");
      setDuration(10);
      setLevel("easy");

      // Redirect after 1.5 seconds
      setTimeout(() => {
        navigate("/quizzes");
      }, 1500);
    } catch (err) {
      console.error("Error adding quiz:", err);

      // Better error handling
      if (err.response?.status === 401) {
        setError("You must be logged in to create a quiz");
      } else if (err.response?.data) {
        // Handle validation errors
        const errorData = err.response.data;
        if (typeof errorData === "object") {
          const errorMessages = Object.entries(errorData)
            .map(([key, value]) => {
              if (Array.isArray(value)) {
                return `${key}: ${value.join(", ")}`;
              }
              return `${key}: ${value}`;
            })
            .join("\n");
          setError(errorMessages);
        } else {
          setError(
            errorData.error ||
            errorData.message ||
            "Failed to add quiz. Please try again."
          );
        }
      } else if (err.message) {
        setError(err.message);
      } else {
        setError("Failed to add quiz. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row">
        <div className="col-md-8 mx-auto">
          <h2 className="mb-4">Add New Quiz</h2>

          {success && (
            <div
              className="alert alert-success alert-dismissible fade show"
              role="alert"
            >
              {success}
              <button
                type="button"
                className="btn-close"
                onClick={() => setSuccess("")}
              ></button>
            </div>
          )}

          {error && (
            <div
              className="alert alert-danger alert-dismissible fade show"
              role="alert"
            >
              <pre
                style={{
                  whiteSpace: "pre-wrap",
                  wordBreak: "break-word",
                  margin: 0,
                }}
              >
                {error}
              </pre>
              <button
                type="button"
                className="btn-close"
                onClick={() => setError("")}
              ></button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="card p-4 shadow-sm">
            <div className="mb-3">
              <label htmlFor="title" className="form-label">
                Quiz Title <span className="text-danger">*</span>
              </label>
              <input
                id="title"
                type="text"
                className="form-control"
                placeholder="Enter quiz title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                disabled={loading}
              />
            </div>

            <div className="mb-3">
              <label htmlFor="category" className="form-label">
                Category <span className="text-danger">*</span>
              </label>
              <select
                id="category"
                className="form-control"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
                disabled={loading || categories.length === 0}
              >
                <option value="">-- Select a Category --</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              {categories.length === 0 && (
                <small className="text-muted">Loading categories...</small>
              )}
            </div>

            <div className="mb-3">
              <label htmlFor="duration" className="form-label">
                Duration (minutes) <span className="text-danger">*</span>
              </label>
              <input
                id="duration"
                type="number"
                className="form-control"
                placeholder="Duration in minutes"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                min="1"
                max="180"
                required
                disabled={loading}
              />
            </div>

            <div className="mb-3">
              <label htmlFor="level" className="form-label">
                Difficulty Level <span className="text-danger">*</span>
              </label>
              <select
                id="level"
                className="form-control"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                required
                disabled={loading}
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>

            <div className="d-grid gap-2">
              <button
                className="btn btn-primary btn-lg"
                type="submit"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span
                      className="spinner-border spinner-border-sm me-2"
                      role="status"
                      aria-hidden="true"
                    ></span>
                    Creating Quiz...
                  </>
                ) : (
                  "Add Quiz"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default AddQuizPage;