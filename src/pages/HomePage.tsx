import {ArrowRight, CheckCircle2, FileSignature, Film, AlertCircle} from 'lucide-react';
import {useState, type FormEvent} from 'react';
import {Link} from 'react-router-dom';
import farewellEditingDeskImg from '../assets/images/farewell_editing_desk_1796295796603.jpg';
import heroFarewellProjectorImg from '../assets/images/hero_farewell_projector_1796295796581.jpg';
import {submitSignature, type PetitionSignature} from '../lib/petitionService';

interface HomePageProps {
  signatures: PetitionSignature[];
  isLoading: boolean;
}

const CLASS_OPTIONS = ['9th', '10th', '11th', '12th'];
const SECTION_OPTIONS = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];

export function HomePage({signatures, isLoading}: HomePageProps) {
  const [name, setName] = useState('');
  const [classLevel, setClassLevel] = useState('');
  const [section, setSection] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [signedEntry, setSignedEntry] = useState<PetitionSignature | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [deskImgFailed, setDeskImgFailed] = useState(false);

  const class12Count = signatures.filter(
    (s) => s.classLevel === '12th' || s.classLevel === 'Class 12'
  ).length;
  const uniqueSectionsCount = new Set(
    signatures.map((s) => `${s.classLevel}-${s.section}`.toLowerCase())
  ).size;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);
    setSubmitting(true);

    try {
      const created = await submitSignature(
        {
          name,
          classLevel,
          section,
          note,
        },
        signatures
      );
      setSignedEntry(created);
      setName('');
      setClassLevel('');
      setSection('');
      setNote('');
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to record your signature. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="mx-auto max-w-6xl px-6 py-10 lg:py-14">
      <section
        id="stance"
        className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12"
      >
        <div className="flex flex-col justify-between lg:col-span-7">
          <div>
            <p className="text-xs font-medium tracking-wider text-[#6B655E]">
              Class of ’27 · Class 12th Farewell Petition
            </p>
            <h1 className="mt-3 font-serif text-4xl font-semibold leading-[1.08] tracking-tight text-[#181615] sm:text-5xl text-balance">
              Let Jai’s Farewell Video Play on Stage.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#45413C] sm:text-lg">
              Our junior <span className="font-semibold text-[#181615]">Jai</span> spent weeks
              putting together a farewell video dedicated to the outgoing Class 12th batch—capturing
              our corridors, friendships, and final year together. Now the principal is refusing to
              let it be screened at the farewell.
            </p>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#45413C]">
              It is our farewell, our memories, and our event. A single veto should not erase the
              tribute built for us. Sign below with your name, class, and section so the school
              hears the batch clearly.
            </p>
          </div>

          <figure className="mt-8">
            <div className="overflow-hidden rounded-xl border border-[#E4DFD5] bg-[#EBE6DC]">
              {heroImgFailed ? (
                <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-3 bg-[#EBE6DC] p-8 text-center">
                  <Film className="h-8 w-8 text-[#57524C]" aria-hidden="true" />
                  <p className="font-serif text-lg text-[#181615]">
                    Class 12th Farewell Screening
                  </p>
                </div>
              ) : (
                <img
                  src={heroFarewellProjectorImg}
                  alt="School auditorium stage illuminated by a projector beam awaiting the Class 12 farewell video"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="aspect-[4/3] w-full object-cover"
                />
              )}
            </div>
            <figcaption className="mt-2.5 font-serif text-xs italic text-[#6B655E]">
              Fig. 1 — The farewell auditorium screen belongs to the graduating Class 12th batch.
            </figcaption>
          </figure>
        </div>

        <div id="sign-petition" className="lg:col-span-5">
          <div className="flex h-full flex-col justify-between rounded-xl border border-[#DFD9CE] bg-white p-6 shadow-sm sm:p-8">
            <div>
              <div className="flex items-center justify-between gap-4 border-b border-[#EFECE6] pb-4">
                <span className="text-xs font-semibold tracking-wide text-[#57524C]">
                  Digital Petition Sheet
                </span>
                <span className="font-mono text-xs font-medium tabular-nums text-[#181615]">
                  {isLoading ? 'Loading…' : `${signatures.length} signed`}
                </span>
              </div>

              {signedEntry ? (
                <div className="py-6">
                  <div className="flex items-center gap-2.5 text-[#14532D]">
                    <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span className="text-sm font-semibold">Signature Recorded</span>
                  </div>

                  <h2 className="mt-4 font-serif text-2xl font-semibold tracking-tight text-[#181615]">
                    Thank you, {signedEntry.name}.
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#45413C]">
                    Your support from{' '}
                    <span className="font-medium text-[#181615]">
                      {signedEntry.classLevel} · {signedEntry.section}
                    </span>{' '}
                    has been added to the official Class 12th farewell petition.
                  </p>

                  {signedEntry.note && (
                    <blockquote className="mt-4 border-y border-[#EFECE6] py-3 font-serif text-sm italic text-[#45413C]">
                      “{signedEntry.note}”
                    </blockquote>
                  )}

                  <div className="mt-6 flex flex-col gap-3">
                    <Link
                      to="/stats"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#181615] px-5 py-3 text-sm font-semibold text-[#F9F7F2] transition-colors duration-150 hover:bg-[#2F2B28] whitespace-nowrap shrink-0"
                    >
                      <span>View Live Statistics</span>
                      <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => setSignedEntry(null)}
                      className="inline-flex w-full cursor-pointer items-center justify-center rounded-lg border border-[#DFD9CE] bg-[#F9F7F2] px-5 py-2.5 text-sm font-medium text-[#181615] transition-colors duration-150 hover:bg-[#EFECE6] whitespace-nowrap shrink-0"
                    >
                      Add Another Student Signature
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <h2 className="mt-5 font-serif text-2xl font-semibold tracking-tight text-[#181615]">
                    Sign the Petition
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#57524C]">
                    Enter your name, class, and section to stand behind screening Jai’s farewell
                    video.
                  </p>

                  <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
                    <div>
                      <label
                        htmlFor="student-name"
                        className="block text-sm font-medium text-[#181615]"
                      >
                        Full Name
                      </label>
                      <input
                        id="student-name"
                        name="name"
                        type="text"
                        required
                        autoComplete="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g., Aarav Sharma"
                        className="mt-1.5 w-full rounded-lg border border-[#D8D1C5] bg-[#FCFBF8] px-3.5 py-2.5 text-sm text-[#181615] placeholder:text-[#9A938A] transition-colors focus:border-[#B91C1C] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C1C]/20"
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="student-class"
                          className="block text-sm font-medium text-[#181615]"
                        >
                          Class
                        </label>
                        <select
                          id="student-class"
                          name="classLevel"
                          required
                          value={classLevel}
                          onChange={(e) => setClassLevel(e.target.value)}
                          className={`mt-1.5 w-full rounded-lg border border-[#D8D1C5] bg-[#FCFBF8] px-3.5 py-2.5 text-sm transition-colors focus:border-[#B91C1C] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C1C]/20 ${
                            classLevel ? 'text-[#181615]' : 'text-[#9A938A]'
                          }`}
                        >
                          <option value="" disabled>
                            Select class
                          </option>
                          {CLASS_OPTIONS.map((option) => (
                            <option key={option} value={option} className="text-[#181615]">
                              {option}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="student-section"
                          className="block text-sm font-medium text-[#181615]"
                        >
                          Section
                        </label>
                        <select
                          id="student-section"
                          name="section"
                          required
                          value={section}
                          onChange={(e) => setSection(e.target.value)}
                          className={`mt-1.5 w-full rounded-lg border border-[#D8D1C5] bg-[#FCFBF8] px-3.5 py-2.5 text-sm transition-colors focus:border-[#B91C1C] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C1C]/20 ${
                            section ? 'text-[#181615]' : 'text-[#9A938A]'
                          }`}
                        >
                          <option value="" disabled>
                            Select section
                          </option>
                          {SECTION_OPTIONS.map((item) => (
                            <option key={item} value={item} className="text-[#181615]">
                              {item}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="student-note"
                        className="flex items-baseline justify-between text-sm font-medium text-[#181615]"
                      >
                        <span>Support Note (Optional)</span>
                        <span className="font-mono text-xs font-normal tabular-nums text-[#7C756D]">
                          {note.length}/160
                        </span>
                      </label>
                      <textarea
                        id="student-note"
                        name="note"
                        rows={2}
                        maxLength={160}
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="Add a short line for the batch & principal to read…"
                        className="mt-1.5 w-full resize-none rounded-lg border border-[#D8D1C5] bg-[#FCFBF8] px-3.5 py-2.5 text-sm text-[#181615] placeholder:text-[#9A938A] transition-colors focus:border-[#B91C1C] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C1C]/20"
                      />
                    </div>

                    {errorMessage && (
                      <div
                        role="alert"
                        className="flex items-start gap-2.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-sm text-[#991B1B]"
                      >
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{errorMessage}</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#B91C1C] px-5 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#991B1B] disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C]"
                    >
                      <FileSignature className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{submitting ? 'Recording Signature…' : 'Sign the Petition'}</span>
                    </button>
                  </form>
                </>
              )}
            </div>

            <div className="mt-6 border-t border-[#EFECE6] pt-4 text-xs text-[#6B655E]">
              Every verified name, class, and section is tallied live on the{' '}
              <Link
                to="/stats"
                className="font-semibold text-[#181615] underline underline-offset-2 hover:text-[#B91C1C]"
              >
                petition statistics page
              </Link>
              .
            </div>
          </div>
        </div>
      </section>

      <section
        aria-label="Live petition summary"
        className="mt-12 grid grid-cols-1 divide-y divide-[#E4DFD5] border-y border-[#E4DFD5] sm:grid-cols-3 sm:divide-x sm:divide-y-0"
      >
        <div className="py-5 sm:pr-6">
          <p className="text-xs font-medium text-[#6B655E]">Total Signatures</p>
          <p className="mt-1 font-mono text-3xl font-semibold tabular-nums text-[#181615]">
            {signatures.length}
          </p>
        </div>

        <div className="py-5 sm:px-6">
          <p className="text-xs font-medium text-[#6B655E]">Class 12th &amp; Section Spread</p>
          <p className="mt-1 font-mono text-3xl font-semibold tabular-nums text-[#181615]">
            {class12Count}{' '}
            <span className="font-sans text-sm font-normal text-[#57524C]">
              seniors · {uniqueSectionsCount} {uniqueSectionsCount === 1 ? 'section' : 'sections'}
            </span>
          </p>
        </div>

        <div className="flex items-center justify-between py-5 sm:pl-6">
          <div>
            <p className="text-xs font-medium text-[#6B655E]">Public Record</p>
            <p className="mt-1 text-sm font-medium text-[#181615]">
              Inspect live counts &amp; full student roll
            </p>
          </div>
          <Link
            to="/stats"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8D1C5] bg-white px-4 py-2 text-sm font-medium text-[#181615] transition-colors hover:bg-[#F3EFE6] whitespace-nowrap shrink-0"
          >
            <span>Open Stats</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section id="why-jai" className="mt-14">
        <blockquote className="mx-auto max-w-4xl border-y border-[#E4DFD5] py-8 text-center font-serif text-2xl italic leading-snug text-[#181615] sm:text-3xl text-balance">
          “A farewell is not an administrative formality. It belongs to the graduating batch—and to
          the juniors who cared enough to put our story on screen.”
        </blockquote>

        <div className="mt-14 grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          <figure className="lg:col-span-5">
            <div className="overflow-hidden rounded-xl border border-[#E4DFD5] bg-[#EBE6DC]">
              {deskImgFailed ? (
                <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-3 bg-[#EBE6DC] p-8 text-center">
                  <Film className="h-8 w-8 text-[#57524C]" aria-hidden="true" />
                  <p className="font-serif text-lg text-[#181615]">Jai’s Farewell Edit</p>
                </div>
              ) : (
                <img
                  src={farewellEditingDeskImg}
                  alt="Student editing desk late at night with a laptop timeline and notebook"
                  referrerPolicy="no-referrer"
                  onError={() => setDeskImgFailed(true)}
                  className="aspect-[4/3] w-full object-cover"
                />
              )}
            </div>
            <figcaption className="mt-2.5 font-serif text-xs italic text-[#6B655E]">
              Fig. 2 — Late-night timeline cuts, archival clips, and batch memories edited by Jai.
            </figcaption>
          </figure>

          <div className="space-y-8 lg:col-span-7">
            <div>
              <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#181615]">
                Why This Petition Stands Firm
              </h2>
              <p className="mt-2 text-base leading-relaxed text-[#45413C]">
                The graduating Class 12th batch only gets one farewell evening. Here is what we are
                asking the administration to honor.
              </p>
            </div>

            <div className="divide-y divide-[#E4DFD5] border-t border-[#E4DFD5]">
              <article className="py-6">
                <h3 className="font-serif text-xl font-semibold text-[#181615]">
                  01. Our Farewell, Our Event
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#45413C] sm:text-base">
                  Farewell exists to celebrate the students leaving school after years of shared
                  memories. Shutting down a student-made tribute without the consent of Class 12th
                  takes away the spirit of the evening.
                </p>
              </article>

              <article className="py-6">
                <h3 className="font-serif text-xl font-semibold text-[#181615]">
                  02. Respect Jai’s Dedication
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#45413C] sm:text-base">
                  Jai volunteered his own time as a junior to collect clips, edit transitions, and
                  build a video worthy of our final day. Discarding that work without screening it
                  is unfair to both Jai and our entire batch.
                </p>
              </article>

              <article className="py-6">
                <h3 className="font-serif text-xl font-semibold text-[#181615]">
                  03. A Clear, Verifiable Student Mandate
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#45413C] sm:text-base">
                  Every signature collected here carries a real student’s name, class, and section—a
                  transparent record showing the school administration that the batch speaks
                  together: play Jai’s video on farewell day.
                </p>
              </article>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
