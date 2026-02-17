import { useState } from "react";
import API from "../api";
import OptionInput from "../components/OptionInput";

export default function CreatePoll() {
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", ""]);
  const [generatedLink, setGeneratedLink] = useState("");

  const updateOption = (value, index) => {
    const updated = [...options];
    updated[index] = value;
    setOptions(updated);
  };

  const removeOption = (index) => {
    const updated = options.filter((_, i) => i !== index);
    setOptions(updated);
  };

  const addOption = () => {
    setOptions([...options, ""]);
  };

  const handleSubmit = async () => {
    const filtered = options.filter(opt => opt.trim() !== "");

    if (!question.trim())
      return alert("Question cannot be empty");

    if (filtered.length < 2)
      return alert("At least 2 options required");

    try {
      const res = await API.post("/polls/create", {
        question,
        options: filtered
      });

      setGeneratedLink(res.data.link);
    } catch (err) {
      alert(err.response?.data?.message);
    }
  };

  return (
    <div className="card">
      <h2>Create a Poll</h2>

      <input
        placeholder="Enter your question"
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
      />

      {options.map((opt, index) => (
        <OptionInput
          key={index}
          index={index}
          value={opt}
          onChange={updateOption}
          onRemove={removeOption}
        />
      ))}

      <button onClick={addOption}>+ Add Option</button>
      <button className="primary" onClick={handleSubmit}>
        Create Poll
      </button>

      {generatedLink && (
        <div className="linkBox">
          <p>Share this link:</p>
          <p>{generatedLink}</p>
          <button
      className="secondary"
      onClick={() => {
        navigator.clipboard.writeText(generatedLink);
        alert("Link copied!");
      }}
    >
      Copy Link
    </button>
        </div>
      )}
    </div>
  );
}
