import { useMemo, useState } from "react";
import Icon from "../../../components/ui/Icon.jsx";
import Toast from "../../../components/ui/Toast.jsx";
import { downloadCSV } from "../../../utils/csv.js";
import { useToast } from "../../../utils/hooks.js";
import "../admin-shared.css";

// Demo data. Replace with GET /api/admin/users
const USERS = [
  {
    id: 1,
    name: "Rafiul Hasan",
    email: "rafiul@email.com",
    phone: "01712345678",
    role: "user",
    orders: 4,
    spent: 14200,
    joined: "2026-08-14",
  },
  {
    id: 2,
    name: "Samiha Ahmed",
    email: "samiha@email.com",
    phone: "01898765432",
    role: "user",
    orders: 2,
    spent: 3000,
    joined: "2026-09-02",
  },
  {
    id: 3,
    name: "Tanvir Rahman",
    email: "tanvir@email.com",
    phone: "01911223344",
    role: "user",
    orders: 1,
    spent: 2500,
    joined: "2026-10-19",
  },
  {
    id: 4,
    name: "Nusrat Jahan",
    email: "nusrat@email.com",
    phone: "01555667788",
    role: "user",
    orders: 6,
    spent: 21800,
    joined: "2026-07-01",
  },
  {
    id: 5,
    name: "Mahin Khan",
    email: "mahin@email.com",
    phone: "01733445566",
    role: "user",
    orders: 0,
    spent: 0,
    joined: "2026-12-01",
  },
  {
    id: 6,
    name: "Admin",
    email: "admin@tapntix.com",
    phone: "",
    role: "admin",
    orders: 0,
    spent: 0,
    joined: "2026-06-01",
  },
];
const inr = (n) => Number(n).toLocaleString("en-IN");

export default function Users() {
  const [q, setQ] = useState("");
  const [role, setRole] = useState("");
  const [msg, toast] = useToast();
  const list = useMemo(
    () =>
      USERS.filter(
        (u) =>
          (!role || u.role === role) &&
          (!q ||
            `${u.name} ${u.email} ${u.phone}`
              .toLowerCase()
              .includes(q.toLowerCase())),
      ),
    [q, role],
  );

  return (
    <div className="adm">
      <header className="adm__head">
        <h1 className="adm__title">
          Users <span>({USERS.length})</span>
        </h1>
        <button
          type="button"
          className="adm-btn"
          onClick={() => {
            downloadCSV("tapntix-users.csv", [
              [
                "Name",
                "Email",
                "Phone",
                "Role",
                "Orders",
                "Spent (BDT)",
                "Joined",
              ],
              ...list.map((u) => [
                u.name,
                u.email,
                u.phone,
                u.role,
                u.orders,
                u.spent,
                u.joined,
              ]),
            ]);
            toast("Users exported");
          }}
        >
          Export CSV <Icon name="download" size={18} />
        </button>
      </header>
      <div className="adm-tools">
        <label className="adm-search">
          <Icon name="search" size={18} />
          <span className="sr-only">Search users</span>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name, email, phone..."
          />
        </label>
        <select
          className="adm-select"
          aria-label="Role"
          value={role}
          onChange={(e) => setRole(e.target.value)}
        >
          <option value="">Role</option>
          <option value="user">User</option>
          <option value="admin">Admin</option>
        </select>
      </div>
      <div className="adm-table">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Contact</th>
              <th>Role</th>
              <th className="num">Orders</th>
              <th className="num">Spent</th>
              <th>Joined</th>
            </tr>
          </thead>
          <tbody>
            {list.length === 0 && (
              <tr>
                <td colSpan={6} className="adm-empty">
                  No users found
                </td>
              </tr>
            )}
            {list.map((u) => (
              <tr key={u.id}>
                <td>
                  <b>{u.name}</b>
                </td>
                <td>
                  {u.email}
                  <small>{u.phone || "—"}</small>
                </td>
                <td>
                  <span className={`adm-pill adm-pill--${u.role}`}>
                    {u.role}
                  </span>
                </td>
                <td className="num">{u.orders}</td>
                <td className="num">৳ {inr(u.spent)}</td>
                <td>{u.joined}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p style={{ marginTop: 14, fontSize: 12, color: "var(--grey)" }}>
        Only two roles exist: user and admin. Organisers send event requests to
        the admin.
      </p>
      <Toast message={msg} />
    </div>
  );
}
