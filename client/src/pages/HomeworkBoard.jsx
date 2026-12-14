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

  return (
    <main className="mx-auto max-w-5xl px-4 py-6 space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h1 className="text-2xl font-extrabold text-[#4B2214]">Daily Homework Board</h1>
          {board?.semester && (
            <p className="text-sm font-medium text-[#00136D]">
              Semester: {board.semester.name}
            </p>
          )}
        </div>
      </div>

      <DateNav date={date} onChange={setDate} />

      {error && (
        <div className="rounded-xl bg-red-100 px-4 py-3 text-sm font-medium text-red-800">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-xl bg-white/80 p-8 text-center text-sm font-medium text-[#4B2214]">
          Loading homework for {date}...
        </div>
      ) : (
        <div className="space-y-8">
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-[#4B2214]">
              Works ({works.length})
            </h2>
            {works.length === 0 ? (
              <p className="rounded-xl bg-white/75 p-4 text-sm text-gray-700">
                Smooth sailing! No homework assigned for this day yet.
              </p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {works.map((sub) => {
                  const hw = sub.homework;
                  return (
                    <article
                      key={sub.subjectId}
                      className="rounded-2xl bg-[rgba(75,34,20,0.69)] p-4 text-white shadow-md flex flex-col justify-between gap-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="inline-block rounded bg-[#EDB000] px-2 py-0.5 text-xs font-bold text-[#4B2214]">
                            {sub.code}
                          </span>
                          <h3 className="mt-1 text-base font-bold">{sub.name}</h3>
                        </div>

                        <label className="flex items-center gap-1.5 text-xs font-semibold cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={hw.completed}
                            onChange={() => handleToggleComplete(hw)}
                            className="h-4 w-4 accent-[#EDB000] cursor-pointer"
                          />
                          <span>{hw.completed ? 'Done' : 'Mark done'}</span>
                        </label>
                      </div>

                      <p
                        className={`whitespace-pre-wrap text-sm leading-relaxed ${
                          hw.completed ? 'line-through opacity-75' : ''
                        }`}
                      >
                        {hw.task}
                      </p>

                      <div className="flex items-center justify-between gap-2 border-t border-white/20 pt-2 text-xs text-[#FFE4A7]">
                        <span>
                          Edited by {hw.editedBy}
                        </span>
                        {canEdit && (
                          <button
                            type="button"
                            onClick={() => setActiveSubject(sub)}
                            className="rounded-md bg-white/15 px-2.5 py-1 font-semibold text-white hover:bg-white/25 cursor-pointer"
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

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-[#4B2214]">
              No Works ({noWorks.length})
            </h2>
            {noWorks.length === 0 ? (
              <p className="rounded-xl bg-white/75 p-4 text-sm text-gray-700">
                Every subject has homework today.
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {noWorks.map((sub) => (
                  <article
                    key={sub.subjectId}
                    className="rounded-xl bg-white p-4 text-black shadow-sm border border-[#4B2214]/15 flex items-center justify-between gap-3"
                  >
                    <div>
                      <span className="text-xs font-bold text-[#00136D]">{sub.code}</span>
                      <h3 className="text-sm font-bold text-[#4B2214]">{sub.name}</h3>
                      <p className="text-xs text-gray-500">No work today!</p>
                    </div>
                    {canEdit && (
                      <button
                        type="button"
                        onClick={() => setActiveSubject(sub)}
                        className="shrink-0 rounded-lg bg-[#4B2214] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#3a1a0f] cursor-pointer"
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
