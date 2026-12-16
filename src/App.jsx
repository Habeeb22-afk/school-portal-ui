import { useEffect, useState } from "react";

const BASE = "http://localhost:8080";

export default function App() {
    const [auth, setAuth] = useState(null); // Basic auth header
    const [user, setUser] = useState(null); // { username, role }
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const [students, setStudents] = useState([]);
    const [name, setName] = useState("");
    const [className, setClassName] = useState("");
    const [editingId, setEditingId] = useState(null);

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
    }

    function logout() {
        setAuth(null);
        setUser(null);
        setStudents([]);
    }

    async function load() {
        const res = await request("/students");
        if (res.ok) setStudents(await res.json());
    }

    useEffect(() => {
        if (!auth) return;
        fetch(BASE + "/students", {
            headers: { Authorization: auth, "X-Requested-With": "XMLHttpRequest" },
        })
            .then((res) => (res.ok ? res.json() : []))
            .then(setStudents);
    }, [auth]);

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

    if (!user) {
        return (
            <div style={{ maxWidth: 400, margin: "2rem auto", textAlign: "left" }}>
                <h1>Login</h1>
                <form onSubmit={login}>
                    <input
                        placeholder="Username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                    />
                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                    <button type="submit">Log in</button>
                </form>
                {error && <p style={{ color: "red" }}>{error}</p>}
            </div>
        );
    }

    const isAdmin = user.role === "ADMIN";

    return (
        <div style={{ maxWidth: 600, margin: "2rem auto", textAlign: "left" }}>
            <p>
                Logged in as <b>{user.username}</b> ({user.role}){" "}
                <button onClick={logout}>Log out</button>
            </p>
            <h1>Students</h1>

            {isAdmin && (
                <form onSubmit={save}>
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
                    <button type="submit">{editingId ? "Update" : "Add"}</button>
                </form>
            )}

            <ul>
                {students.map((s) => (
                    <li key={s.id}>
                        {s.name} ({s.className}){" "}
                        {isAdmin && (
                            <>
                                <button onClick={() => startEdit(s)}>Edit</button>{" "}
                                <button onClick={() => remove(s.id)}>Delete</button>
                            </>
                        )}
                    </li>
                ))}
            </ul>
        </div>
    );
}