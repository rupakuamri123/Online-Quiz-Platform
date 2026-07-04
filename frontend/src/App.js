import React, { useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import { setAuthToken } from "./api/api";
import 'bootstrap/dist/css/bootstrap.min.css';
import Navbar from "./components/Navbar";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import HomePage from "./pages/HomePage";
import CategoryPage from "./pages/CategoryPage";
import LevelPage from "./pages/LevelPage";
import QuizPage from "./pages/QuizPage";
import ResultPage from "./pages/ResultPage";
import AboutPage from "./pages/AboutPage";
import ContactPage from "./pages/ContactPage";
import AnalyticsPage from "./pages/AnalyticsPage";
import LeaderboardPage from "./pages/LeaderboardPage";
import AddCategoryPage from "./pages/AddCategoryPage";
import AddQuizPage from "./pages/AddQuizPage";
import AddQuestionPage from "./pages/AddQuestion";
import DashboardPage from "./pages/DashboardPage";

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const username = localStorage.getItem("username");
    const user_id = localStorage.getItem("user_id");
    const role = localStorage.getItem("role"); // role bhi lo
    if (token && username && user_id && role) {
      setUser({ username, user_id, role }); // role bhi set karo
      setAuthToken(token);
    }
  }, []);

  return (
    <Router>
      <Navbar user={user} setUser={setUser} />
      <div className="container mt-4">
        <Routes>
          <Route path="/" element={<HomePage user={user} />} /> {/* user prop pass karo */}
          <Route path="/login" element={<LoginPage setUser={setUser} />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/leaderboard" element={<LeaderboardPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/addcategory" element={<AddCategoryPage />} />
          <Route path="/addquiz" element={<AddQuizPage />} />
          <Route path="/addquestion" element={<AddQuestionPage />} />
          {/* Protected Routes */}
          <Route
            path="/categories"
            element={
              <ProtectedRoute user={user}>
                <CategoryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/category/:id/levels"
            element={
              <ProtectedRoute user={user}>
                <LevelPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/category/:id/level/:level"
            element={
              <ProtectedRoute user={user}>
                <QuizPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/result"
            element={
              <ProtectedRoute user={user}>
                <ResultPage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;