import ResultsBar from "./ResultsBar";

export default function VoteOption({
  option,
  index,
  totalVotes,
  onVote,
  disabled
}) {
  const percentage =
    totalVotes === 0
      ? 0
      : ((option.votes / totalVotes) * 100).toFixed(1);

  return (
    <div className="vote-option">
      <button
  className="vote-btn"
  disabled={disabled}
  onClick={() => onVote(index)}
>
  {disabled ? "Vote Submitted ✓" : option.text}
</button>


      <ResultsBar
        votes={option.votes}
        percentage={percentage}
      />
    </div>
  );
}
