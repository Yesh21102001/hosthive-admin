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
import { Icon, Modal, SITE_URL } from "./ui";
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

  return (
    <div className="app" aria-busy={busy}>
      <aside className="sidebar">
        <div className="brand"><b aria-hidden="true">H</b>HostHive</div>
        <div className="nav-label">Workspace</div>
        <nav aria-label="Main">
          {VIEWS.map(({ id, label }) => (
            <button key={id} type="button" aria-current={view.id === id ? "page" : undefined} onClick={() => setView({ id })}>
              <Icon name={id} /><span>{label}</span>
              {id !== "overview" && <small>{id === "projects" ? projects.length : customers.length}</small>}
            </button>
          ))}
        </nav>
        <div className="sidebar__foot">
          <a href={SITE_URL} target="_blank" rel="noreferrer"><Icon name="external" /><span>View website</span></a>
          <button type="button" onClick={() => run(async () => { await api.logout(); setSignedIn(false); setView({ id: "overview" }); })}><Icon name="signout" /><span>Sign out</span></button>
        </div>
      </aside>

      <main className="main">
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
            onShowStage={(stage) => setView({ id: "projects", stage })}
          />
        )}
        {view.id === "projects" && (
          <Projects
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
            onShowProjects={(customer) => setView({ id: "projects", query: customer.name })}
          />
        )}
      </main>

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
