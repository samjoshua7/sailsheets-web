import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  deleteHomework,
  fetchHomeworkByDate,
  saveHomework,
  setHomeworkCompletion,
} from '../api/client';
import DateNav from '../components/DateNav';
import HomeworkModal from '../components/HomeworkModal';
import { useAuth } from '../context/AuthContext';
import { formatDisplayDate, getLocalDateString } from '../utils/date';

const TAG_STYLES = [
  { bg: '#FFE4A7', ink: '#2B140C' },
  { bg: '#EDB000', ink: '#1A0E0A' },
  { bg: '#DDF2EB', ink: '#123C2F' },
  { bg: '#E3EAFF', ink: '#00136D' },
];

export default function HomeworkBoard() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const queryDate = searchParams.get('date');
  const date =
    queryDate && /^\d{4}-\d{2}-\d{2}$/.test(queryDate)
      ? queryDate
      : getLocalDateString();

  function handleDateChange(nextDate) {
    if (nextDate === getLocalDateString()) {
      setSearchParams({}, { replace: true });
    } else {
      setSearchParams({ date: nextDate }, { replace: true });
    }
  }

  const [board, setBoard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeSubject, setActiveSubject] = useState(null);

  const canEdit = user && (user.role === 'editor' || user.role === 'admin');
  const isToday = date === getLocalDateString();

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
  const taskWord = works.length === 1 ? 'task' : 'tasks';

  return (
    <main className="mx-auto w-full max-w-5xl px-4 pt-6 pb-28 md:py-8 space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p
            className="font-mono-tech text-xs uppercase tracking-[0.18em]"
            style={{ color: 'var(--text-muted)' }}
          >
            {board?.semester ? board.semester.name : 'Current Semester'}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight leading-tight">
            {isToday ? "Today's haul:" : `${formatDisplayDate(date)}:`}{' '}
            <span
              className="inline-block rounded-2xl px-3 py-0.5"
              style={{
                backgroundColor: 'var(--accent-gold)',
                color: 'var(--accent-gold-ink)',
              }}
            >
              {loading ? '...' : `${works.length} ${taskWord}`}
            </span>
          </h1>
        </div>

        {!loading && works.length > 0 && (
          <div
            className="rounded-full border px-4 py-1.5 font-mono-tech text-xs font-semibold"
            style={{
              borderColor: 'var(--border-gold)',
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--text-primary)',
            }}
          >
            Done: {completedCount} / {works.length}
          </div>
        )}
      </header>

      <DateNav date={date} onChange={handleDateChange} />

      {error && (
        <div
          className="rounded-2xl border px-4 py-3 text-sm"
          style={{
            backgroundColor: 'var(--danger-bg)',
            borderColor: 'var(--danger-border)',
            color: 'var(--danger-text)',
          }}
        >
          {error}
        </div>
      )}

      {loading ? (
        <div
          className="rounded-3xl border p-10 text-center font-mono-tech text-xs uppercase tracking-widest"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-muted)',
          }}
        >
          Loading homework for {date}...
        </div>
      ) : (
        <div className="space-y-10">
          <section className="space-y-4">
            <div
              className="flex items-center justify-between border-b pb-2"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <h2
                className="font-mono-tech text-xs font-semibold uppercase tracking-[0.18em]"
                style={{ color: 'var(--text-secondary)' }}
              >
                Works ({works.length})
              </h2>
            </div>

            {works.length === 0 ? (
              <div
                className="rounded-3xl border p-8 text-center space-y-1"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <p className="font-display text-lg font-semibold">
                  Calm seas. No work today!
                </p>
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                  Nothing assigned for this day yet.
                </p>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {works.map((sub, idx) => {
                  const hw = sub.homework;
                  const tagStyle = TAG_STYLES[idx % TAG_STYLES.length];
                  const tiltClass = idx % 2 === 0 ? '-rotate-1' : 'rotate-1';

                  return (
                    <article
                      key={sub.subjectId}
                      className="rounded-3xl border p-5 shadow-sm transition flex flex-col justify-between gap-4"
                      style={{
                        backgroundColor: hw.completed
                          ? 'var(--bg-work-card-done)'
                          : 'var(--bg-work-card)',
                        borderColor: hw.completed
                          ? 'var(--border-subtle)'
                          : 'var(--border-gold)',
                      }}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <span
                            className={`inline-block rounded-lg px-2.5 py-0.5 font-mono-tech text-[11px] font-bold uppercase tracking-wider shadow-xs ${tiltClass}`}
                            style={{
                              backgroundColor: tagStyle.bg,
                              color: tagStyle.ink,
                            }}
                          >
                            {sub.code}
                          </span>
                          <h3 className="mt-2 font-display text-lg font-semibold">
                            {sub.name}
                          </h3>
                        </div>

                        <label
                          className="flex min-h-[36px] shrink-0 items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium cursor-pointer select-none"
                          style={{
                            borderColor: 'var(--border-strong)',
                            backgroundColor: 'var(--bg-surface)',
                            color: 'var(--text-primary)',
                          }}
                        >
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
                        className={`whitespace-pre-wrap text-sm leading-relaxed ${
                          hw.completed ? 'line-through opacity-60' : ''
                        }`}
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {hw.task}
                      </p>

                      {hw.completed && (
                        <div>
                          <span className="x-marks-stamp rounded-lg px-2.5 py-1 font-mono-tech text-[11px] font-bold uppercase tracking-wider">
                            X marks the spot
                          </span>
                        </div>
                      )}

                      <div
                        className="flex items-center justify-between gap-2 border-t pt-3 font-mono-tech text-[11px]"
                        style={{
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--text-muted)',
                        }}
                      >
                        <span className="truncate">By {hw.editedBy}</span>
                        {canEdit && (
                          <button
                            type="button"
                            onClick={() => setActiveSubject(sub)}
                            className="rounded-xl border px-3 py-1.5 font-sans text-xs font-medium transition cursor-pointer hover:opacity-80"
                            style={{
                              borderColor: 'var(--border-strong)',
                              backgroundColor: 'var(--bg-surface)',
                              color: 'var(--text-primary)',
                            }}
                          >
                            Edit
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
            <div
              className="flex items-center justify-between border-b pb-2"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <h2
                className="font-mono-tech text-xs font-semibold uppercase tracking-[0.18em]"
                style={{ color: 'var(--text-muted)' }}
              >
                No Works ({noWorks.length})
              </h2>
            </div>

            {noWorks.length === 0 ? (
              <div
                className="rounded-3xl border p-5 text-sm"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-secondary)',
                }}
              >
                Every subject has homework today.
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {noWorks.map((sub, idx) => {
                  const tagStyle = TAG_STYLES[idx % TAG_STYLES.length];
                  const tiltClass = idx % 2 === 0 ? '-rotate-1' : 'rotate-1';

                  return (
                    <article
                      key={sub.subjectId}
                      className="rounded-2xl border p-4 flex items-center justify-between gap-3 transition"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        borderColor: 'var(--border-subtle)',
                      }}
                    >
                      <div className="min-w-0">
                        <span
                          className={`inline-block rounded-md px-2 py-0.5 font-mono-tech text-[10px] font-bold uppercase tracking-wider ${tiltClass}`}
                          style={{
                            backgroundColor: tagStyle.bg,
                            color: tagStyle.ink,
                          }}
                        >
                          {sub.code}
                        </span>
                        <h3 className="mt-1.5 truncate font-display text-sm font-semibold">
                          {sub.name}
                        </h3>
                        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                          No work today!
                        </p>
                      </div>
                      {canEdit && (
                        <button
                          type="button"
                          onClick={() => setActiveSubject(sub)}
                          className="shrink-0 min-h-[36px] rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer"
                          style={{
                            backgroundColor: 'var(--accent-gold-soft)',
                            color: 'var(--accent-gold-ink)',
                          }}
                        >
                          + Add
                        </button>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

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
