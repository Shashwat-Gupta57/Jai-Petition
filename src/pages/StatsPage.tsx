import {ArrowLeft, FileSignature, Search} from 'lucide-react';
import {useMemo, useState} from 'react';
import {Link} from 'react-router-dom';
import type {PetitionSignature} from '../lib/petitionService';

interface StatsPageProps {
  signatures: PetitionSignature[];
  isLoading: boolean;
  error: string | null;
}

type ClassFilter = 'All' | '12th' | '11th' | '10th' | '9th';

function formatDisplayTime(entry: PetitionSignature): string {
  if (entry.signedAtIST) {
    return entry.signedAtIST;
  }
  try {
    return (
      new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      })
        .format(new Date(entry.createdAtMs))
        .replace(/\b(am|pm)\b/gi, (match) => match.toUpperCase()) + ' IST'
    );
  } catch {
    return 'Recorded';
  }
}

export function StatsPage({signatures, isLoading, error}: StatsPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [classFilter, setClassFilter] = useState<ClassFilter>('All');

  const stats = useMemo(() => {
    const total = signatures.length;
    const class12 = signatures.filter(
      (s) => s.classLevel === '12th' || s.classLevel === 'Class 12'
    ).length;
    const allies = total - class12;

    const byClassMap = new Map<string, number>();
    const bySectionMap = new Map<string, number>();

    for (const sig of signatures) {
      byClassMap.set(sig.classLevel, (byClassMap.get(sig.classLevel) || 0) + 1);
      const sectionKey = `${sig.classLevel} · ${sig.section}`;
      bySectionMap.set(sectionKey, (bySectionMap.get(sectionKey) || 0) + 1);
    }

    const byClass = Array.from(byClassMap.entries())
      .map(([label, count]) => ({
        label,
        count,
        percent: total > 0 ? Math.round((count / total) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count);

    const bySection = Array.from(bySectionMap.entries())
      .map(([label, count]) => ({label, count}))
      .sort((a, b) => b.count - a.count);

    return {
      total,
      class12,
      allies,
      uniqueSections: bySectionMap.size,
      byClass,
      bySection,
    };
  }, [signatures]);

  const filteredSignatures = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return signatures.filter((sig) => {
      const matchesFilter =
        classFilter === 'All'
          ? true
          : classFilter === '12th'
            ? sig.classLevel === '12th' || sig.classLevel === 'Class 12'
            : sig.classLevel === classFilter;

      if (!matchesFilter) return false;
      if (!q) return true;

      return (
        sig.name.toLowerCase().includes(q) ||
        sig.classLevel.toLowerCase().includes(q) ||
        sig.section.toLowerCase().includes(q) ||
        (sig.note && sig.note.toLowerCase().includes(q))
      );
    });
  }, [signatures, searchQuery, classFilter]);

  return (
    <main className="mx-auto max-w-6xl px-6 py-10 lg:py-14">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#57524C] transition-colors hover:text-[#181615]"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Back to Petition</span>
          </Link>
          <p className="mt-4 text-xs font-medium tracking-wider text-[#6B655E]">
            Live Signature Statistics · Class of ’27 Farewell
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight text-[#181615] sm:text-5xl text-balance">
            Every Signature on the Record
          </h1>
        </div>

        <Link
          to="/"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#B91C1C] px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#991B1B] whitespace-nowrap shrink-0"
        >
          <FileSignature className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Add Your Signature</span>
        </Link>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-6 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B]"
        >
          {error}
        </div>
      )}

      <section
        aria-label="Petition totals"
        className="mt-10 grid grid-cols-2 divide-y divide-[#E4DFD5] border-y border-[#E4DFD5] lg:grid-cols-4 lg:divide-x lg:divide-y-0"
      >
        <div className="py-6 pr-4 lg:pr-6">
          <p className="text-xs font-medium text-[#6B655E]">Total Signatures</p>
          <p className="mt-2 font-mono text-4xl font-semibold tabular-nums text-[#181615]">
            {isLoading ? '—' : stats.total}
          </p>
        </div>

        <div className="py-6 pl-4 lg:px-6">
          <p className="text-xs font-medium text-[#6B655E]">Class 12th Signatories</p>
          <p className="mt-2 font-mono text-4xl font-semibold tabular-nums text-[#181615]">
            {isLoading ? '—' : stats.class12}
          </p>
        </div>

        <div className="py-6 pr-4 lg:px-6">
          <p className="text-xs font-medium text-[#6B655E]">Juniors &amp; Allies</p>
          <p className="mt-2 font-mono text-4xl font-semibold tabular-nums text-[#181615]">
            {isLoading ? '—' : stats.allies}
          </p>
        </div>

        <div className="py-6 pl-4 lg:pl-6">
          <p className="text-xs font-medium text-[#6B655E]">Class-Sections Represented</p>
          <p className="mt-2 font-mono text-4xl font-semibold tabular-nums text-[#181615]">
            {isLoading ? '—' : stats.uniqueSections}
          </p>
        </div>
      </section>

      <section className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="space-y-8 lg:col-span-4">
          <div className="rounded-xl border border-[#DFD9CE] bg-white p-6">
            <h2 className="font-serif text-xl font-semibold text-[#181615]">Breakdown by Class</h2>
            <p className="mt-1 text-xs text-[#6B655E]">
              Share of total signatures across classes.
            </p>

            {stats.byClass.length === 0 ? (
              <p className="mt-6 text-sm text-[#6B655E]">
                Class breakdown will appear here once the first student signs.
              </p>
            ) : (
              <div className="mt-6 space-y-4">
                {stats.byClass.map((row) => (
                  <div key={row.label}>
                    <div className="flex items-baseline justify-between text-sm">
                      <span className="font-medium text-[#181615]">{row.label}</span>
                      <span className="font-mono text-xs tabular-nums text-[#57524C]">
                        {row.count} ({row.percent}%)
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#EFECE6]">
                      <div
                        className="h-full rounded-full bg-[#B91C1C]"
                        style={{width: `${Math.max(row.percent, 4)}%`}}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-[#DFD9CE] bg-white p-6">
            <h2 className="font-serif text-xl font-semibold text-[#181615]">
              Top Sections Signed
            </h2>
            <p className="mt-1 text-xs text-[#6B655E]">
              Count of verified signatures per class and section.
            </p>

            {stats.bySection.length === 0 ? (
              <p className="mt-6 text-sm text-[#6B655E]">No sections recorded yet.</p>
            ) : (
              <dl className="mt-5 divide-y divide-[#EFECE6]">
                {stats.bySection.slice(0, 8).map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between py-2.5 text-sm"
                  >
                    <dt className="font-medium text-[#181615]">{item.label}</dt>
                    <dd className="font-mono text-xs font-semibold tabular-nums text-[#57524C]">
                      {item.count}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </div>

        <div className="lg:col-span-8">
          <div className="rounded-xl border border-[#DFD9CE] bg-white p-6">
            <div className="flex flex-col gap-4 border-b border-[#EFECE6] pb-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-[#181615]">
                  Signatory Roll
                </h2>
                <p className="mt-0.5 text-xs text-[#6B655E]">
                  Showing <span className="font-mono tabular-nums">{filteredSignatures.length}</span>{' '}
                  of <span className="font-mono tabular-nums">{signatures.length}</span> signatures
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#F3EFE6] p-1">
                {(['All', '12th', '11th', '10th', '9th'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setClassFilter(tab)}
                    className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      classFilter === tab
                        ? 'bg-white text-[#181615] shadow-sm'
                        : 'text-[#57524C] hover:text-[#181615]'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4">
              <label htmlFor="search-signatories" className="sr-only">
                Search signatories by name, section, or note
              </label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#7C756D]"
                  aria-hidden="true"
                />
                <input
                  id="search-signatories"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by student name or section…"
                  className="w-full rounded-lg border border-[#D8D1C5] bg-[#FCFBF8] py-2.5 pr-4 pl-10 text-sm text-[#181615] placeholder:text-[#9A938A] focus:border-[#B91C1C] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {isLoading ? (
              <div className="py-16 text-center text-sm text-[#6B655E]">
                Loading petition signatures…
              </div>
            ) : signatures.length === 0 ? (
              <div className="py-16 text-center">
                <p className="font-serif text-xl font-medium text-[#181615]">
                  No signatures recorded yet.
                </p>
                <p className="mx-auto mt-2 max-w-md text-sm text-[#57524C]">
                  Be the first student to sign the petition and set the tally in motion for Jai’s
                  farewell video.
                </p>
                <Link
                  to="/"
                  className="mt-5 inline-flex items-center justify-center rounded-lg bg-[#B91C1C] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#991B1B] whitespace-nowrap shrink-0"
                >
                  Be the First to Sign
                </Link>
              </div>
            ) : filteredSignatures.length === 0 ? (
              <div className="py-14 text-center text-sm text-[#57524C]">
                No signatories matched your current filter or search.
              </div>
            ) : (
              <div className="mt-5 overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E4DFD5] text-xs font-medium text-[#6B655E]">
                      <th className="py-3 pr-3 font-medium">#</th>
                      <th className="py-3 pr-4 font-medium">Student</th>
                      <th className="py-3 pr-4 font-medium">Class &amp; Section</th>
                      <th className="py-3 pr-4 font-medium">Note</th>
                      <th className="py-3 text-right font-medium">Signed</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFECE6]">
                    {filteredSignatures.map((entry, idx) => (
                      <tr key={entry.id} className="align-top">
                        <td className="py-3.5 pr-3 font-mono text-xs tabular-nums text-[#7C756D]">
                          {filteredSignatures.length - idx}
                        </td>
                        <td className="py-3.5 pr-4 font-medium text-[#181615]">{entry.name}</td>
                        <td className="py-3.5 pr-4 whitespace-nowrap text-[#45413C]">
                          {entry.classLevel} · {entry.section}
                        </td>
                        <td className="py-3.5 pr-4 text-[#57524C]">
                          {entry.note ? entry.note : '—'}
                        </td>
                        <td className="py-3.5 text-right font-mono text-xs tabular-nums whitespace-nowrap text-[#7C756D]">
                          {formatDisplayTime(entry)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
