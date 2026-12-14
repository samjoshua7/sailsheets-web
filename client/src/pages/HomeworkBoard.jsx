import { useCallback, useEffect, useState } from 'react';
import {
  deleteHomework,
  fetchHomeworkByDate,
  saveHomework,
  setHomeworkCompletion,
} from '../api/client';
import DateNav from '../components/DateNav';
import HomeworkModal from '../components/HomeworkModal';
import { useAuth } from '../context/AuthContext';
import { getLocalDateString } from '../utils/date';

export default function HomeworkBoard() {
  const { user } = useAuth();
  const [date, setDate] = useState(() => getLocalDateString());
  const [board, setBoard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeSubject, setActiveSubject] = useState(null);

  const canEdit = user && (user.role === 'editor' || user.role === 'admin');

  const loadBoard = useCallback(async (targetDate) => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchHomeworkByDate(targetDate);
      setBoard(data);
    } catch (err) {
      setError(err.message || 'Failed to load homework');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBoard(date);
  }, [date, loadBoard]);

  async function handleToggleComplete(hw) {
    const nextCompleted = !hw.completed;
    setBoard((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        subjects: prev.subjects.map((sub) =>
          sub.homework && sub.homework.id === hw.id
            ? { ...sub, homework: { ...sub.homework, completed: nextCompleted } }
            : sub
        ),
      };
    });

    try {
      await setHomeworkCompletion(hw.id, nextCompleted);
    } catch (err) {
      setError(err.message || 'Failed to update completion');
      loadBoard(date);
    }
  }

  async function handleSaveHomework(task) {
    await saveHomework({
      subjectId: activeSubject.subjectId,
      date,
      task,
    });
    await loadBoard(date);
  }

  async function handleDeleteHomework(homeworkId) {
    await deleteHomework(homeworkId);
    await loadBoard(date);
  }

  const subjects = board?.subjects || [];
  const works = subjects.filter((s) => s.homework !== null);
  const noWorks = subjects.filter((s) => s.homework === null);
  const completedCount = works.filter((s) => s.homework.completed).length;

  return (
    <main className="relative z-10 mx-auto max-w-6xl px-4 pt-6 pb-28 md:pb-10 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#EDB000]">
            CAPTAIN&apos;S LOG // {board?.semester ? board.semester.name : 'CURRENT SEMESTER'}
          </p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-light tracking-tight text-white">
            Daily Homework Board
          </h1>
        </div>

        {!loading && works.length > 0 && (
          <div className="rounded-full border border-[#EDB000]/30 bg-[#4B2214]/40 px-3.5 py-1.5 font-mono-tech text-xs text-[#FFE4A7]">
            DONE: {completedCount} / {works.length}
          </div>
        )}
      </div>

      <DateNav date={date} onChange={setDate} />

      {error && (
        <div className="rounded-xl border border-red-400/30 bg-red-950/50 px-4 py-3 text-sm text-red-200">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-10 text-center font-mono-tech text-xs uppercase tracking-widest text-white/60">
          Charting homework for {date}...
        </div>
      ) : (
        <div className="space-y-10">
          <section className="space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <h2 className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[#FFE4A7]">
                01 // Active Works ({works.length})
              </h2>
            </div>

            {works.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-sm text-white/65">
                Smooth sailing! No homework assigned for this day yet.
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {works.map((sub) => {
                  const hw = sub.homework;
                  return (
                    <article
                      key={sub.subjectId}
                      className={`group rounded-2xl border p-5 shadow-lg backdrop-blur-md transition flex flex-col justify-between gap-4 ${
                        hw.completed
                          ? 'border-white/10 bg-white/[0.03] opacity-75'
                          : 'border-[#EDB000]/30 bg-[rgba(75,34,20,0.42)] hover:border-[#EDB000]/60'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="inline-block rounded-md bg-[#EDB000] px-2 py-0.5 font-mono-tech text-[11px] font-bold uppercase tracking-wider text-[#1A0E0A]">
                            {sub.code}
                          </span>
                          <h3 className="mt-2 font-display text-lg font-medium text-white">
                            {sub.name}
                          </h3>
                        </div>

                        <label className="flex min-h-[36px] items-center gap-2 rounded-full border border-white/15 bg-black/25 px-3 py-1 font-mono-tech text-[11px] uppercase tracking-wider text-[#FFE4A7] cursor-pointer select-none hover:border-[#EDB000]/50">
                          <input
                            type="checkbox"
                            checked={hw.completed}
                            onChange={() => handleToggleComplete(hw)}
                            className="h-4 w-4 accent-[#EDB000] cursor-pointer"
                          />
                          <span>{hw.completed ? 'Done' : 'Mark'}</span>
                        </label>
                      </div>

                      <p
                        className={`whitespace-pre-wrap text-sm leading-relaxed text-white/90 ${
                          hw.completed ? 'line-through text-white/50' : ''
                        }`}
                      >
                        {hw.task}
                      </p>

                      <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-3 font-mono-tech text-[11px] text-[#FFE4A7]/75">
                        <span className="truncate">BY {hw.editedBy}</span>
                        {canEdit && (
                          <button
                            type="button"
                            onClick={() => setActiveSubject(sub)}
                            className="rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 text-white hover:bg-[#FFE4A7] hover:text-[#1A0E0A] transition cursor-pointer"
                          >
                            Edit &rarr;
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          <section className="space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <h2 className="font-mono-tech text-xs uppercase tracking-[0.2em] text-white/55">
                02 // Clear Horizon ({noWorks.length})
              </h2>
            </div>

            {noWorks.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 text-sm text-white/60">
                Every subject has homework today.
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {noWorks.map((sub) => (
                  <article
                    key={sub.subjectId}
                    className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-sm flex items-center justify-between gap-3 hover:border-white/20 transition"
                  >
                    <div className="min-w-0">
                      <span className="font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[#EDB000]/85">
                        {sub.code}
                      </span>
                      <h3 className="truncate font-display text-sm font-medium text-white">
                        {sub.name}
                      </h3>
                      <p className="text-xs text-white/45">No work today</p>
                    </div>
                    {canEdit && (
                      <button
                        type="button"
                        onClick={() => setActiveSubject(sub)}
                        className="shrink-0 min-h-[36px] rounded-lg border border-[#FFE4A7]/30 bg-[#FFE4A7]/10 px-3 py-1.5 font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[#FFE4A7] hover:bg-[#FFE4A7] hover:text-[#1A0E0A] transition cursor-pointer"
                      >
                        + Add
                      </button>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* Desktop bottom dashed status ticker */}
      <footer className="hidden md:flex items-center justify-between border-t border-dashed border-white/15 pt-4 font-mono-tech text-[10px] uppercase tracking-[0.2em] text-white/45">
        <span>SEMESTER: {board?.semester?.name || '---'}</span>
        <span>&bull;</span>
        <span>WORKS: {works.length}</span>
        <span>&bull;</span>
        <span>COMPLETED: {completedCount}/{works.length}</span>
        <span>&bull;</span>
        <span>ROLE: {user?.role}</span>
      </footer>

      {activeSubject && (
        <HomeworkModal
          subject={activeSubject}
          date={date}
          onSave={handleSaveHomework}
          onDelete={handleDeleteHomework}
          onClose={() => setActiveSubject(null)}
        />
      )}
    </main>
  );
}
