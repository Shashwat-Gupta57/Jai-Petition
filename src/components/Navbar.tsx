import {Link, useLocation, useNavigate} from 'react-router-dom';

export function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const isStatsPage = location.pathname === '/stats';

  const handleSectionLink = (sectionId: string) => {
    if (isStatsPage) {
      navigate('/');
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({behavior: 'smooth'});
      }, 60);
      return;
    }
    document.getElementById(sectionId)?.scrollIntoView({behavior: 'smooth'});
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#E4DFD5] bg-[#F9F7F2]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4">
        <Link
          to="/"
          className="font-serif text-xl font-semibold tracking-tight text-[#181615] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B91C1C]"
        >
          Class of ’27
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#57524C]"
        >
          <button
            type="button"
            onClick={() => handleSectionLink('stance')}
            className="cursor-pointer whitespace-nowrap shrink-0 transition-colors hover:text-[#181615] hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B91C1C]"
          >
            Our Stance
          </button>
          <button
            type="button"
            onClick={() => handleSectionLink('why-jai')}
            className="cursor-pointer whitespace-nowrap shrink-0 transition-colors hover:text-[#181615] hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B91C1C]"
          >
            Why Jai’s Video
          </button>
          <button
            type="button"
            onClick={() => handleSectionLink('sign-petition')}
            className="cursor-pointer whitespace-nowrap shrink-0 transition-colors hover:text-[#181615] hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B91C1C]"
          >
            Sign Petition
          </button>
          <Link
            to="/stats"
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#181615] hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B91C1C] ${
              isStatsPage ? 'text-[#181615] underline underline-offset-4' : ''
            }`}
          >
            Live Stats
          </Link>
        </nav>

        <div className="flex items-center shrink-0">
          {isStatsPage ? (
            <Link
              to="/"
              className="inline-flex items-center justify-center rounded-lg bg-[#B91C1C] px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#991B1B] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C]"
            >
              Sign Petition
            </Link>
          ) : (
            <Link
              to="/stats"
              className="inline-flex items-center justify-center rounded-lg bg-[#181615] px-4 py-2 text-sm font-medium text-[#F9F7F2] transition-colors duration-150 hover:bg-[#2F2B28] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#181615]"
            >
              View Stats
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
