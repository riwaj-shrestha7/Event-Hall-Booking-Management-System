import { useEffect, useMemo, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";

function readUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
}

function sampleTasks() {
  const dateAfter = (days) => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return date.toISOString();
  };

  return [
    {
      id: "BK-1042",
      title: "Sound and lighting setup",
      hall: "Annapurna Grand Hall",
      location: "Lazimpat",
      setupTime: "8:00 AM",
      eventTime: "11:00 AM – 4:00 PM",
      guests: 250,
      date: dateAfter(1),
      status: "upcoming",
      checklist: [
        { id: "equipment", label: "Load in equipment", complete: false },
        { id: "sound-check", label: "Main speaker and microphone sound check", complete: false },
        { id: "stage-lights", label: "Stage lighting rig", complete: false },
        { id: "ambient-lights", label: "Entrance and ambient lights", complete: false },
      ],
      notes: "",
      issue: "",
    },
    {
      id: "BK-1039",
      title: "Sound check and teardown",
      hall: "Lotus Banquet",
      location: "Baneshwor",
      setupTime: "9:00 AM",
      eventTime: "12:00 PM – 5:00 PM",
      guests: 180,
      date: dateAfter(2),
      status: "in_progress",
      checklist: [
        { id: "equipment", label: "Load in equipment", complete: true },
        { id: "sound-check", label: "Main speaker and microphone sound check", complete: true },
        { id: "stage-lights", label: "Stage lighting rig", complete: false },
        { id: "ambient-lights", label: "Entrance and ambient lights", complete: false },
      ],
      notes: "",
      issue: "",
    },
    {
      id: "BK-1031",
      title: "Lighting rig",
      hall: "Skyline Terrace",
      location: "Thamel",
      setupTime: "10:00 AM",
      eventTime: "2:00 PM – 7:00 PM",
      guests: 120,
      date: dateAfter(-2),
      status: "completed",
      checklist: [
        { id: "equipment", label: "Load in equipment", complete: true },
        { id: "sound-check", label: "Main speaker and microphone sound check", complete: true },
        { id: "stage-lights", label: "Stage lighting rig", complete: true },
        { id: "ambient-lights", label: "Entrance and ambient lights", complete: true },
      ],
      notes: "",
      issue: "",
    },
  ];
}

function readTasks(userId) {
  if (!userId) return sampleTasks();

  try {
    const stored = localStorage.getItem(`hallmate-technician-tasks-${userId}`);
    if (!stored) return sampleTasks();
    const tasks = JSON.parse(stored);
    return Array.isArray(tasks) ? tasks : sampleTasks();
  } catch (error) {
    console.error("Could not load saved technician tasks.", error);
    return sampleTasks();
  }
}

function TechnicianTasks() {
  const navigate = useNavigate();
  const [user, setUser] = useState(readUser);
  const [tasks, setTasks] = useState(() => readTasks(readUser()?.id));
  const [loading, setLoading] = useState(true);
  const [section, setSection] = useState("tasks");
  const [filter, setFilter] = useState("upcoming");
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [issueDraft, setIssueDraft] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    async function verifyTechnician() {
      try {
        const response = await fetch("/api/auth/me", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.status === 401 || response.status === 403) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/login", { replace: true });
          return;
        }
        if (!response.ok) throw new Error("Unable to verify your account.");

        const data = await response.json();
        const currentUser = data.user || data;
        if (currentUser.role !== "technician") {
          navigate(currentUser.role === "admin" ? "/dashboard" : "/book-hall", {
            replace: true,
          });
          return;
        }

        setUser(currentUser);
        setTasks(readTasks(currentUser.id));
      } catch (verifyError) {
        setError(verifyError.message || "Could not load your tasks.");
      } finally {
        setLoading(false);
      }
    }

    verifyTechnician();
  }, [navigate]);

  const selectedTask = tasks.find((task) => task.id === selectedTaskId);
  const filteredTasks = useMemo(
    () => tasks.filter((task) => task.status === filter),
    [tasks, filter]
  );
  const initials = (user?.name || "Coordinator")
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  function persistTasks(nextTasks) {
    try {
      if (user?.id) {
        localStorage.setItem(
          `hallmate-technician-tasks-${user.id}`,
          JSON.stringify(nextTasks)
        );
      }
      setTasks(nextTasks);
      setError("");
    } catch (storageError) {
      setError(`Could not save your task update: ${storageError.message}`);
    }
  }

  function updateTask(taskId, update) {
    persistTasks(
      tasks.map((task) =>
        task.id === taskId
          ? { ...task, ...(typeof update === "function" ? update(task) : update) }
          : task
      )
    );
  }

  function handleStartTask(task) {
    updateTask(task.id, { status: "in_progress" });
    setSelectedTaskId(task.id);
    setNotice("");
  }

  function handleChecklistChange(itemId, complete) {
    updateTask(selectedTask.id, {
      checklist: selectedTask.checklist.map((item) =>
        item.id === itemId ? { ...item, complete } : item
      ),
    });
  }

  function handleCompleteTask() {
    updateTask(selectedTask.id, { status: "completed" });
    setNotice("Task marked as completed.");
    setSelectedTaskId(null);
    setFilter("completed");
  }

  function handleReportIssue() {
    if (!issueDraft.trim()) {
      setError("Enter a short description of the issue first.");
      return;
    }

    updateTask(selectedTask.id, { issue: issueDraft.trim() });
    setNotice("Issue report saved for the admin.");
    setIssueDraft("");
    setError("");
  }

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  }

  function formatTaskDate(value) {
    return new Date(value).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  function statusLabel(status) {
    if (status === "in_progress") return "In progress";
    return status[0].toUpperCase() + status.slice(1);
  }

  return (
    <div className="technician-page">
      <style>{`
        .technician-page {
          --tech-bg: #0c1223;
          --tech-panel: #131d35;
          --tech-panel-light: #182440;
          --tech-border: #202c49;
          --tech-muted: #93a3c4;
          min-height: 100vh;
          padding: 18px;
          background: var(--tech-bg);
          color: #f3f5fc;
          font-family: Arial, Helvetica, sans-serif;
        }
        .tech-shell {
          max-width: 1200px;
          min-height: calc(100vh - 36px);
          margin: 0 auto;
          border: 1px solid var(--tech-border);
          border-radius: 14px;
          background: var(--tech-panel);
          overflow: hidden;
        }
        .tech-header {
          height: 55px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 17px;
          border-bottom: 1px solid var(--tech-border);
          background: #111a31;
        }
        .tech-brand {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #fff;
          font-size: 15px;
          font-weight: 700;
          text-decoration: none;
        }
        .tech-brand-icon {
          width: 18px;
          height: 18px;
          border-radius: 5px;
          background: #faa719;
        }
        .tech-header-right { display: flex; align-items: center; gap: 16px; }
        .tech-nav { display: flex; align-items: center; gap: 18px; height: 55px; }
        .tech-nav button {
          position: relative;
          height: 100%;
          border: 0;
          background: transparent;
          color: var(--tech-muted);
          font-size: 12px;
          cursor: pointer;
        }
        .tech-nav button.active { color: #fff; }
        .tech-nav button.active::after {
          content: "";
          position: absolute;
          right: 0;
          bottom: 11px;
          left: 0;
          height: 2px;
          background: #faa719;
        }
        .tech-avatar {
          width: 27px;
          height: 27px;
          display: grid;
          place-items: center;
          border: 0;
          border-radius: 50%;
          background: #faa719;
          color: #111a31;
          font-size: 10px;
          font-weight: 700;
          cursor: pointer;
        }
        .tech-content { max-width: 870px; margin: 0 auto; padding: 17px 14px 22px; }
        .tech-heading { margin-bottom: 13px; }
        .tech-heading h1 { margin: 0 0 4px; font-size: 19px; }
        .tech-heading p { margin: 0; color: var(--tech-muted); font-size: 11px; }
        .tech-tabs {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 4px;
          margin-bottom: 10px;
          padding: 4px;
          border-radius: 8px;
          background: #10192f;
        }
        .tech-tabs button {
          min-height: 29px;
          border: 0;
          border-radius: 6px;
          background: transparent;
          color: var(--tech-muted);
          font-size: 10px;
          cursor: pointer;
        }
        .tech-tabs button.active { background: #182440; color: #fff; }
        .tech-task-list { display: grid; gap: 9px; }
        .tech-task-card {
          padding: 12px;
          border: 1px solid var(--tech-border);
          border-radius: 10px;
          background: #151f38;
        }
        .tech-task-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
        .tech-task-top h2 { margin: 0 0 4px; font-size: 12px; }
        .tech-task-meta, .tech-task-date { margin: 0; color: var(--tech-muted); font-size: 9px; }
        .tech-task-date { margin-top: 8px; }
        .tech-status {
          flex: 0 0 auto;
          padding: 4px 8px;
          border-radius: 6px;
          background: #533f12;
          color: #fbbf24;
          font-size: 9px;
          font-weight: 700;
        }
        .tech-status.in_progress { background: #1c315f; color: #91b4ff; }
        .tech-status.completed { background: #0d493b; color: #4ade80; }
        .tech-task-actions { display: flex; justify-content: flex-end; gap: 7px; margin-top: -22px; }
        .tech-button {
          border: 1px solid #293858;
          border-radius: 7px;
          padding: 7px 10px;
          background: #192541;
          color: #f1f4fb;
          font-size: 9px;
          cursor: pointer;
        }
        .tech-button.primary { border-color: #faa719; background: #faa719; color: #111a31; font-weight: 700; }
        .tech-detail-title { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 13px; }
        .tech-detail-title h1 { margin: 0 0 4px; font-size: 17px; }
        .tech-detail-title p { margin: 0; color: var(--tech-muted); font-size: 10px; }
        .tech-facts { display: grid; grid-template-columns: repeat(3, 1fr); gap: 7px; margin-bottom: 13px; }
        .tech-fact { padding: 9px; border: 1px solid var(--tech-border); border-radius: 7px; background: #151f38; }
        .tech-fact span { display: block; margin-bottom: 4px; color: var(--tech-muted); font-size: 8px; }
        .tech-fact strong { font-size: 10px; }
        .tech-subtitle { margin: 0 0 8px; font-size: 11px; }
        .tech-checklist { display: grid; gap: 7px; margin-bottom: 12px; }
        .tech-check-item {
          display: flex;
          align-items: center;
          gap: 9px;
          min-height: 31px;
          padding: 5px 8px;
          border: 1px solid var(--tech-border);
          border-radius: 6px;
          background: #151f38;
          color: #dce3f2;
          font-size: 9px;
        }
        .tech-check-item:has(input:checked) { border-color: #4567a8; background: #192644; }
        .tech-check-item input { accent-color: #668cef; }
        .tech-notes-label { display: block; margin-bottom: 5px; font-size: 9px; font-weight: 700; }
        .tech-notes {
          width: 100%;
          min-height: 38px;
          resize: vertical;
          border: 1px solid var(--tech-border);
          border-radius: 6px;
          padding: 8px;
          background: #192440;
          color: #fff;
          font: inherit;
          font-size: 9px;
        }
        .tech-detail-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; margin-top: 10px; }
        .tech-detail-actions .tech-button { min-height: 32px; font-size: 9px; }
        .tech-button.danger { border-color: #a83949; background: #54212d; color: #ff9ca6; }
        .tech-button.success { border-color: #35cf97; background: #35cf97; color: #06291e; font-weight: 700; }
        .tech-notice, .tech-error {
          margin: 0 0 10px;
          padding: 9px 11px;
          border-radius: 7px;
          font-size: 10px;
        }
        .tech-notice { background: #0d493b; color: #bbf7d0; }
        .tech-error { background: #54212d; color: #fecaca; }
        .tech-schedule { display: grid; gap: 8px; }
        .tech-schedule-row { display: grid; grid-template-columns: 75px 1fr auto; align-items: center; gap: 10px; padding: 11px; border: 1px solid var(--tech-border); border-radius: 8px; background: #151f38; }
        .tech-schedule-row time { color: #faa719; font-size: 10px; font-weight: 700; }
        .tech-schedule-row strong { font-size: 11px; }
        .tech-schedule-row span { color: var(--tech-muted); font-size: 9px; }
        .tech-empty { padding: 18px; border: 1px solid var(--tech-border); border-radius: 8px; color: var(--tech-muted); font-size: 11px; text-align: center; }
        @media (max-width: 560px) {
          .technician-page { padding: 0; }
          .tech-shell { min-height: 100vh; border: 0; border-radius: 0; }
          .tech-header { padding: 0 11px; }
          .tech-nav { gap: 10px; }
          .tech-header-right { gap: 9px; }
          .tech-content { padding: 14px 10px; }
          .tech-task-actions { margin-top: 9px; }
          .tech-facts { grid-template-columns: 1fr; }
        }
      `}</style>

      <div className="tech-shell">
        <header className="tech-header">
          <NavLink className="tech-brand" to="/coordinator-dashboard">
            <span className="tech-brand-icon" />HallMate
          </NavLink>
          <div className="tech-header-right">
            <nav className="tech-nav" aria-label="Coordinator navigation">
              <button
                type="button"
                className={section === "tasks" ? "active" : ""}
                onClick={() => { setSection("tasks"); setSelectedTaskId(null); }}
              >
                My tasks
              </button>
              <button
                type="button"
                className={section === "schedule" ? "active" : ""}
                onClick={() => { setSection("schedule"); setSelectedTaskId(null); }}
              >
                Schedule
              </button>
            </nav>
            <button className="tech-avatar" type="button" onClick={handleLogout} title="Log out">
              {initials}
            </button>
          </div>
        </header>

        <main className="tech-content">
          {notice && <p className="tech-notice" role="status">{notice}</p>}
          {error && <p className="tech-error" role="alert">{error}</p>}
          {loading ? (
            <div className="tech-empty">Loading your assignments...</div>
          ) : section === "schedule" ? (
            <>
              <div className="tech-heading">
                <h1>Schedule</h1>
                <p>Your assigned setup and event times.</p>
              </div>
              <div className="tech-schedule">
                {tasks.filter((task) => task.status !== "completed").length === 0 ? (
                  <p className="tech-empty">No upcoming tasks.</p>
                ) : tasks.filter((task) => task.status !== "completed").map((task) => (
                  <article className="tech-schedule-row" key={task.id}>
                    <time>{formatTaskDate(task.date)}</time>
                    <div><strong>{task.title}</strong><br /><span>{task.hall} · setup {task.setupTime}</span></div>
                    <span className={`tech-status ${task.status}`}>{statusLabel(task.status)}</span>
                  </article>
                ))}
              </div>
            </>
          ) : selectedTask ? (
            <>
              <div className="tech-detail-title">
                <div>
                  <h1>{selectedTask.title}</h1>
                  <p>{selectedTask.id} · {selectedTask.hall} · {formatTaskDate(selectedTask.date)}</p>
                </div>
                <span className={`tech-status ${selectedTask.status}`}>{statusLabel(selectedTask.status)}</span>
              </div>

              <div className="tech-facts">
                <div className="tech-fact"><span>Setup time</span><strong>{selectedTask.setupTime}</strong></div>
                <div className="tech-fact"><span>Event time</span><strong>{selectedTask.eventTime}</strong></div>
                <div className="tech-fact"><span>Guests</span><strong>{selectedTask.guests}</strong></div>
              </div>

              <h2 className="tech-subtitle">Setup checklist</h2>
              <div className="tech-checklist">
                {selectedTask.checklist.map((item) => (
                  <label className="tech-check-item" key={item.id}>
                    <input
                      type="checkbox"
                      checked={item.complete}
                      disabled={selectedTask.status === "completed"}
                      onChange={(event) => handleChecklistChange(item.id, event.target.checked)}
                    />
                    {item.label}
                  </label>
                ))}
              </div>

              <label className="tech-notes-label" htmlFor="technician-notes">
                Notes for admin (optional)
              </label>
              <textarea
                className="tech-notes"
                id="technician-notes"
                value={selectedTask.notes}
                placeholder="Add a note for the admin..."
                disabled={selectedTask.status === "completed"}
                onChange={(event) => updateTask(selectedTask.id, { notes: event.target.value })}
              />

              {selectedTask.issue && (
                <p className="tech-error">Reported issue: {selectedTask.issue}</p>
              )}
              {selectedTask.status !== "completed" && (
                <div className="tech-detail-actions">
                  <button className="tech-button danger" type="button" onClick={() => {
                    setIssueDraft("");
                    setNotice("Describe the issue in the notes field and press Report issue.");
                  }}>
                    Report issue
                  </button>
                  <button className="tech-button success" type="button" onClick={handleCompleteTask}>
                    Mark as completed
                  </button>
                </div>
              )}
              <button className="tech-button" type="button" onClick={() => setSelectedTaskId(null)} style={{ marginTop: 9 }}>
                ← Back to my tasks
              </button>
              {notice?.startsWith("Describe") && (
                <div className="tech-detail-actions">
                  <input
                    className="tech-notes"
                    aria-label="Issue description"
                    placeholder="Describe the issue..."
                    value={issueDraft}
                    onChange={(event) => setIssueDraft(event.target.value)}
                  />
                  <button className="tech-button danger" type="button" onClick={handleReportIssue}>
                    Submit report
                  </button>
                </div>
              )}
            </>
          ) : (
            <>
              <div className="tech-heading">
                <h1>My tasks</h1>
                <p>{tasks.length} assignments · {user?.name || "Coordinator"}</p>
              </div>
              <div className="tech-tabs" role="tablist" aria-label="Filter tasks">
                {[
                  ["upcoming", "Upcoming"],
                  ["in_progress", "In progress"],
                  ["completed", "Completed"],
                ].map(([value, label]) => (
                  <button
                    type="button"
                    role="tab"
                    aria-selected={filter === value}
                    className={filter === value ? "active" : ""}
                    key={value}
                    onClick={() => { setFilter(value); setNotice(""); }}
                  >
                    {label}
                  </button>
                ))}
              </div>
              {filteredTasks.length === 0 ? (
                <p className="tech-empty">No tasks in this section.</p>
              ) : (
                <div className="tech-task-list">
                  {filteredTasks.map((task) => (
                    <article className="tech-task-card" key={task.id}>
                      <div className="tech-task-top">
                        <div>
                          <h2>{task.title}</h2>
                          <p className="tech-task-meta">{task.id} · {task.hall}</p>
                          <p className="tech-task-date">{formatTaskDate(task.date)} · Setup {task.setupTime}</p>
                        </div>
                        <span className={`tech-status ${task.status}`}>{statusLabel(task.status)}</span>
                      </div>
                      <div className="tech-task-actions">
                        {task.status === "upcoming" ? (
                          <button className="tech-button primary" type="button" onClick={() => handleStartTask(task)}>
                            Start task
                          </button>
                        ) : (
                          <button className="tech-button" type="button" onClick={() => setSelectedTaskId(task.id)}>
                            View details
                          </button>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export default TechnicianTasks;
