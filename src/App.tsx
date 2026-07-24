import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Header from "@/components/Header";
import Home from "@/pages/Home";
import PosterGenerator from "@/pages/PosterGenerator";

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-[#F8F9FA] flex flex-col">
        <Header />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/poster" element={<PosterGenerator />} />
        </Routes>
      </div>
    </Router>
  );
}