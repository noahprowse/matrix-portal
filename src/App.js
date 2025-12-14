// src/App.js
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import Navbar from "./Navbar";
import Home from "./Home";
import MapPage from "./MapPage";
import ReportsPage from "./ReportsPage";
import ReportDetailsPage from "./ReportDetailsPage";
import UploadPage from "./UploadPage";

function App() {
  return (
    <Router>
      {/* ⬇️ Navbar always visible */}
      <Navbar />

      {/* ⬇️ Page content */}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/upload" element={<UploadPage />} />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="/report/:id" element={<ReportDetailsPage />} />
        <Route path="/map" element={<MapPage />} />
      </Routes>
    </Router>
  );
}

export default App;

