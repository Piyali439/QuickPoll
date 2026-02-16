import { useEffect, useState } from 'react';
import { Share2, CheckCircle, Users } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { getVoterFingerprint, getIPHash } from '../lib/fingerprint';
import type { PollWithOptions, VoteCount } from '../types';

interface PollViewProps {
  pollId: string;
}

export function PollView({ pollId }: PollViewProps) {
  const [poll, setPoll] = useState<PollWithOptions | null>(null);
  const [voteCounts, setVoteCounts] = useState<VoteCount[]>([]);
  const [hasVoted, setHasVoted] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isVoting, setIsVoting] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [showCopySuccess, setShowCopySuccess] = useState(false);

  useEffect(() => {
    loadPoll();
    checkIfVoted();
    subscribeToVotes();
  }, [pollId]);

  const loadPoll = async () => {
    try {
      const { data: pollData, error: pollError } = await supabase
        .from('polls')
        .select('*')
        .eq('id', pollId)
        .maybeSingle();

      if (pollError) throw pollError;
      if (!pollData) {
        setError('Poll not found');
        setLoading(false);
        return;
      }

      const { data: optionsData, error: optionsError } = await supabase
        .from('poll_options')
        .select('*')
        .eq('poll_id', pollId)
        .order('option_order');

      if (optionsError) throw optionsError;

      setPoll({
        ...pollData,
        options: optionsData || []
      });

      await loadVoteCounts();
      setLoading(false);
    } catch (err) {
      console.error('Error loading poll:', err);
      setError('Failed to load poll');
      setLoading(false);
    }
  };

  const loadVoteCounts = async () => {
    try {
      const { data, error } = await supabase
        .from('votes')
        .select('option_id')
        .eq('poll_id', pollId);

      if (error) throw error;

      const counts: Record<string, number> = {};
      data?.forEach(vote => {
        counts[vote.option_id] = (counts[vote.option_id] || 0) + 1;
      });

      setVoteCounts(
        Object.entries(counts).map(([option_id, count]) => ({
          option_id,
          count
        }))
      );
    } catch (err) {
      console.error('Error loading vote counts:', err);
    }
  };

  const checkIfVoted = async () => {
    try {
      const fingerprint = await getVoterFingerprint();
      const { data, error } = await supabase
        .from('votes')
        .select('option_id')
        .eq('poll_id', pollId)
        .eq('voter_fingerprint', fingerprint)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setHasVoted(true);
        setSelectedOption(data.option_id);
      }
    } catch (err) {
      console.error('Error checking vote status:', err);
    }
  };

  const subscribeToVotes = () => {
    const subscription = supabase
      .channel(`poll-${pollId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'votes',
          filter: `poll_id=eq.${pollId}`
        },
        () => {
          loadVoteCounts();
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  };

  const castVote = async (optionId: string) => {
    if (hasVoted || isVoting) return;

    setIsVoting(true);
    setError('');

    try {
      const fingerprint = await getVoterFingerprint();
      const ipHash = await getIPHash();

      const { error: voteError } = await supabase
        .from('votes')
        .insert({
          poll_id: pollId,
          option_id: optionId,
          voter_fingerprint: fingerprint,
          ip_hash: ipHash
        });

      if (voteError) {
        if (voteError.code === '23505') {
          setError('You have already voted on this poll');
          setHasVoted(true);
        } else {
          throw voteError;
        }
      } else {
        setHasVoted(true);
        setSelectedOption(optionId);
      }
    } catch (err) {
      console.error('Error casting vote:', err);
      setError('Failed to cast vote. Please try again.');
    } finally {
      setIsVoting(false);
    }
  };

  const copyLink = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    setShowCopySuccess(true);
    setTimeout(() => setShowCopySuccess(false), 2000);
  };

  const getTotalVotes = () => {
    return voteCounts.reduce((sum, vc) => sum + vc.count, 0);
  };

  const getVotePercentage = (optionId: string) => {
    const total = getTotalVotes();
    if (total === 0) return 0;
    const count = voteCounts.find(vc => vc.option_id === optionId)?.count || 0;
    return (count / total) * 100;
  };

  const getVoteCount = (optionId: string) => {
    return voteCounts.find(vc => vc.option_id === optionId)?.count || 0;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-gray-600">Loading poll...</div>
      </div>
    );
  }

  if (error && !poll) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-red-600">{error}</div>
      </div>
    );
  }

  if (!poll) return null;

  const totalVotes = getTotalVotes();

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="bg-white rounded-lg shadow-lg p-8">
        <div className="flex items-start justify-between mb-6">
          <h1 className="text-3xl font-bold text-gray-900 flex-1">{poll.question}</h1>
          <button
            onClick={copyLink}
            className="ml-4 p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition relative"
            title="Copy link"
          >
            <Share2 size={24} />
            {showCopySuccess && (
              <div className="absolute -bottom-10 right-0 bg-green-600 text-white text-sm px-3 py-1 rounded shadow-lg whitespace-nowrap">
                Link copied!
              </div>
            )}
          </button>
        </div>

        <div className="flex items-center gap-2 text-gray-600 mb-8">
          <Users size={20} />
          <span className="text-sm">
            {totalVotes} {totalVotes === 1 ? 'vote' : 'votes'}
          </span>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-800">
            {error}
          </div>
        )}

        <div className="space-y-4">
          {poll.options.map((option) => {
            const percentage = getVotePercentage(option.id);
            const count = getVoteCount(option.id);
            const isSelected = selectedOption === option.id;

            return (
              <button
                key={option.id}
                onClick={() => !hasVoted && castVote(option.id)}
                disabled={hasVoted || isVoting}
                className={`w-full relative overflow-hidden rounded-lg border-2 transition-all ${
                  hasVoted
                    ? isSelected
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-200 bg-gray-50'
                    : 'border-gray-300 hover:border-blue-500 hover:bg-blue-50 cursor-pointer'
                } ${isVoting ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <div
                  className={`absolute inset-0 transition-all ${
                    hasVoted
                      ? isSelected
                        ? 'bg-green-100'
                        : 'bg-gray-100'
                      : 'bg-blue-100'
                  }`}
                  style={{ width: `${percentage}%` }}
                />

                <div className="relative px-6 py-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {isSelected && hasVoted && (
                      <CheckCircle size={20} className="text-green-600" />
                    )}
                    <span className="font-medium text-gray-900">{option.option_text}</span>
                  </div>

                  {hasVoted && (
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-gray-600">
                        {count} {count === 1 ? 'vote' : 'votes'}
                      </span>
                      <span className="font-bold text-gray-900 min-w-[3rem] text-right">
                        {percentage.toFixed(1)}%
                      </span>
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {hasVoted && (
          <div className="mt-8 p-4 bg-green-50 border border-green-200 rounded-lg text-green-800 text-center">
            Thank you for voting! Results update in real-time.
          </div>
        )}
      </div>
    </div>
  );
}
