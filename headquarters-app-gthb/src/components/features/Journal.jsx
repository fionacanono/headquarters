import { useEffect, useState, useRef } from "react";
import "./Journal.css";

const API = "http://localhost:5000/api";

export default function Journal({ isOpen, onClose }) {
  const [entries, setEntries] = useState([]);
  const [activeEntry, setActiveEntry] = useState(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [saved, setSaved] = useState(false);
  const autosaveTimer = useRef(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const deleteEntry = async () => {
    if (!activeEntry) return;
    await fetch(`${API}/journal/${activeEntry._id}`, { method: "DELETE" });
    const remaining = entries.filter((e) => e._id !== activeEntry._id);
    setEntries(remaining);
    setShowDeleteConfirm(false);
    if (remaining.length > 0) {
      loadEntry(remaining[0]);
    } else {
      createBlankEntry();
    }
  };

  // When journal opens, fetch entries and auto-create a blank one
  useEffect(() => {
    if (isOpen) {
      fetchEntries().then((data) => {
        if (data.length === 0) {
          createBlankEntry();
        } else {
          loadEntry(data[0]);
        }
      });
    }
  }, [isOpen]);

  const fetchEntries = async () => {
    const res = await fetch(`${API}/journal`);
    const data = await res.json();
    setEntries(data);
    return data;
  };

  const createBlankEntry = async () => {
    const res = await fetch(`${API}/journal`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "Untitled", content: "" }),
    });
    const entry = await res.json();
    setEntries((prev) => [entry, ...prev]);
    loadEntry(entry);
    return entry;
  };

  const loadEntry = (entry) => {
    setActiveEntry(entry);
    setTitle(entry.title);
    setContent(entry.content);
    setSaved(false);
  };

  const save = async (t, c) => {
    if (!activeEntry) return;
    const res = await fetch(`${API}/journal/${activeEntry._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: t, content: c }),
    });
    const updated = await res.json();
    setEntries((prev) =>
      prev.map((e) => (e._id === updated._id ? updated : e)),
    );
    setSaved(true);
  };

  const triggerAutosave = (newTitle, newContent) => {
    if (!activeEntry) return;
    clearTimeout(autosaveTimer.current);
    autosaveTimer.current = setTimeout(() => {
      save(newTitle, newContent);
    }, 1500);
  };

  const handleTitleChange = (e) => {
    setTitle(e.target.value);
    setSaved(false);
    triggerAutosave(e.target.value, content);
  };

  const handleContentChange = (e) => {
    setContent(e.target.value);
    setSaved(false);
    triggerAutosave(title, e.target.value);
  };

  const newEntry = async () => {
    await save(title, content);
    await createBlankEntry();
  };

  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-US", {
      month: "numeric",
      day: "numeric",
      year: "numeric",
    });

  return (
    <div className={`journal-overlay ${isOpen ? "journal-open" : ""}`}>
      <div className="journal-container">
        {/* LEFT — Main writing area */}
        <div className="journal-main">
          <div className="journal-header">
            <input
              className="journal-title-input neon-text"
              value={title}
              onChange={handleTitleChange}
              placeholder="Entry Title"
            />
            <span className="journal-date">
              {activeEntry
                ? formatDate(activeEntry.date)
                : formatDate(new Date())}
            </span>
          </div>
          <textarea
            className="journal-textarea"
            value={content}
            onChange={handleContentChange}
            onFocus={() => setSaved(false)}
            placeholder="Start writing..."
          />
          <div className="journal-save-row">
            <button
              className="journal-delete-btn neon-text"
              onClick={() => setShowDeleteConfirm(true)}
            >
              Delete
            </button>
            {saved && <span className="journal-saved-text">Entry saved.</span>}
          </div>

          {showDeleteConfirm && (
            <div className="journal-confirm-overlay">
              <div className="journal-confirm-box">
                <p>Are you sure?</p>
                <div className="journal-confirm-btns">
                  <button
                    className="confirm-delete neon-text"
                    onClick={deleteEntry}
                  >
                    Delete
                  </button>
                  <button
                    className="confirm-cancel neon-text"
                    onClick={() => setShowDeleteConfirm(false)}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT — Entry list */}
        <div className="journal-sidebar">
          <p className="journal-sidebar-title">Journal Entries</p>
          <div className="journal-entries-list">
            {entries.map((entry) => (
              <div
                key={entry._id}
                className={`journal-entry-item neon-text ${activeEntry?._id === entry._id ? "active" : ""}`}
                onClick={() => loadEntry(entry)}
              >
                {entry.title || "Untitled"}
              </div>
            ))}
          </div>
          <button className="journal-add-btn neon-text" onClick={newEntry}>
            +
          </button>
        </div>
      </div>

      {/* Back button */}
      <button className="journal-back-btn neon-text" onClick={onClose}>
        ✕
      </button>
    </div>
  );
}
