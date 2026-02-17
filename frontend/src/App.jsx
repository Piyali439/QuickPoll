import { Routes, Route } from "react-router-dom";
import CreatePoll from "./pages/CreatePoll";
import PollPage from "./pages/PollPage";

function App() {
  return (
    <div className="container">
      <div style={{ textAlign: "center", marginBottom: "20px" }}>
        <h1 style={{
          textAlign: "center",
          color: "white",
          margin: "20px"
        }}>
          ⚡ QuickPoll
        </h1>

        <Routes>
          <Route path="/" element={<CreatePoll />} />
          <Route path="/poll/:id" element={<PollPage />} />
        </Routes>
      </div>
    </div>
  );
}
export default App;

