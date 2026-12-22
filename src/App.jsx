import { useEffect, useMemo, useState } from "react";
import { Link, NavLink, Route, Routes } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import EventCard from "./components/EventCard";
import Clock from "./components/Clock";
import { useTheme } from "./context/ThemeContext";
import {
  addEvent,
  addParticipant,
  deleteEvent,
  removeParticipant,
  updateEvent
} from "./store";

function Home() {
  const [count, setCount] = useState(0);
  const eventsCount = useSelector(state => state.events.length);
  const participantsCount = useSelector(state => state.participants.length);

  return (
    <main className="container">
      <section className="panel hero">
        <span className="badge">TechFest 2026</span>
        <h1>Welcome to TechFest 2026!</h1>
        <p className="subtitle">
          Explore exciting technical events, register your spot, and showcase your skills.
        </p>
        <div className="actions">
          <Link className="btn-link" to="/events">Explore Events</Link>
          <Link className="btn-link secondary" to="/registration">Register Now</Link>
        </div>
      </section>

      <div className="home-grid">
        <section className="panel">
          <h2>Live Overview</h2>
          <div className="stats-grid">
            <div className="stat-box">
              <span className="stat-label">Available Events</span>
              <p className="number">{eventsCount}</p>
            </div>
            <div className="stat-box">
              <span className="stat-label">Session Registrations</span>
              <p className="number">{participantsCount}</p>
            </div>
          </div>
          <p className="clock-row">
            Current time: <Clock />
          </p>
        </section>

        <section className="panel">
          <h2>Participant counter</h2>
          <p className="number">{count}</p>
          <div className="actions">
            <button type="button" onClick={() => setCount(c => c + 1)}>Increment</button>
            <button type="button" onClick={() => setCount(c => Math.max(0, c - 1))}>Decrement</button>
            <button type="button" className="secondary" onClick={() => setCount(0)}>Reset</button>
          </div>
          <p className="muted-text">
            {count === 0
              ? "No participants yet."
              : count === 1
                ? "1 participant registered."
                : `${count} participants registered.`}
          </p>
        </section>
      </div>
    </main>
  );
}

function Events() {
  const dispatch = useDispatch();
  const events = useSelector(state => state.events);
  const [query, setQuery] = useState("");
  const [form, setForm] = useState({ name: "", category: "", venue: "" });
  const [editingId, setEditingId] = useState(null);

  const visible = useMemo(
    () =>
      events.filter(e =>
        `${e.name} ${e.category} ${e.venue}`.toLowerCase().includes(query.trim().toLowerCase())
      ),
    [events, query]
  );

  function submit(e) {
    e.preventDefault();
    const cleaned = {
      name: form.name.trim(),
      category: form.category.trim(),
      venue: form.venue.trim()
    };
    if (!cleaned.name || !cleaned.category || !cleaned.venue) return;

    if (editingId !== null) {
      dispatch(updateEvent({ id: editingId, ...cleaned }));
      setEditingId(null);
    } else {
      dispatch(addEvent({ id: Date.now(), ...cleaned }));
    }
    setForm({ name: "", category: "", venue: "" });
  }

  function edit(event) {
    setForm({ name: event.name, category: event.category, venue: event.venue });
    setEditingId(event.id);
  }

  function cancelEdit() {
    setEditingId(null);
    setForm({ name: "", category: "", venue: "" });
  }

  return (
    <main className="container">
      <div className="page-header">
        <div>
          <h1>Events</h1>
          <p className="subtitle">Browse, search, or manage TechFest events.</p>
        </div>
        <input
          className="search-input"
          aria-label="Search events"
          placeholder="Search events..."
          value={query}
          onChange={e => setQuery(e.target.value)}
        />
      </div>

      <form className="panel form-grid" onSubmit={submit}>
        <h2>{editingId === null ? "Add event" : "Update event"}</h2>
        <div className="form-row">
          <input
            placeholder="Event name"
            value={form.name}
            onChange={e => setForm({ ...form, name: e.target.value })}
            required
          />
          <input
            placeholder="Category"
            value={form.category}
            onChange={e => setForm({ ...form, category: e.target.value })}
            required
          />
          <input
            placeholder="Venue"
            value={form.venue}
            onChange={e => setForm({ ...form, venue: e.target.value })}
            required
          />
        </div>
        <div className="actions">
          <button type="submit">{editingId === null ? "Add event" : "Save changes"}</button>
          {editingId !== null && (
            <button type="button" className="secondary" onClick={cancelEdit}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="cards">
        {visible.map(event => (
          <div key={event.id} className="card-wrapper">
            <EventCard {...event} />
            <div className="actions">
              <button type="button" className="secondary small" onClick={() => edit(event)}>Edit</button>
              <button
                type="button"
                className="danger small"
                onClick={() => {
                  if (editingId === event.id) cancelEdit();
                  dispatch(deleteEvent(event.id));
                }}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
      {visible.length === 0 && <p className="muted-text">No matching events found.</p>}
    </main>
  );
}

function Registration() {
  const dispatch = useDispatch();
  const participants = useSelector(state => state.participants);
  const events = useSelector(state => state.events);
  const [form, setForm] = useState({ name: "", email: "", event: "" });
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState({});
  const [loaded, setLoaded] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/data/participants.json")
      .then(r => {
        if (!r.ok) throw new Error("Could not load participant data");
        return r.json();
      })
      .then(data => {
        if (active) setLoaded(data);
      })
      .catch(() => {
        if (active) setApiError("Unable to load sample participants.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function validate(cleaned) {
    const next = {};
    if (!cleaned.name) next.name = "Name is required.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned.email)) {
      next.email = "Enter a valid email.";
    }
    if (!cleaned.event) {
      next.event = "Select an event.";
    } else if (
      participants.some(
        p => p.email.toLowerCase() === cleaned.email.toLowerCase() && p.event === cleaned.event
      )
    ) {
      next.event = "This email is already registered for the selected event.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    setMessage("");
    const cleaned = {
      name: form.name.trim(),
      email: form.email.trim(),
      event: form.event
    };
    if (!validate(cleaned)) return;

    const participant = { id: Date.now(), ...cleaned };
    dispatch(addParticipant(participant));
    setMessage(`Registration confirmed for ${participant.name} — ${participant.event}.`);
    setForm({ name: "", email: "", event: "" });
    setErrors({});
  }

  return (
    <main className="container">
      <h1>Participant registration</h1>
      <p className="subtitle">Sign up for an upcoming TechFest event below.</p>

      <div className="reg-layout">
        <form className="panel form-grid" onSubmit={handleSubmit} noValidate>
          <h2>Register</h2>
          <label>
            Name
            <input
              placeholder="Enter full name"
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
            />
          </label>
          {errors.name && <small>{errors.name}</small>}

          <label>
            Email
            <input
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
            />
          </label>
          {errors.email && <small>{errors.email}</small>}

          <label>
            Selected event
            <select
              value={form.event}
              onChange={e => setForm({ ...form, event: e.target.value })}
            >
              <option value="">Choose an event</option>
              {events.map(ev => (
                <option key={ev.id} value={ev.name}>
                  {ev.name}
                </option>
              ))}
            </select>
          </label>
          {errors.event && <small>{errors.event}</small>}

          <div className="actions">
            <button type="submit">Register</button>
            <button
              type="button"
              className="secondary"
              onClick={() => {
                setForm({ name: "", email: "", event: "" });
                setErrors({});
                setMessage("");
              }}
            >
              Reset form
            </button>
          </div>
          {message && (
            <p className="success" role="status">
              {message}
            </p>
          )}
        </form>

        <div className="reg-lists">
          <section className="panel">
            <h2>Session registrations</h2>
            {participants.length ? (
              <ul className="participant-list">
                {participants.map(p => (
                  <li key={p.id}>
                    <div>
                      <strong>{p.name}</strong>
                      <div className="muted-text">{p.email}</div>
                    </div>
                    <div className="list-actions">
                      <span className="badge">{p.event}</span>
                      <button
                        type="button"
                        className="danger small"
                        onClick={() => dispatch(removeParticipant(p.id))}
                      >
                        Remove
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted-text">No registrations in this session yet.</p>
            )}
          </section>

          <section className="panel">
            <h2>Sample participants</h2>
            {loading ? (
              <p className="muted-text">Loading...</p>
            ) : apiError ? (
              <p className="error">{apiError}</p>
            ) : (
              <ul className="participant-list">
                {loaded.map(p => (
                  <li key={p.id}>
                    <div>
                      <strong>{p.name}</strong>
                      <div className="muted-text">{p.email}</div>
                    </div>
                    <span className="badge">{p.event}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

function About() {
  return (
    <main className="container">
      <h1>About TechFest</h1>
      <section className="panel">
        <p>
          TechFest is a college technical festival featuring coding, robotics, quizzes and innovation.
        </p>
      </section>
    </main>
  );
}

export default function App() {
  const { dark, toggleTheme } = useTheme();
  return (
    <>
      <header className="topbar">
        <Link className="brand" to="/">
          TechFest
        </Link>
        <nav>
          <NavLink to="/" end>
            Home
          </NavLink>
          <NavLink to="/events">Events</NavLink>
          <NavLink to="/registration">Registration</NavLink>
          <NavLink to="/about">About</NavLink>
        </nav>
        <button type="button" className="secondary small" onClick={toggleTheme}>
          {dark ? "Light mode" : "Dark mode"}
        </button>
      </header>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/events" element={<Events />} />
        <Route path="/registration" element={<Registration />} />
        <Route path="/about" element={<About />} />
        <Route
          path="*"
          element={
            <main className="container">
              <h1>404 — Page not found</h1>
              <Link className="btn-link" to="/">Return home</Link>
            </main>
          }
        />
      </Routes>
      <footer>© 2026 TechFest Event Registration Portal</footer>
    </>
  );
}
