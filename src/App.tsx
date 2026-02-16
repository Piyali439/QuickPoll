import { useEffect, useState } from 'react';
import { CreatePoll } from './components/CreatePoll';
import { PollView } from './components/PollView';
import { Vote } from 'lucide-react';

function App() {
  const [pollId, setPollId] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('poll');
    if (id) {
      setPollId(id);
    }
  }, []);

  const handlePollCreated = (newPollId: string) => {
    const url = new URL(window.location.href);
    url.searchParams.set('poll', newPollId);
    window.history.pushState({}, '', url.toString());
    setPollId(newPollId);
  };

  const goHome = () => {
    window.history.pushState({}, '', window.location.pathname);
    setPollId(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <button
            onClick={goHome}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-bold text-xl transition"
          >
            <Vote size={28} />
            QuickPoll
          </button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {pollId ? (
          <PollView pollId={pollId} />
        ) : (
          <CreatePoll onPollCreated={handlePollCreated} />
        )}
      </main>

      <footer className="mt-16 pb-8 text-center text-gray-600 text-sm">
        <p>Create polls and share them instantly. Results update in real-time.</p>
      </footer>
    </div>
  );
}

export default App;
