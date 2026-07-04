import React, { useEffect, useState, useRef, useCallback } from "react";
import api from "../api/api";
import { useParams, useNavigate } from "react-router-dom";
import "./AuthPage.css";

function QuizPage() {
  const { id, level } = useParams();
  const [questions, setQuestions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [selected, setSelected] = useState(0); // Changed to 0 as a valid initial value
  const [quizId, setQuizId] = useState(null);
  const [timer, setTimer] = useState(30);
  const [categoryName, setCategoryName] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const timerRef = useRef();
  const navigate = useNavigate();

  useEffect(() => {
    api.get(`categories/${id}/`)
      .then((res) => setCategoryName(res.data.name || ""))
      .catch(() => setCategoryName(""));

    api.get(`quizzes/?category=${id}&level=${level}`)
      .then((res) => {
        if (Array.isArray(res.data) && res.data.length > 0) {
          const quiz = res.data[0];
          setQuizId(quiz.id);
          setQuestions(Array.isArray(quiz.questions) ? quiz.questions : []);
        }
        setLoading(false);
      })
      .catch(() => {
        setError("Failed to load quiz.");
        setLoading(false);
      });
  }, [id, level]);

  // Use useCallback to memoize the handleSubmit function
  const handleSubmit = useCallback((finalAnswers) => {
    clearInterval(timerRef.current);

    const payload = {
      quiz: quizId,
      total_questions: questions.length,
      answers: finalAnswers,
    };
    
    console.log("Submitting payload:", payload);

    api
      .post("attempts/", payload) 
      .then((res) => {
        navigate("/result", { state: { result: res.data } });
      })
      .catch((err) => {
        console.error("Submission failed:", err.response?.data || err.message);
        setError("Submission failed: " + (err.response?.data?.error || "Invalid data"));
      });
  }, [quizId, questions.length, navigate]);

  // Use useCallback to memoize handleSkip
  const handleSkip = useCallback(() => {
    clearInterval(timerRef.current);
    const question = questions[current];
    const answerObj = {
      question: question?.id,
      selected_choice: null, 
    };
    if (current + 1 < questions.length) {
      setAnswers((prev) => [...prev, answerObj]);
      setSelected(0); // Reset selected for the next question
      setCurrent(current + 1);
    } else {
      handleSubmit([...answers, answerObj]);
    }
  }, [current, questions, answers, handleSubmit]);

  const handleNext = () => {
    clearInterval(timerRef.current);
    const question = questions[current];
    const answerObj = {
      question: question?.id,
      selected_choice: selected,
    };
    if (current + 1 < questions.length) {
      setAnswers((prev) => [...prev, answerObj]);
      setSelected(0); // Reset selected for the next question
      setCurrent(current + 1);
    } else {
      handleSubmit([...answers, answerObj]);
    }
  };

  useEffect(() => {
    setTimer(30);
    timerRef.current = setInterval(() => {
      setTimer((prev) => {
        if (prev === 1) {
          handleSkip();
          return 30;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [current, questions.length, handleSkip]); // FIX: Added handleSkip to dependency array

  const q = questions.length > 0 && questions[current] ? questions[current] : null;

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: "60vh" }}>
        Loading questions...
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger text-center mt-4">{error}</div>
    );
  }

  if (!q) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: "60vh" }}>
        No questions available.
      </div>
    );
  }

  return (
    <div className="container" style={{ maxWidth: 600 }}>
      <div className="d-flex justify-content-between align-items-center mt-3 mb-2">
        <div></div>
        <span className="badge bg-warning text-dark" style={{ fontSize: "1.1rem" }}>
          Time Left: {timer} sec
        </span>
      </div>

      <h4 className="text-center mb-2 text-primary">{categoryName}</h4>

      <div className="text-center mb-2">
        <span className="fw-bold">
          Question {current + 1} of {questions.length}
        </span>
      </div>

      <div className="card shadow-sm mb-3">
        <div className="card-body">
          <h5 className="mb-3 text-center">{q.text}</h5>
          <div>
            {Array.isArray(q.choices) && q.choices.length > 0 ? (
              q.choices.map((choice) => (
                <div className="form-check mb-2" key={choice.id}>
                  <input
                    className="form-check-input"
                    type="radio"
                    name="choice"
                    id={`choice${choice.id}`}
                    value={choice.id}
                    checked={selected === choice.id}
                    onChange={() => setSelected(choice.id)}
                  />
                  <label className="form-check-label" htmlFor={`choice${choice.id}`}>
                    {choice.text}
                  </label>
                </div>
              ))
            ) : (
              <p className="text-muted text-center">No choices available.</p>
            )}
          </div>
        </div>
      </div>

      <div className="d-flex justify-content-between align-items-center">
        <button className="btn btn-secondary" onClick={handleSkip}>
          Skip
        </button>
        <button
          className="btn btn-success"
          onClick={handleNext}
          disabled={selected === null || selected === 0} // Disabled until a valid option is selected
        >
          Submit
        </button>
      </div>
    </div>
  );
}

export default QuizPage;