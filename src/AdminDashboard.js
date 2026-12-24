"use client";

import { useEffect, useState } from "react";
import CustomerEditor from "./CustomerEditor";
import Customers from "./Customers";
import Login from "./Login";
import Overview from "./Overview";
import ProjectEditor from "./ProjectEditor";
import Projects from "./Projects";
import * as api from "./api";
import { STAGES } from "./stages";
import { Icon, Logo, Modal } from "./ui";
import "./AdminDashboard.css";

const VIEWS = [
  { id: "overview", label: "Overview" },
  { id: "projects", label: "Projects" },
  { id: "customers", label: "Customers" },
];
const NEEDED_TO_PUBLISH = ["subtitle", "description", "image"];

export default function AdminDashboard() {
  const [signedIn, setSignedIn] = useState(null);
  const [view, setView] = useState({ id: "overview" }); // may carry a stage or query for Projects
  const [projects, setProjects] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [dialog, setDialog] = useState(null); // { type: "project" | "customer" | "delete", ... }
  const [toast, setToast] = useState(null);
  const [navOpen, setNavOpen] = useState(false); // phones and tablets: sidebar menu open
  const [collapsed, setCollapsed] = useState(false); // desktop: icon-only sidebar

  useEffect(() => {
    if (!navOpen) return;
    const close = (event) => { if (event.key === "Escape") setNavOpen(false); };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [navOpen]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  const notify = (text) => setToast({ text });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const closeDialog = () => { setError(""); setDialog(null); };

  function applyData(data) {
    setProjects(data.projects);
    setCustomers(data.customers);
    setSignedIn(true);
  }

  useEffect(() => {
    let active = true;
    api.listProjects().then(data => {
      if (active) applyData(data);
    }).catch(err => {
      if (!active) return;
      setSignedIn(false);
      if (err.status !== 401) setError(err.message);
    });
    return () => { active = false; };
  }, []);

  async function run(action) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (err) {
      if (err.status === 401) {
        setSignedIn(false);
        setDialog(null);
      }
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function commit(action, message) {
    run(async () => {
      await action();
      closeDialog();
      notify(message);
      applyData(await api.listProjects());
    });
  }
  const customerName = (id) => customers.find((customer) => customer.id === id)?.name || "No customer";
  const editProject = (project, notice) => setDialog({ type: "project", item: project, notice });
  const editCustomer = (customer) => setDialog({ type: "customer", item: customer });

  function saveProject(values) {
    const { id } = dialog.item;
    commit(async () => {
      if (values.image instanceof File) {
        values.image = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = () => reject(new Error("Could not read the selected image."));
          reader.readAsDataURL(values.image);
        });
      }
      return id ? api.updateProject(id, values) : api.createProject(values);
    },
      values.title + (values.status === "active" ? " published" : " saved as draft"));
  }

  function saveCustomer(values) {
    commit(() => api.saveCustomer(dialog.item.id, values), values.name + " saved");
  }

  function changeStage(project, stage) {
    commit(() => api.updateProject(project.id, { ...project, stage }),
      project.title + " moved to " + STAGES.find(item => item.id === stage).label);
  }

  function togglePublished(project) {
    const status = project.status === "active" ? "draft" : "active";
    if (status === "active" && NEEDED_TO_PUBLISH.some(field => !project[field])) {
      return editProject({ ...project, status }, "Fill in the subtitle, description and image to publish this project.");
    }
    commit(() => api.updateProject(project.id, { ...project, status }),
      project.title + (status === "active" ? " published" : " removed from the website"));
  }

  function confirmDelete() {
    const { kind, item } = dialog;
    commit(() => kind === "project" ? api.deleteProject(item.id) : api.deleteCustomer(item.id),
      (item.title || item.name) + " deleted");
  }

  if (signedIn === null) return <main className="main">Loading workspace...</main>;
  if (!signedIn) return <Login error={error} busy={busy} onSignIn={password => run(async () => {
    await api.login(password);
    applyData(await api.listProjects());
  })} />;

  // Phones and tablets: the sidebar slides in over the page. Desktop: it collapses to icons.
  function toggleNav() {
    if (window.matchMedia("(max-width: 1100px)").matches) setNavOpen((open) => !open);
    else setCollapsed((value) => !value);
  }
  function go(next) {
    setView(next);
    setNavOpen(false);
    window.scrollTo(0, 0);
  }
  const signOut = () => run(async () => {
    await api.logout();
    setSignedIn(false);
    setView({ id: "overview" });
  });
  const current = VIEWS.find(({ id }) => id === view.id);
  const appClass = ["app", collapsed && "app--collapsed", navOpen && "app--nav-open"].filter(Boolean).join(" ");

  return (
    <div className={appClass} aria-busy={busy}>
      <aside className="sidebar" id="sidebar">
        <div className="sidebar__brand">
          <Logo variant="light" />
          <span className="sidebar__mark" aria-hidden="true">H</span>
        </div>
        <div className="nav-label">Workspace</div>
        <nav aria-label="Main">
          {VIEWS.map(({ id, label }) => (
            <button key={id} type="button" title={label} aria-current={view.id === id ? "page" : undefined} onClick={() => go({ id })}>
              <Icon name={id} /><span>{label}</span>
              {id !== "overview" && <small>{id === "projects" ? projects.length : customers.length}</small>}
            </button>
          ))}
        </nav>
      </aside>
      <div className="scrim" aria-hidden="true" onClick={() => setNavOpen(false)} />

      <div className="shell">
        <header className="topbar">
          <button type="button" className="icon-button topbar__toggle" aria-label="Menu" aria-controls="sidebar"
            aria-expanded={navOpen} onClick={toggleNav}>
            <Icon name="menu" />
          </button>
          <form className="topbar__search" role="search" onSubmit={(event) => {
            event.preventDefault();
            go({ id: "projects", query: event.currentTarget.elements.q.value.trim() });
          }}>
            <Icon name="search" />
            <input name="q" type="search" placeholder="Search projects…" aria-label="Search projects" />
          </form>
          <div className="topbar__user">
            <span className="topbar__avatar" aria-hidden="true">A</span>
            <span className="topbar__name">Admin</span>
            <button type="button" className="icon-button" title="Sign out" aria-label="Sign out" onClick={signOut}>
              <Icon name="signout" />
            </button>
          </div>
        </header>

      <main className="main">
        <nav className="crumbs" aria-label="Breadcrumb">
          {view.id === "overview" ? <span>Home</span> : <button type="button" onClick={() => go({ id: "overview" })}>Home</button>}
          {view.id !== "overview" && <><span aria-hidden="true">/</span><span aria-current="page">{current.label}</span></>}
        </nav>
        {error && !dialog && <p role="alert" className="notice">{error}</p>}
        {view.id === "overview" && (
          <Overview
            projects={projects}
            customers={customers}
            customerName={customerName}
            onAdd={() => editProject({})}
            onAddCustomer={() => editCustomer({})}
            onEdit={editProject}
            onStage={changeStage}
            onShowStage={(stage) => go({ id: "projects", stage })}
            onShowCustomers={() => go({ id: "customers" })}
          />
        )}
        {view.id === "projects" && (
          <Projects
            key={`${view.stage || ""}|${view.query || ""}`}
            projects={projects}
            customerName={customerName}
            initialStage={view.stage || ""}
            initialQuery={view.query || ""}
            onAdd={() => editProject({})}
            onEdit={editProject}
            onPublish={togglePublished}
            onStage={changeStage}
            onDelete={(item) => setDialog({ type: "delete", kind: "project", item })}
          />
        )}
        {view.id === "customers" && (
          <Customers
            customers={customers}
            projects={projects}
            onAdd={() => editCustomer({})}
            onEdit={editCustomer}
            onDelete={(item) => setDialog({ type: "delete", kind: "customer", item })}
            onAddProject={(customer) => editProject({ customerId: customer.id })}
            onShowProjects={(customer) => go({ id: "projects", query: customer.name })}
          />
        )}
      </main>
      </div>

      {dialog?.type === "project" && (
        <ProjectEditor
          project={dialog.item}
          notice={error || dialog.notice}
          customers={customers}
          categories={[...new Set(projects.map((project) => project.category))]}
          onSave={saveProject}
          onClose={closeDialog}
        />
      )}

      {dialog?.type === "customer" && (
        <CustomerEditor
          error={error}
            customer={dialog.item}
          projects={projects.filter((project) => dialog.item.id && project.customerId === dialog.item.id)}
          onSave={saveCustomer}
          onClose={closeDialog}
        />
      )}

      {dialog?.type === "delete" && (
        <Modal className="confirm" labelledBy="delete-title" onClose={closeDialog}>
          <div className="confirm__body">
            {error && <p role="alert" className="notice">{error}</p>}
            <h2 id="delete-title">Delete {dialog.item.title || dialog.item.name}?</h2>
            <p>
              {dialog.kind === "project"
                ? "This removes the project and its click history. It can’t be undone."
                : "This removes the customer and their contact details. Their projects stay, without a customer. It can’t be undone."}
            </p>
            <div className="confirm__actions">
              <button type="button" className="button" autoFocus onClick={closeDialog}>Cancel</button>
              <button type="button" className="button button--danger" onClick={confirmDelete}>Delete {dialog.kind}</button>
            </div>
          </div>
        </Modal>
      )}

      <div className="toast-region" role="status">{toast && <p className="toast">{toast.text}</p>}</div>
    </div>
  );
}
