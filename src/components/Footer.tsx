import {Link} from 'react-router-dom';

export function Footer() {
  return (
    <footer className="border-t border-[#E4DFD5] bg-[#F3EFE6]">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5">
          <p className="font-serif text-base font-medium text-[#181615]">
            Class of ’27 Farewell Petition · Play Jai’s Video
          </p>
          <p className="text-sm text-[#57524C]">
            © 2026 Flex Studios · Created and owned by Shashwat Gupta. All rights reserved.
          </p>
        </div>

        <div className="flex items-center gap-6 text-sm font-medium text-[#57524C]">
          <Link
            to="/"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#181615] hover:underline underline-offset-4"
          >
            Sign Petition
          </Link>
          <Link
            to="/stats"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#181615] hover:underline underline-offset-4"
          >
            Signature Stats
          </Link>
        </div>
      </div>
    </footer>
  );
}
