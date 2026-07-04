// import React, { useState } from "react";
// import api from "../api/api";
// import "./HomePage.css";

// function AddQuestionPage() {
//   const [text, setText] = useState("");
//   const [quiz, setQuiz] = useState("");
//   const [choices, setChoices] = useState(["", "", "", ""]);
//   const [correctAnswer, setCorrectAnswer] = useState("");
//   const [success, setSuccess] = useState("");
//   const [error, setError] = useState("");

//   const handleChoiceChange = (idx, value) => {
//     const newChoices = [...choices];
//     newChoices[idx] = value;
//     setChoices(newChoices);
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setSuccess("");
//     setError("");
//     try {
//       // Step 1: Question create
//       const questionRes = await api.post("questions/", {
//         text,
//         quiz: parseInt(quiz),
//         correct_answer: correctAnswer
//       });
//       const questionId = questionRes.data.id;

//       // Step 2: Choices create
//       for (let choiceText of choices) {
//         await api.post("choices/", {
//           text: choiceText,
//           question: parseInt(questionId) // <-- integer me bhejo
//         });
//       }

//       setSuccess("Question and choices added!");
//       setText("");
//       setQuiz("");
//       setChoices(["", "", "", ""]);
//       setCorrectAnswer("");
//     } catch (err) {
//       setError(
//         err.response?.data?.error ||
//         JSON.stringify(err.response?.data) ||
//         "Failed to add question."
//       );
//     }
//   };

//   return (
//     <div className="container py-5">
//       <h2>Add Question</h2>
//       {success && <div className="alert alert-success">{success}</div>}
//       {error && <div className="alert alert-danger">{error}</div>}
//       <form onSubmit={handleSubmit}>
//         <input
//           className="form-control mb-2"
//           placeholder="Question Text"
//           value={text}
//           onChange={(e) => setText(e.target.value)}
//           required
//         />
//         <input
//           className="form-control mb-2"
//           placeholder="Quiz ID"
//           value={quiz}
//           onChange={(e) => setQuiz(e.target.value)}
//           required
//         />
//         {choices.map((choice, idx) => (
//           <input
//             key={idx}
//             className="form-control mb-2"
//             placeholder={`Choice ${idx + 1}`}
//             value={choice}
//             onChange={(e) => handleChoiceChange(idx, e.target.value)}
//             required
//           />
//         ))}
//         <input
//           className="form-control mb-2"
//           placeholder="Correct Answer (must match one choice)"
//           value={correctAnswer}
//           onChange={(e) => setCorrectAnswer(e.target.value)}
//           required
//         />
//         <button className="btn btn-primary" type="submit">
//           Add Question
//         </button>
//       </form>
//     </div>
//   );
// }

// export default AddQuestionPage;
import React, { useState, useEffect } from "react";
import api from "../api/api";
import "./HomePage.css";

function AddQuestionPage() {
  const [text, setText] = useState("");
  const [quiz, setQuiz] = useState("");
  const [quizzes, setQuizzes] = useState([]);
  const [choices, setChoices] = useState(["", "", "", ""]);
  const [correctAnswer, setCorrectAnswer] = useState("");
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchQuizzes = async () => {
      try {
        const res = await api.get("quizzes/");
        setQuizzes(res.data); // assuming array of { id, title }
      } catch (err) {
        console.error("Failed to fetch quizzes", err);
      }
    };
    fetchQuizzes();
  }, []);

  useEffect(() => {
    if (success || error) {
      const timer = setTimeout(() => {
        setSuccess("");
        setError("");
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [success, error]);

  const handleChoiceChange = (idx, value) => {
    const newChoices = [...choices];
    newChoices[idx] = value;
    setChoices(newChoices);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccess("");
    setError("");

    if (!choices.includes(correctAnswer)) {
      setError("Correct answer must match one of the choices.");
      return;
    }

    setLoading(true);
    try {
      const questionRes = await api.post("questions/", {
        text,
        quiz: parseInt(quiz),
        correct_answer: correctAnswer
      });
      const questionId = questionRes.data.id;

      for (let choiceText of choices) {
        await api.post("choices/", {
          text: choiceText,
          question: parseInt(questionId)
        });
      }

      setSuccess("Question and choices added!");
      setText("");
      setQuiz("");
      setChoices(["", "", "", ""]);
      setCorrectAnswer("");
    } catch (err) {
      setError(
        err.response?.data?.error ||
        JSON.stringify(err.response?.data) ||
        "Failed to add question."
      );
    }
    setLoading(false);
  };

  return (
    <div className="container py-5">
      <h2>Add Question</h2>
      {success && <div className="alert alert-success">{success}</div>}
      {error && <div className="alert alert-danger">{error}</div>}
      <form onSubmit={handleSubmit}>
        <input
          className="form-control mb-2"
          placeholder="Question Text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          required
          disabled={loading}
        />
        <select
          className="form-control mb-2"
          value={quiz}
          onChange={(e) => setQuiz(e.target.value)}
          required
          disabled={loading}
        >
          <option value="">Select Quiz</option>
          {quizzes.map((q) => (
            <option key={q.id} value={q.id}>
              {q.title}
            </option>
          ))}
        </select>
        {choices.map((choice, idx) => (
          <input
            key={idx}
            className="form-control mb-2"
            placeholder={`Choice ${idx + 1}`}
            value={choice}
            onChange={(e) => handleChoiceChange(idx, e.target.value)}
            required
            disabled={loading}
          />
        ))}
        <input
          className="form-control mb-2"
          placeholder="Correct Answer (must match one choice)"
          value={correctAnswer}
          onChange={(e) => setCorrectAnswer(e.target.value)}
          required
          disabled={loading}
        />
        <button className="btn btn-primary" type="submit" disabled={loading}>
          {loading ? "Adding..." : "Add Question"}
        </button>
      </form>
    </div>
  );
}

export default AddQuestionPage;