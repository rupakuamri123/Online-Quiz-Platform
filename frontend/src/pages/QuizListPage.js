import React, { useEffect, useState } from "react";
import api from "../api/api";
import { Link, useParams } from "react-router-dom";
import "./AuthPage.css";

function QuizListPage() {
  const { categoryId, level } = useParams();  // 👈 route params se category aur level lo
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let url = "quizzes/";

    // Agar category aur level select hai to filter apply karo
    if (categoryId && level) {
      url += `?category=${categoryId}&level=${level}`;
    }

    api.get(url)
      .then((res) => {
        setQuizzes(Array.isArray(res.data) ? res.data : []);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to load quizzes:", err);
        setError("Unable to fetch quizzes.");
        setLoading(false);
      });
  }, [categoryId, level]);

  if (loading) return <p>Loading quizzes...</p>;
  if (error) return <p className="alert alert-danger">{error}</p>;

  return (
    <div className="container py-4">
      <h2 className="mb-3">Available Quizzes</h2>
      {quizzes.length === 0 ? (
        <p>No quizzes available for this selection.</p>
      ) : (
        <ul className="list-group">
          {quizzes.map((quiz) => (
            <li key={quiz.id} className="list-group-item">
              <Link to={`/quiz/${quiz.id}`}>{quiz.title}</Link>{" "}
              <span className="text-muted">
                ({quiz.category?.name || "No Category"} | Level: {quiz.level})
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default QuizListPage;
