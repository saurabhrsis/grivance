/**
 * memdb: in-memory data layer behind the Mongoose models.
 *
 * When MongoDB is unreachable the API still serves real request/response
 * cycles with live sample data: this module swaps each model's statics for
 * equivalent in-memory implementations (find/aggregate/create/save/...),
 * seeded from config/sampleData.js. Controllers keep calling the exact same
 * model surface, so nothing above this layer changes.
 */
import bcrypt from "bcryptjs";
import Complaint from "../models/Complaint.js";
import DepartmentModel, { SubDepartment, Post } from "../models/Department.js";
import User from "../models/User.js";
import Notification from "../models/Meta.js";
import { Otp, WebsiteVisitor, Counter } from "../models/Meta.js";
import {
  buildComplaints,
  buildNotifications,
  DEPARTMENT_DEFS,
  USER_DEFS,
  VISITOR_COUNTER,
} from "./sampleData.js";

let active = false;
export function isMemoryMode() {
  return active;
}

/* ----------------------------- tiny id helper ---------------------------- */
function oid() {
  let s = "";
  for (let i = 0; i < 24; i += 1) s += Math.floor(Math.random() * 16).toString(16);
  return s;
}

/* ------------------------------ matching -------------------------------- */
function getPath(doc, path) {
  return path.split(".").reduce((o, k) => (o == null ? undefined : o[k]), doc);
}

function cmp(a, b) {
  const av = a instanceof Date ? a.getTime() : a;
  const bv = b instanceof Date ? b.getTime() : b;
  if (typeof av === "number" && typeof bv === "number") return av - bv;
  const an = Number(av);
  const bn = Number(bv);
  if (!Number.isNaN(an) && !Number.isNaN(bn) && av !== "" && bv !== "" && av != null && bv != null) return an - bn;
  return String(av ?? "") < String(bv ?? "") ? -1 : String(av ?? "") > String(bv ?? "") ? 1 : 0;
}

function matchValue(val, cond) {
  if (cond instanceof RegExp) return cond.test(String(val ?? ""));
  if (cond && typeof cond === "object" && !(cond instanceof Date) && !Array.isArray(cond)) {
    const ops = Object.keys(cond);
    if (ops.every((k) => k.startsWith("$"))) {
      return ops.every((op) => {
        const arg = cond[op];
        switch (op) {
          case "$in": return (arg || []).some((x) => String(x) === String(val));
          case "$nin": return !(arg || []).some((x) => String(x) === String(val));
          case "$gte": return cmp(val, arg) >= 0;
          case "$gt": return cmp(val, arg) > 0;
          case "$lte": return cmp(val, arg) <= 0;
          case "$lt": return cmp(val, arg) < 0;
          case "$ne": return String(val) !== String(arg);
          case "$eq": return String(val) === String(arg);
          case "$regex": return new RegExp(arg, cond.$options || "").test(String(val ?? ""));
          case "$options": return true;
          case "$exists": return (val !== undefined) === !!arg;
          default: return false;
        }
      });
    }
  }
  if (cond === null) return val === null || val === undefined;
  if (val instanceof Date || cond instanceof Date) return cmp(val, cond) === 0;
  return String(val ?? "") === String(cond ?? "");
}

function matches(doc, filter = {}) {
  return Object.entries(filter).every(([key, cond]) => {
    if (key === "$or") return (cond || []).some((c) => matches(doc, c));
    if (key === "$and") return (cond || []).every((c) => matches(doc, c));
    if (key === "$nor") return !(cond || []).some((c) => matches(doc, c));
    return matchValue(getPath(doc, key), cond);
  });
}

/* ----------------------------- projection ------------------------------- */
function applyProjection(doc, projection) {
  const out = { ...doc }; // methods are non-enumerable, so they drop here
  if (!projection) {
    if (out.password !== undefined) delete out.password; // schema default: select false
    return out;
  }
  let tokens;
  if (typeof projection === "string") tokens = projection.trim().split(/\s+/).filter(Boolean);
  else tokens = Object.entries(projection).map(([k, v]) => (v ? k : `-${k}`));
  const whitelist = tokens.filter((t) => !t.startsWith("-") && !t.startsWith("+"));
  const modifiers = tokens.filter((t) => t.startsWith("-") || t.startsWith("+"));
  if (whitelist.length) {
    const picked = { _id: out._id };
    for (const t of whitelist) if (out[t] !== undefined) picked[t] = out[t];
    for (const t of modifiers) if (t.startsWith("+") && out[t.slice(1)] !== undefined) picked[t.slice(1)] = out[t.slice(1)];
    return picked;
  }
  for (const t of modifiers) {
    const field = t.slice(1);
    if (t.startsWith("-")) delete out[field];
    else if (out[field] === undefined && doc[field] !== undefined) out[field] = doc[field];
  }
  return out;
}

/* ------------------------------ sorting --------------------------------- */
function sortRows(rows, sortSpec) {
  if (!sortSpec) return rows;
  const entries = Object.entries(sortSpec);
  return [...rows].sort((a, b) => {
    for (const [key, dir] of entries) {
      const c = cmp(getPath(a, key), getPath(b, key));
      if (c) return c * (dir < 0 ? -1 : 1);
    }
    return 0;
  });
}

/* ------------------------------- updates -------------------------------- */
function setPath(doc, path, value) {
  const keys = path.split(".");
  let o = doc;
  for (let i = 0; i < keys.length - 1; i += 1) {
    if (o[keys[i]] == null || typeof o[keys[i]] !== "object") o[keys[i]] = {};
    o = o[keys[i]];
  }
  o[keys[keys.length - 1]] = value;
}

function applyUpdate(doc, update = {}, { isInsert = false } = {}) {
  for (const [key, val] of Object.entries(update)) {
    if (key === "$set") for (const [p, v] of Object.entries(val)) setPath(doc, p, v);
    else if (key === "$inc") for (const [p, v] of Object.entries(val)) setPath(doc, p, (getPath(doc, p) || 0) + v);
    else if (key === "$setOnInsert") { if (isInsert) for (const [p, v] of Object.entries(val)) setPath(doc, p, v); }
    else if (key === "$unset") for (const p of Object.keys(val)) setPath(doc, p, undefined);
    else if (!key.startsWith("$")) setPath(doc, key, val);
  }
  doc.updatedAt = new Date();
}

/* -------------------------- aggregate helpers --------------------------- */
function aggExpr(doc, expr) {
  if (expr === null || expr === undefined) return null;
  if (typeof expr === "string") return expr.startsWith("$") ? getPath(doc, expr.slice(1)) : expr;
  if (typeof expr === "object") {
    if (expr.$dateToString) {
      const v = getPath(doc, expr.$dateToString.date.slice(1));
      if (!v) return null;
      const d = new Date(v);
      const pad = (n) => String(n).padStart(2, "0");
      return String(expr.$dateToString.format)
        .replace("%Y", String(d.getFullYear()))
        .replace("%m", pad(d.getMonth() + 1))
        .replace("%d", pad(d.getDate()));
    }
    if (expr.$cond) {
      const [test, yes, no] = expr.$cond;
      const t = test && test.$in ? (test.$in[1] || []).includes(aggExpr(doc, test.$in[0])) : !!aggExpr(doc, test);
      return t ? aggExpr(doc, yes) : aggExpr(doc, no);
    }
    if (expr.$toString) return String(aggExpr(doc, expr.$toString) ?? "");
  }
  return expr;
}

function runAggregate(rows, pipeline = []) {
  let out = rows.map((r) => ({ ...r }));
  for (const stage of pipeline) {
    if (stage.$match) out = out.filter((d) => matches(d, stage.$match));
    else if (stage.$sort) out = sortRows(out, stage.$sort);
    else if (stage.$limit) out = out.slice(0, stage.$limit);
    else if (stage.$skip) out = out.slice(stage.$skip);
    else if (stage.$count) out = [{ [stage.$count]: out.length }];
    else if (stage.$group) {
      const groups = new Map();
      for (const doc of out) {
        const keyVal = stage.$group._id === null || stage.$group._id === undefined
          ? null
          : aggExpr(doc, stage.$group._id);
        const key = JSON.stringify(keyVal ?? null);
        if (!groups.has(key)) {
          const row = { _id: keyVal };
          for (const [field, acc] of Object.entries(stage.$group)) {
            if (field === "_id") continue;
            row[field] = acc && acc.$sum !== undefined
              ? 0
              : acc && acc.$avg !== undefined ? { __avg: [] }
                : acc && acc.$first !== undefined ? undefined
                  : acc && acc.$push !== undefined ? []
                    : acc && acc.$max !== undefined ? null
                      : acc && acc.$min !== undefined ? null
                        : undefined;
          }
          groups.set(key, row);
        }
        const row = groups.get(key);
        for (const [field, acc] of Object.entries(stage.$group)) {
          if (field === "_id") continue;
          const v = aggExpr(doc, acc?.$sum ?? acc?.$avg ?? acc?.$first ?? acc?.$last ?? acc?.$max ?? acc?.$min ?? acc?.$push ?? acc);
          if (acc?.$sum !== undefined) {
            const inc = typeof acc.$sum === "object" ? Number(v) || 0 : 1;
            row[field] = (row[field] || 0) + inc;
          } else if (acc?.$avg !== undefined) row[field].__avg.push(Number(v) || 0);
          else if (acc?.$push !== undefined) row[field].push(v);
          else if (acc?.$max !== undefined) row[field] = row[field] === null || cmp(v, row[field]) > 0 ? v : row[field];
          else if (acc?.$min !== undefined) row[field] = row[field] === null || cmp(v, row[field]) < 0 ? v : row[field];
          else if (acc?.$first !== undefined && row[field] === undefined) row[field] = v;
        }
      }
      out = [...groups.values()].map((row) => {
        for (const [field, acc] of Object.entries(stage.$group)) {
          if (field === "_id") continue;
          if (acc?.$avg !== undefined) {
            const arr = row[field].__avg || [];
            row[field] = arr.length ? arr.reduce((s, x) => s + x, 0) / arr.length : 0;
          }
        }
        return row;
      });
    } else {
      console.warn(`[memdb] unsupported aggregate stage ignored: ${Object.keys(stage).join(",")}`);
    }
  }
  return out;
}

/* ------------------------------ query object ---------------------------- */
class MemQuery {
  constructor(run) {
    this._run = run;
    this._opts = { projection: null, sort: null, skip: 0, limit: Infinity, lean: false };
  }
  select(p) { this._opts.projection = p; return this; }
  sort(s) { this._opts.sort = s; return this; }
  skip(n) { this._opts.skip = Number(n) || 0; return this; }
  limit(n) { this._opts.limit = Number(n); return this; }
  lean() { this._opts.lean = true; return this; }
  exec() { return Promise.resolve().then(() => this._run(this._opts)); }
  then(onF, onR) { return this.exec().then(onF, onR); }
  catch(onR) { return this.exec().catch(onR); }
  finally(fn) { return this.exec().finally(fn); }
}

/* ---------------------------- model patching ---------------------------- */
const collections = new Map();

function attachMethods(doc, name, coll) {
  Object.defineProperty(doc, "save", {
    enumerable: false,
    value: async function save() {
      this.updatedAt = new Date();
      if (name === "users" && typeof this.password === "string" && !this.password.startsWith("$2")) {
        this.password = await bcrypt.hash(this.password, 8);
      }
      return this;
    },
  });
  if (name === "users") {
    Object.defineProperty(doc, "comparePassword", {
      enumerable: false,
      value: function comparePassword(candidate) {
        return bcrypt.compare(String(candidate), String(this.password || ""));
      },
    });
    Object.defineProperty(doc, "isModified", { enumerable: false, value: () => true });
  }
  return doc;
}

function patchModel(Model, name, defaults = {}) {
  const coll = [];
  collections.set(name, coll);

  const materialize = (raw) => {
    const doc = { ...defaults, ...raw };
    if (doc._id === undefined) doc._id = oid();
    if (doc.createdAt === undefined && !(name === "counters")) doc.createdAt = new Date();
    if (doc.updatedAt === undefined && !(name === "counters")) doc.updatedAt = doc.createdAt;
    return attachMethods(doc, name, coll);
  };

  const first = (opts, rows) => {
    let out = sortRows(rows, opts.sort);
    if (opts.skip) out = out.slice(opts.skip);
    if (opts.limit !== Infinity) out = out.slice(0, opts.limit);
    if (!out.length) return null;
    return opts.lean ? applyProjection(out[0], opts.projection) : out[0];
  };

  Model.find = (filter = {}, projection = null) => new MemQuery((opts) => {
    const rows = coll.filter((d) => matches(d, filter));
    let out = sortRows(rows, opts.sort || { createdAt: -1 });
    if (opts.skip) out = out.slice(opts.skip);
    if (opts.limit !== Infinity) out = out.slice(0, opts.limit);
    return out.map((d) => applyProjection(d, opts.projection || projection));
  });

  Model.findOne = (filter = {}, projection = null) => new MemQuery((opts) => first({ ...opts, projection: opts.projection || projection }, coll.filter((d) => matches(d, filter))));
  Model.findById = (id) => Model.findOne({ _id: String(id) });

  Model.countDocuments = async (filter = {}) => coll.filter((d) => matches(d, filter)).length;

  Model.create = async (raw) => {
    const doc = materialize({ ...raw });
    if (name === "users" && typeof doc.password === "string") doc.password = await bcrypt.hash(doc.password, 8);
    if (name === "notifications" && doc.time === undefined) doc.time = new Date();
    coll.push(doc);
    return doc;
  };
  Model.insertMany = async (docs) => Promise.all(docs.map((d) => Model.create(d)));

  const applyToMatches = (filter, update, { many }) => {
    const hits = coll.filter((d) => matches(d, filter));
    const target = many ? hits : hits.slice(0, 1);
    for (const d of target) applyUpdate(d, update);
    return { matchedCount: hits.length ? target.length : 0, modifiedCount: target.length };
  };
  Model.updateOne = async (filter, update) => applyToMatches(filter, update, { many: false });
  Model.updateMany = async (filter, update) => applyToMatches(filter, update, { many: true });

  Model.findOneAndUpdate = async (filter = {}, update = {}, options = {}) => {
    const hit = coll.find((d) => matches(d, filter));
    if (hit) {
      const before = { ...hit };
      applyUpdate(hit, update);
      return options.new ? hit : before;
    }
    if (!options.upsert) return null;
    const seed = {};
    for (const [k, v] of Object.entries(filter)) if (typeof v !== "object" || v instanceof Date) setPath(seed, k, v);
    const doc = materialize(seed);
    applyUpdate(doc, update, { isInsert: true });
    if (name === "users" && typeof doc.password === "string" && !doc.password.startsWith("$2")) {
      doc.password = await bcrypt.hash(doc.password, 8);
    }
    coll.push(doc);
    return doc;
  };

  Model.deleteOne = async (filter = {}) => {
    const idx = coll.findIndex((d) => matches(d, filter));
    if (idx >= 0) coll.splice(idx, 1);
    return { deletedCount: idx >= 0 ? 1 : 0 };
  };
  Model.deleteMany = async (filter = {}) => {
    const before = coll.length;
    for (let i = coll.length - 1; i >= 0; i -= 1) if (matches(coll[i], filter)) coll.splice(i, 1);
    return { deletedCount: before - coll.length };
  };

  Model.distinct = async (field, filter = {}) => [...new Set(coll.filter((d) => matches(d, filter)).map((d) => getPath(d, field)))];

  Model.aggregate = async (pipeline = []) => runAggregate(coll, pipeline);
}

/* -------------------------------- seeding ------------------------------- */
async function seed() {
  collections.forEach((c) => c.splice(0, c.length));

  for (const d of DEPARTMENT_DEFS) {
    const id = oid();
    const dept = await DepartmentModel.create({ ...d, departmentId: id, isActive: true, creationDate: new Date() });
    dept.departmentId = String(dept._id);
    for (const name of ["Head Office", "Taluka Office"]) {
      await SubDepartment.create({
        subDepartmentName: `${d.departmentName} ${name}`,
        departmentId: String(dept._id),
        head: d.head,
        location: "Nagpur District",
        isActive: true,
      });
    }
    await Post.create({ postName: "Assistant Engineer", departmentId: String(dept._id), level: 1, isActive: true });
  }

  for (const u of USER_DEFS) await User.create({ ...u, isActive: true });

  for (const c of buildComplaints()) await Complaint.create(c);
  for (const n of buildNotifications()) await Notification.create(n);

  await WebsiteVisitor.create({ key: "total", counter: VISITOR_COUNTER });
  await Counter.create({ name: `complaint-${new Date().getFullYear()}`, seq: 200 });
}

/* --------------------------------- enable ------------------------------- */
export async function enableMemoryMode() {
  if (active) return;
  patchModel(Complaint, "complaints", { attachments: [], logs: [], complaintStatus: "New", escalated: false });
  patchModel(DepartmentModel, "departments", { isActive: true });
  patchModel(SubDepartment, "subDepartments", { isActive: true });
  patchModel(Post, "posts", { isActive: true });
  patchModel(User, "users", { isActive: true, userType: "User", level: 0 });
  patchModel(Notification, "notifications", { read: false, type: "info" });
  patchModel(Otp, "otps", { consumed: false });
  patchModel(WebsiteVisitor, "visitors", { key: "total", counter: 0 });
  patchModel(Counter, "counters", { seq: 0 });
  await seed();
  active = true;
  console.info("[memdb] in-memory data store enabled (sample data seeded)");
}
