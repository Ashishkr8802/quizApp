import React, { useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import questionsData from "./data/questions.json";

// Progress bar component
const ProgressBar = ({ progress }) => (
  <div className="w-full bg-gray-200 rounded-full h-2">
    <div
      className="bg-blue-600 h-2 rounded-full"
      style={{ width: `${progress}%` }}
    ></div>
  </div>
);

// Quiz Page
const QuizPage = () => {
  const navigate = useNavigate();
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [timer, setTimer] = useState(30);

  useEffect(() => {
    setQuestions(questionsData);
  }, []);

  useEffect(() => {
    if (timer === 0) {
      handleNext();
      return;
    }
    const interval = setInterval(() => setTimer((t) => t - 1), 1000);
    return () => clearInterval(interval);
  }, [timer]);

  const handleAnswer = (option) => {
    const updated = [...answers];
    updated[currentIndex] = option;
    setAnswers(updated);
  };

  const handleNext = () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex(currentIndex + 1);
      setTimer(30);
    } else {
      const score = questions.filter(
        (q, i) => q.correct === answers[i]
      ).length;
      navigate("/results", { state: { score, questions, answers } });
    }
  };

  if (!questions.length) return <p className="text-center mt-10">Loading...</p>;

  const q = questions[currentIndex];
  const progress = ((currentIndex + 1) / questions.length) * 100;

  return (
    <motion.div
      className="max-w-xl mx-auto p-6 bg-white shadow rounded-2xl mt-10"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <h2 className="text-xl font-bold mb-2">
        Question {currentIndex + 1} of {questions.length}
      </h2>
      <ProgressBar progress={progress} />
      <p className="mt-4 text-lg font-medium">{q.question}</p>
      <div className="mt-4 space-y-2">
        {q.options.map((opt, i) => (
          <button
            key={i}
            onClick={() => handleAnswer(opt)}
            className={`w-full text-left px-4 py-2 border rounded-lg ${
              answers[currentIndex] === opt
                ? "bg-blue-600 text-white"
                : "hover:bg-gray-100"
            }`}
          >
            {opt}
          </button>
        ))}
      </div>
      <div className="mt-4 flex justify-between items-center">
        <span className="text-gray-500">⏱ {timer}s</span>
        <button
          onClick={handleNext}
          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
        >
          {currentIndex + 1 === questions.length ? "Finish" : "Next"}
        </button>
      </div>
    </motion.div>
  );
};

// Results Page
const ResultsPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { score, questions, answers } = location.state || {
    score: 0,
    questions: [],
    answers: [],
  };

  return (
    <motion.div
      className="max-w-xl mx-auto p-6 bg-white shadow rounded-2xl mt-10"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <h2 className="text-2xl font-bold mb-4">Results</h2>
      <p className="mb-4">
        You scored <span className="font-bold">{score}</span> out of{" "}
        {questions.length}
      </p>
      <ul className="space-y-3">
        {questions.map((q, i) => (
          <li key={i} className="p-3 border rounded-lg">
            <p className="font-medium">{q.question}</p>
            <p>
              ✅ Correct: <span className="text-green-600">{q.correct}</span>
            </p>
            <p>
              📝 Your Answer:{" "}
              <span
                className={
                  answers[i] === q.correct ? "text-green-600" : "text-red-600"
                }
              >
                {answers[i] || "Not answered"}
              </span>
            </p>
          </li>
        ))}
      </ul>
      <button
        onClick={() => navigate("/quiz")}
        className="mt-6 w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
      >
        Restart Quiz
      </button>
    </motion.div>
  );
};

// Root App
export default function App() {
  return (
    <Router>
      <AnimatePresence mode="wait">
        <Routes>
          <Route path="/" element={<QuizPage />} />
          <Route path="/quiz" element={<QuizPage />} />
          <Route path="/results" element={<ResultsPage />} />
        </Routes>
      </AnimatePresence>
    </Router>
  );
}
