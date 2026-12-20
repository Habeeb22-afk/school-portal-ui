import { useEffect, useState } from "react";
import Badge from "./Badge";

const BASE = import.meta.env.VITE_API_URL || "http://localhost:8080";

const DEMO_ACCOUNTS = [
    { label: "Admin", username: "admin", password: "Demo@Admin2026" },
    { label: "Teacher", username: "teacher1", password: "Demo@Teacher2026" },
    { label: "Student", username: "student1", password: "Demo@Student2026" },
];

export default function App() {
    const [auth, setAuth] = useState(null); // Basic auth header
    const [user, setUser] = useState(null); // { username, role }
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");

    const [students, setStudents] = useState([]);
    const [myScores, setMyScores] = useState([]);
    const [name, setName] = useState("");
    const [className, setClassName] = useState("");
    const [editingId, setEditingId] = useState(null);

    const [scoreStudentId, setScoreStudentId] = useState("");
    const [subject, setSubject] = useState("");
    const [mark, setMark] = useState("");

    function request(path, options = {}) {
        return fetch(BASE + path, {
            ...options,
            headers: {
                "Content-Type": "application/json",
                "X-Requested-With": "XMLHttpRequest",
                Authorization: auth,
                ...options.headers,
            },
        });
    }

    async function login(e) {
        e.preventDefault();
        const header = "Basic " + btoa(username + ":" + password);
        try {
            const res = await fetch(BASE + "/me", {
                headers: { Authorization: header, "X-Requested-With": "XMLHttpRequest" },
            });
            if (!res.ok) {
                setError("Wrong username or password");
                return;
            }
            setError("");
            setAuth(header);
            setUser(await res.json());
            setPassword("");
            setShowPassword(false);
        } catch {
            setError("Cannot reach the server. Is the backend running?");
        }
    }

    function logout() {
        setAuth(null);
        setUser(null);
        setStudents([]);
        setMyScores([]);
    }

    async function load() {
        const res = await request("/students");
        if (res.ok) setStudents(await res.json());
    }

    useEffect(() => {
        if (!auth || !user) return;
        const headers = { Authorization: auth, "X-Requested-With": "XMLHttpRequest" };
        if (user.role === "STUDENT") {
            fetch(BASE + "/my-scores", { headers })
                .then((res) => (res.ok ? res.json() : []))
                .then(setMyScores);
        } else {
            fetch(BASE + "/students", { headers })
                .then((res) => (res.ok ? res.json() : []))
                .then(setStudents);
        }
    }, [auth, user]);

    async function save(e) {
        e.preventDefault();
        await request(editingId ? `/students/${editingId}` : "/students", {
            method: editingId ? "PUT" : "POST",
            body: JSON.stringify({ name, className }),
        });
        setName("");
        setClassName("");
        setEditingId(null);
        await load();
    }

    async function remove(id) {
        await request(`/students/${id}`, { method: "DELETE" });
        await load();
    }

    function startEdit(s) {
        setEditingId(s.id);
        setName(s.name);
        setClassName(s.className);
    }

    async function addScore(e) {
        e.preventDefault();
        const res = await request("/scores", {
            method: "POST",
            body: JSON.stringify({
                studentId: Number(scoreStudentId),
                subject,
                mark: Number(mark),
            }),
        });
        if (res.ok) {
            setSubject("");
            setMark("");
            alert("Score saved");
        } else {
            alert("Could not save. Marks must be 0 to 100.");
        }
    }

    if (!user) {
        return (
            <div className="login-wrap">
                <div className="card">
                    <div className="login-brand">
                        <Badge size={72} />
                        <h1>Elitz School</h1>
                        <small>Student Portal</small>
                    </div>
                    <form className="stack" onSubmit={login}>
                        <input
                            placeholder="Username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                        />
                        <div className="password-field">
                            <input
                                type={showPassword ? "text" : "password"}
                                placeholder="Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                            <button
                                type="button"
                                className="toggle-password"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? "Hide" : "Show"}
                            </button>
                        </div>
                        <button className="primary" type="submit">Log in</button>
                    </form>
                    {error && <p className="error">{error}</p>}

                    <div className="demo-box">
                        <p className="demo-title">Demo project. Try a role:</p>
                        <div className="demo-buttons">
                            {DEMO_ACCOUNTS.map((a) => (
                                <button
                                    key={a.label}
                                    type="button"
                                    onClick={() => {
                                        setUsername(a.username);
                                        setPassword(a.password);
                                        setError("");
                                    }}
                                >
                                    {a.label}
                                </button>
                            ))}
                        </div>
                        <p className="demo-note">
                            Click a role, then Log in. All data is fictional. The first login may take up to a minute.
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    const topbar = (
        <div className="brand-bar">
            <div className="inner">
                <div className="brand">
                    <Badge size={40} />
                    <div>
                        <h1>Elitz School</h1>
                        <small>Student Portal</small>
                    </div>
                </div>
                <div className="user">
                    <span>
                        {user.username}
                        <span className="badge">{user.role}</span>
                    </span>
                    <button onClick={logout}>Log out</button>
                </div>
            </div>
        </div>
    );

    if (user.role === "STUDENT") {
        return (
            <>
                {topbar}
                <div className="page">
                    <div className="card">
                        <h2>My results</h2>
                        {myScores.length === 0 ? (
                            <p className="empty">No results yet.</p>
                        ) : (
                            <table>
                                <thead>
                                <tr>
                                    <th>Subject</th>
                                    <th>Mark</th>
                                </tr>
                                </thead>
                                <tbody>
                                {myScores.map((s) => (
                                    <tr key={s.id}>
                                        <td>{s.subject}</td>
                                        <td>{s.mark}</td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            </>
        );
    }

    const isAdmin = user.role === "ADMIN";

    return (
        <>
            {topbar}
            <div className="page">
                <div className="card">
                    <h2>Students</h2>

                    {isAdmin && (
                        <form className="row" onSubmit={save}>
                            <input
                                placeholder="Name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />
                            <input
                                placeholder="Class"
                                value={className}
                                onChange={(e) => setClassName(e.target.value)}
                                required
                            />
                            <button className="primary" type="submit">
                                {editingId ? "Update" : "Add"}
                            </button>
                        </form>
                    )}

                    {students.length === 0 ? (
                        <p className="empty">No students yet.</p>
                    ) : (
                        <table>
                            <thead>
                            <tr>
                                <th>Name</th>
                                <th>Class</th>
                                {isAdmin && <th className="right">Actions</th>}
                            </tr>
                            </thead>
                            <tbody>
                            {students.map((s) => (
                                <tr key={s.id}>
                                    <td>{s.name}</td>
                                    <td>{s.className}</td>
                                    {isAdmin && (
                                        <td className="actions">
                                            <button onClick={() => startEdit(s)}>Edit</button>
                                            <button className="danger" onClick={() => remove(s.id)}>
                                                Delete
                                            </button>
                                        </td>
                                    )}
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    )}
                </div>

                <div className="card">
                    <h2>Add a score</h2>
                    <form className="row" onSubmit={addScore}>
                        <select
                            value={scoreStudentId}
                            onChange={(e) => setScoreStudentId(e.target.value)}
                            required
                        >
                            <option value="">Choose student</option>
                            {students.map((s) => (
                                <option key={s.id} value={s.id}>
                                    {s.name}
                                </option>
                            ))}
                        </select>
                        <input
                            placeholder="Subject"
                            value={subject}
                            onChange={(e) => setSubject(e.target.value)}
                            required
                        />
                        <input
                            type="number"
                            min="0"
                            max="100"
                            placeholder="Mark"
                            value={mark}
                            onChange={(e) => setMark(e.target.value)}
                            required
                        />
                        <button className="primary" type="submit">Save score</button>
                    </form>
                </div>
            </div>
        </>
    );
}