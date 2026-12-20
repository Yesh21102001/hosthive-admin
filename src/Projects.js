"use client";

import { useState } from "react";
import { STAGES } from "./stages";
import { Icon, PageHead, ProjectImage, StageSelect } from "./ui";

const SORTS = {
  newest: () => 0, // projects already arrive newest first
  clicks: (a, b) => b.clicks - a.clicks,
  name: (a, b) => a.title.localeCompare(b.title),
};

export default function Projects({
  projects, customerName, initialStage, initialQuery, onAdd, onEdit, onPublish, onStage, onDelete,
}) {
  const [layout, setLayout] = useState("table");
  const [stage, setStage] = useState(initialStage);
  const [website, setWebsite] = useState("");
  const [query, setQuery] = useState(initialQuery);
  const [sort, setSort] = useState("newest");

  const search = query.trim().toLowerCase();
  const visible = projects
    .filter((project) => layout === "board" || !stage || project.stage === stage)
    .filter((project) => !website || project.status === website)
    .filter((project) => `${project.title} ${project.category} ${customerName(project.customerId)}`.toLowerCase().includes(search))
    .sort(SORTS[sort]);

  function clearFilters() {
    setStage("");
    setWebsite("");
    setQuery("");
  }

  return (
    <>
      <PageHead title="Projects" subtitle="Track progress and choose what shows on the website.">
        <button type="button" className="button button--primary" onClick={onAdd}><Icon name="plus" />Add project</button>
      </PageHead>

      <div className="toolbar">
        <label className="search">
          <Icon name="search" />
          <input type="search" aria-label="Search projects" placeholder="Search project, category or customer" value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>
        {layout === "table" && (
          <select aria-label="Filter by progress" value={stage} onChange={(event) => setStage(event.target.value)}>
            <option value="">All progress</option>
            {STAGES.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
          </select>
        )}
        <select aria-label="Filter by website visibility" value={website} onChange={(event) => setWebsite(event.target.value)}>
          <option value="">Published and drafts</option>
          <option value="active">Published</option>
          <option value="draft">Drafts</option>
        </select>
        <select aria-label="Sort projects" value={sort} onChange={(event) => setSort(event.target.value)}>
          <option value="newest">Newest first</option>
          <option value="clicks">Most clicks</option>
          <option value="name">Name A–Z</option>
        </select>
        <div className="segmented" role="group" aria-label="Layout">
          {["table", "board"].map((option) => (
            <button key={option} type="button" aria-pressed={layout === option} onClick={() => setLayout(option)}>
              <Icon name={option} />{option === "table" ? "Table" : "Board"}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="panel no-results">
          <h2>{projects.length === 0 ? "No projects yet" : "No projects match"}</h2>
          <p>{projects.length === 0 ? "Add your first project to start tracking it." : "Try another search or filter."}</p>
          {projects.length > 0 && <button type="button" className="button" onClick={clearFilters}>Clear filters</button>}
        </div>
      ) : layout === "board" ? (
        <Board projects={visible} customerName={customerName} onEdit={onEdit} onStage={onStage} />
      ) : (
        <div className="panel panel--table">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Project</th>
                <th scope="col">Customer</th>
                <th scope="col">Progress</th>
                <th scope="col">On website</th>
                <th scope="col" className="num">Clicks</th>
                <th scope="col"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {visible.map((project) => (
                <tr key={project.id}>
                  <td>
                    <div className="project-name">
                      <ProjectImage src={project.image} title={project.title} />
                      <div>
                        <button type="button" className="title-button" onClick={() => onEdit(project)}>{project.title}</button>
                        <small>{project.category}</small>
                      </div>
                    </div>
                  </td>
                  <td className="cell-customer">{customerName(project.customerId)}</td>
                  <td><StageSelect project={project} onChange={onStage} /></td>
                  <td>
                    <button type="button" role="switch" className="switch" aria-checked={project.status === "active"} aria-label={`Show ${project.title} on the website`} onClick={() => onPublish(project)}>
                      <span className="switch__track" />{project.status === "active" ? "Published" : "Draft"}
                    </button>
                  </td>
                  <td className="cell-clicks num">{project.clicks.toLocaleString("en-IN")}<span className="unit"> clicks</span></td>
                  <td className="cell-actions">
                    <div className="row-actions">
                      <button type="button" className="icon-button" aria-label={`Edit ${project.title}`} title="Edit" onClick={() => onEdit(project)}><Icon name="edit" /></button>
                      <button type="button" className="icon-button icon-button--danger" aria-label={`Delete ${project.title}`} title="Delete" onClick={() => onDelete(project)}><Icon name="trash" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

// Cards can be dragged between columns; the select on each card does the same by keyboard or touch.
function Board({ projects, customerName, onEdit, onStage }) {
  const [draggedId, setDraggedId] = useState(null);
  const [target, setTarget] = useState(null);

  function drop(event, stage) {
    event.preventDefault();
    const project = projects.find(({ id }) => id === draggedId);
    if (project && project.stage !== stage) onStage(project, stage);
    setDraggedId(null);
    setTarget(null);
  }

  return (
    <div className="board">
      {STAGES.map(({ id, label }) => {
        const cards = projects.filter((project) => project.stage === id);
        return (
          <section
            key={id}
            className={target === id ? "column column--target" : "column"}
            aria-label={label}
            onDragOver={(event) => {
              if (!draggedId) return;
              event.preventDefault();
              setTarget(id);
            }}
            onDrop={(event) => drop(event, id)}
          >
            <h2><span className={`dot dot--${id}`} />{label}<span className="column__count">{cards.length}</span></h2>
            {cards.map((project) => (
              <article
                key={project.id}
                className={draggedId === project.id ? "card card--dragged" : "card"}
                draggable
                onDragStart={(event) => {
                  event.dataTransfer.setData("text/plain", project.title);
                  event.dataTransfer.effectAllowed = "move";
                  setDraggedId(project.id);
                }}
                onDragEnd={() => {
                  setDraggedId(null);
                  setTarget(null);
                }}
              >
                {project.image && <ProjectImage src={project.image} title={project.title} />}
                <button type="button" className="title-button" onClick={() => onEdit(project)}>{project.title}</button>
                <small>{customerName(project.customerId)}</small>
                <StageSelect project={project} onChange={onStage} />
              </article>
            ))}
            {cards.length === 0 && <p className="column__empty">No projects</p>}
          </section>
        );
      })}
    </div>
  );
}
