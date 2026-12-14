import React, { useState, useEffect, useMemo } from "react";
import {
  Plus, Search, Pencil, Trash2, Building2, Network, Briefcase, Users, UserCog,
  RefreshCcw, X, Save,
} from "lucide-react";
import { list, create, update, remove } from "../../data/store";
import { officeApi } from "../../services/officeApi";
import { talukas } from "../../data/district";
import { departments as deptSeed } from "../../data/mock";
import {
  StatusBadge, Pagination, Modal, ConfirmDialog, Field, Input, Select, EmptyState, Toast,
} from "../../components/ui";
import { clsx } from "../../lib/cn";

const PAGE_SIZE = 8;

/* write-through: map the admin form onto the legacy API body shapes */
function apiBody(collection, form, id, mode) {
  const active = form.status !== "Inactive";
  switch (collection) {
    case "departments":
      return mode === "create"
        ? { departmentName: form.name, departmentCode: form.code, head: form.head, talukas: [], services: [] }
        : { departmentId: id, departmentName: form.name, departmentCode: form.code, head: form.head, isActive: active };
    case "subDepartments":
      return mode === "create"
        ? { subDepartmentName: form.name, head: form.incharge, location: "" }
        : { subDepartmentId: id, subDepartmentName: form.name, head: form.incharge, isActive: active };
    case "posts":
      return mode === "create"
        ? { postName: form.name, level: form.level === "District" ? 2 : 1 }
        : { postId: id, postName: form.name, level: form.level === "District" ? 2 : 1, isActive: active };
    case "users":
      return mode === "create"
        ? {
            userId: `usr${Date.now().toString().slice(-6)}`,
            userName: form.name,
            password: `Temp@${Date.now().toString().slice(-6)}`,
            userType: form.role === "Department User" ? "User" : form.role,
            email: form.email,
            mobileNumber: String(form.mobile || "").replace(/\D/g, "").slice(-10),
            designation: form.post,
          }
        : { userId: id, userName: form.name, email: form.email, designation: form.post, isActive: active };
    case "superUsers":
      return mode === "create"
        ? {
            userId: `sup${Date.now().toString().slice(-6)}`,
            userName: form.name,
            password: `Temp@${Date.now().toString().slice(-6)}`,
            userType: "Super User",
            email: form.email,
            designation: form.post,
          }
        : { userId: id, userName: form.name, email: form.email, designation: form.post, isActive: active };
    default:
      return form;
  }
}

function apiWrite(collection, mode, form, id) {
  const routes = {
    departments: [officeApi.department.create, officeApi.department.update],
    subDepartments: [officeApi.subDepartment.create, officeApi.subDepartment.update],
    posts: [officeApi.post.create, officeApi.post.update],
    users: [officeApi.user.create, officeApi.user.update],
    superUsers: [officeApi.superUser.create, officeApi.superUser.update],
  }[collection] || [];
  const fn = routes[mode === "create" ? 0 : 1];
  return fn ? fn(apiBody(collection, form, id, mode)) : Promise.resolve();
}

const configs = {
  departments: {
    title: "Department Management",
    subtitle: "District departments that receive and resolve citizen complaints.",
    icon: Building2,
    collection: "departments",
    idPrefix: "D",
    columns: [
      { key: "name", label: "Department" },
      { key: "code", label: "Code" },
      { key: "head", label: "Head of Department" },
      { key: "talukas", label: "Talukas" },
      { key: "status", label: "Status", badge: true },
    ],
    fields: [
      { key: "name", label: "Department name", required: true, placeholder: "e.g. Public Works (PWD)" },
      { key: "code", label: "Department code", required: true, placeholder: "e.g. PWD" },
      { key: "head", label: "Head of department", required: true, placeholder: "e.g. Executive Engineer" },
      { key: "talukas", label: "Talukas covered", type: "number" },
      { key: "status", label: "Status", type: "select", options: ["Active", "Inactive"] },
    ],
  },
  subDepartments: {
    title: "Sub Department Management",
    subtitle: "Divisions, cells and field units under each department.",
    icon: Network,
    collection: "subDepartments",
    idPrefix: "S",
    columns: [
      { key: "name", label: "Sub Department" },
      { key: "department", label: "Parent Department" },
      { key: "code", label: "Code" },
      { key: "incharge", label: "In-charge Post" },
      { key: "status", label: "Status", badge: true },
    ],
    fields: [
      { key: "name", label: "Sub department name", required: true, placeholder: "e.g. Roads & Bridges Division" },
      {
        key: "department", label: "Parent department", type: "select", required: true,
        options: deptSeed.map((d) => d.name),
      },
      { key: "code", label: "Code", required: true, placeholder: "e.g. PWD-RB" },
      { key: "incharge", label: "In-charge post", placeholder: "e.g. Deputy Engineer" },
      { key: "status", label: "Status", type: "select", options: ["Active", "Inactive"] },
    ],
  },
  posts: {
    title: "Post Name Management",
    subtitle: "Official posts that can be assigned to portal users.",
    icon: Briefcase,
    collection: "posts",
    idPrefix: "P",
    columns: [
      { key: "name", label: "Post Name" },
      { key: "level", label: "Level" },
      { key: "description", label: "Description" },
      { key: "status", label: "Status", badge: true },
    ],
    fields: [
      { key: "name", label: "Post name", required: true, placeholder: "e.g. Tahsildar" },
      { key: "level", label: "Level", type: "select", options: ["District", "Taluka", "Field", "Counter"] },
      { key: "description", label: "Description", placeholder: "Roles and responsibilities" },
      { key: "status", label: "Status", type: "select", options: ["Active", "Inactive"] },
    ],
  },
  users: {
    title: "User Management",
    subtitle: "Department officers and customer care executives with portal access.",
    icon: Users,
    collection: "users",
    idPrefix: "U",
    columns: [
      { key: "name", label: "Name" },
      { key: "role", label: "Role" },
      { key: "department", label: "Department" },
      { key: "post", label: "Post" },
      { key: "taluka", label: "Taluka" },
      { key: "mobile", label: "Mobile" },
      { key: "status", label: "Status", badge: true },
    ],
    fields: [
      { key: "name", label: "Full name", required: true, placeholder: "e.g. Shri R. K. Patil" },
      { key: "role", label: "Role", type: "select", options: ["Department User", "Customer Care"], required: true },
      {
        key: "department", label: "Department", type: "select", required: true,
        options: ["Collectorate", ...deptSeed.map((d) => d.name)],
      },
      { key: "post", label: "Post", placeholder: "e.g. Executive Engineer" },
      { key: "taluka", label: "Taluka", type: "select", options: ["All", ...talukas] },
      { key: "mobile", label: "Mobile (masked)", placeholder: "98••••2211" },
      { key: "email", label: "Email", type: "email", placeholder: "user@example.gov.in" },
      { key: "status", label: "Status", type: "select", options: ["Active", "Inactive"] },
    ],
  },
  superUsers: {
    title: "Super User Management",
    subtitle: "District level approvers with multi-department oversight.",
    icon: UserCog,
    collection: "superUsers",
    idPrefix: "SU",
    columns: [
      { key: "name", label: "Name" },
      { key: "post", label: "Post" },
      { key: "scope", label: "Department Scope" },
      { key: "mobile", label: "Mobile" },
      { key: "status", label: "Status", badge: true },
    ],
    fields: [
      { key: "name", label: "Full name", required: true, placeholder: "e.g. Smt. A. R. Deshmukh" },
      { key: "post", label: "Post", required: true, placeholder: "e.g. District Collector" },
      { key: "scope", label: "Department scope", placeholder: "e.g. All Departments · All Talukas" },
      { key: "mobile", label: "Mobile (masked)", placeholder: "98••••0001" },
      { key: "email", label: "Email", type: "email" },
      { key: "status", label: "Status", type: "select", options: ["Active", "Inactive"] },
    ],
  },
};

export default function CrudPanel({ kind }) {
  const cfg = configs[kind];
  const rows = list(cfg.collection);
  const Icon = cfg.icon;

  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState(null); // {mode:'create'|'edit', item}
  const [form, setForm] = useState({});
  const [errors, setErrors] = useState({});
  const [confirm, setConfirm] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    setPage(1);
  }, [query]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return rows.filter((r) => Object.values(r).some((v) => String(v).toLowerCase().includes(q)));
  }, [rows, query]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageRows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const openCreate = () => {
    const init = {};
    cfg.fields.forEach((f) => {
      if (f.type === "select") init[f.key] = f.options[0];
      else if (f.type === "number") init[f.key] = 9;
      else init[f.key] = "";
    });
    setForm(init);
    setErrors({});
    setModal({ mode: "create" });
  };

  const openEdit = (item) => {
    setForm({ ...item });
    setErrors({});
    setModal({ mode: "edit", item });
  };

  const save = () => {
    const err = {};
    cfg.fields.forEach((f) => {
      if (f.required && !String(form[f.key] || "").trim()) err[f.key] = `${f.label} is required`;
    });
    setErrors(err);
    if (Object.keys(err).length) return;

    if (modal.mode === "create") {
      const nums = rows.map((r) => parseInt(String(r.id).replace(/\D/g, ""), 10)).filter((n) => !Number.isNaN(n));
      const id = `${cfg.idPrefix}${String((nums.length ? Math.max(...nums) : 0) + 1).padStart(2, "0")}`;
      create(cfg.collection, { ...form, id });
      // write-through to the live API (local row stays if the API is unreachable)
      apiWrite(cfg.collection, "create", form, id).catch(() => {});
      setToast({ title: "Created successfully", message: `New entry ${id} added` });
    } else {
      update(cfg.collection, modal.item.id, form);
      apiWrite(cfg.collection, "update", form, modal.item.id).catch(() => {});
      setToast({ title: "Updated successfully", message: `${modal.item.id} saved` });
    }
    setModal(null);
  };

  return (
    <div className="space-y-6">
      <Toast toast={toast} onClose={() => setToast(null)} />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-linear-to-br from-royal-500 to-royal-700 text-white shadow-soft">
            <Icon size={22} />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-ink-900">{cfg.title}</h1>
            <p className="mt-0.5 text-sm text-ink-500">{cfg.subtitle}</p>
          </div>
        </div>
        <button className="btn-primary" onClick={openCreate}>
          <Plus size={16} /> Add new
        </button>
      </div>

      {/* search */}
      <div className="card p-5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[260px] flex-1">
            <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" />
            <Input className="pl-11" placeholder={`Search ${cfg.title.toLowerCase()}…`} value={query}
              onChange={(e) => setQuery(e.target.value)} />
          </div>
          <button className="btn-ghost" onClick={() => setQuery("")}>
            <RefreshCcw size={15} /> Reset
          </button>
          <p className="text-xs text-ink-400"><b className="text-ink-600">{filtered.length}</b> records</p>
        </div>
      </div>

      {/* table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table-x">
            <thead>
              <tr>
                <th>ID</th>
                {cfg.columns.map((c) => <th key={c.key}>{c.label}</th>)}
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {pageRows.map((r) => (
                <tr key={r.id}>
                  <td><span className="font-mono text-xs font-semibold text-royal-700">{r.id}</span></td>
                  {cfg.columns.map((c) => (
                    <td key={c.key} className={clsx(c.key === "name" && "font-semibold text-ink-800")}>
                      {c.badge ? <StatusBadge status={r[c.key]} /> : <span className="text-xs">{r[c.key] ?? ""}</span>}
                    </td>
                  ))}
                  <td>
                    <div className="flex justify-end gap-1.5">
                      <button className="btn-ghost btn-sm" onClick={() => openEdit(r)}>
                        <Pencil size={13} /> Edit
                      </button>
                      <button className="btn-danger btn-sm" onClick={() => setConfirm(r)}>
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {pageRows.length === 0 && (
            <EmptyState icon={Icon} title="No records found" text="Try a different search or add a new entry." />
          )}
        </div>
        <Pagination page={page} pageCount={pageCount} onChange={setPage} />
      </div>

      {/* Create / Edit modal */}
      <Modal
        open={!!modal}
        onClose={() => setModal(null)}
        title={modal?.mode === "create" ? `Add ${cfg.title.replace(" Management", "").toLowerCase()}` : `Edit ${modal?.item?.id || ""}`}
        wide
        footer={
          <>
            <button className="btn-ghost btn-sm" onClick={() => setModal(null)}>
              <X size={14} /> Cancel
            </button>
            <button className="btn-primary btn-sm" onClick={save}>
              <Save size={14} /> {modal?.mode === "create" ? "Create" : "Save changes"}
            </button>
          </>
        }
      >
        <div className="grid gap-5 sm:grid-cols-2">
          {cfg.fields.map((f) => (
            <Field key={f.key} label={f.label} error={errors[f.key]}
              className={f.key === "description" || f.key === "scope" ? "sm:col-span-2" : ""}>
              {f.type === "select" ? (
                <Select value={form[f.key] || ""} error={errors[f.key]}
                  onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}>
                  {f.options.map((o) => <option key={o}>{o}</option>)}
                </Select>
              ) : (
                <Input
                  type={f.type || "text"}
                  placeholder={f.placeholder}
                  value={form[f.key] ?? ""}
                  error={errors[f.key]}
                  onChange={(e) => setForm({ ...form, [f.key]: f.type === "number" ? Number(e.target.value) : e.target.value })}
                />
              )}
            </Field>
          ))}
        </div>
      </Modal>

      {/* Delete confirm */}
      <ConfirmDialog
        open={!!confirm}
        title="Delete record?"
        message={`This will permanently remove ${confirm?.id ? `${confirm.id}: ` : ""}${confirm?.name || "this record"}. This action cannot be undone.`}
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          remove(cfg.collection, confirm.id);
          setToast({ title: "Record deleted", message: `${confirm.id} removed` });
          setConfirm(null);
        }}
      />
    </div>
  );
}
