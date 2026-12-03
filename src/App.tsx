import {useEffect, useState} from 'react';
import {BrowserRouter, Navigate, Route, Routes} from 'react-router-dom';
import {Footer} from './components/Footer';
import {Navbar} from './components/Navbar';
import {subscribeToSignatures, type PetitionSignature} from './lib/petitionService';
import {HomePage} from './pages/HomePage';
import {StatsPage} from './pages/StatsPage';

export default function App() {
  const [signatures, setSignatures] = useState<PetitionSignature[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeToSignatures(
      (list) => {
        setSignatures(list);
        setIsLoading(false);
        setError(null);
      },
      (err) => {
        setError(err.message);
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <div className="flex min-h-screen flex-col bg-[#F9F7F2] text-[#181615]">
        <Navbar />
        <div className="flex-1">
          <Routes>
            <Route
              path="/"
              element={<HomePage signatures={signatures} isLoading={isLoading} />}
            />
            <Route
              path="/stats"
              element={<StatsPage signatures={signatures} isLoading={isLoading} error={error} />}
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
        <Footer />
      </div>
    </BrowserRouter>
  );
}
