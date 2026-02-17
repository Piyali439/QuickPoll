import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { io } from "socket.io-client";
import API from "../api";
import VoteOption from "../components/VoteOption";

export default function PollPage() {
  const { id } = useParams();
  const [poll, setPoll] = useState(null);
  const [voted, setVoted] = useState(false);

  const socket = io(import.meta.env.VITE_API_URL.replace("/api", ""));

  useEffect(() => {
    fetchPoll();

    socket.emit("joinPoll", id);

    socket.on("updateResults", (updatedOptions) => {
      setPoll(prev => ({
        ...prev,
        options: updatedOptions
      }));
    });

    return () => socket.disconnect();
  }, []);

  const fetchPoll = async () => {
    try {
      const res = await API.get(`/polls/${id}`);
      setPoll(res.data);
    } catch {
      alert("Poll not found or expired");
    }
  };

  const vote = async (index) => {
    try {
      await API.post(`/polls/${id}/vote`, {
        optionIndex: index
      });
      setVoted(true);
    } catch (err) {
      alert(err.response?.data?.message);
    }
  };

  if (!poll) return <p>Loading...</p>;

  const totalVotes = poll.options.reduce(
    (acc, opt) => acc + opt.votes,
    0
  );

  return (
    <div className="card">
      <h2>{poll.question}</h2>

      {poll.options.map((option, index) => (
        <VoteOption
          key={index}
          option={option}
          index={index}
          totalVotes={totalVotes}
          onVote={vote}
          disabled={voted}
        />
      ))}
    </div>
  );
}
