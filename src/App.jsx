import { useEffect, useState } from "react";

const API = "http://localhost:8080/students";

export default function App() {
  const [students, setStudents] = useState([]);
  const [name, setName] = useState("");
  const [className, setClassName] = useState("");
  const [editingId, setEditingId] = useState(null);

  async function load() {
    const res = await fetch(API);
    setStudents(await res.json());
  }

  useEffect(() => {
    load();
  }, []);

  async function save(e) {
    e.preventDefault();
    const url = editingId ? `${API}/${editingId}` : API;
    await fetch(url, {
      method: editingId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, className }),
    });
    setName("");
    setClassName("");
    setEditingId(null);
    load();
  }

  async function remove(id) {
    await fetch(`${API}/${id}`, { method: "DELETE" });
    load();
  }

  function startEdit(s) {
    setEditingId(s.id);
    setName(s.name);
    setClassName(s.className);
  }

  return (
      <div style={{ maxWidth: 600, margin: "2rem auto", textAlign: "left" }}>
        <h1>Students</h1>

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

        <ul>
          {students.map((s) => (
              <li key={s.id}>
                {s.name} ({s.className}){" "}
                <button onClick={() => startEdit(s)}>Edit</button>{" "}
                <button onClick={() => remove(s.id)}>Delete</button>
              </li>
          ))}
        </ul>
      </div>
  );
}