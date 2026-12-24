"use client";

import { STAGES } from "./stages";
import { Icon, PageHead, ProjectImage, StageSelect } from "./ui";

export default function Overview({
  projects, customers, customerName, onAdd, onAddCustomer, onEdit, onStage, onShowStage, onShowCustomers,
}) {
  const open = projects.filter((project) => project.stage !== "completed");
  const ranked = projects.filter((project) => project.clicks > 0).sort((a, b) => b.clicks - a.clicks);
  const total = ranked.reduce((sum, project) => sum + project.clicks, 0);

  const stages = STAGES.map(stage => ({
    ...stage,
    count: projects.filter(project => project.stage === stage.id).length,
  }));

  // Each box links to the place that explains its number.
  const boxes = [
    { color: "blue", icon: "projects", label: "Total projects", value: projects.length, link: "View all projects", go: () => onShowStage("") },
    { color: "green", icon: "board", label: "Open projects", value: open.length, link: "View projects", go: () => onShowStage("") },
    { color: "honey", icon: "customers", label: "Customers", value: customers.length, link: "View customers", go: onShowCustomers },
    {
      color: "red", icon: "external", label: "Website clicks", value: total, link: "View clicks by project",
      go: () => document.getElementById("clicks-title")?.scrollIntoView({ behavior: "smooth", block: "start" }),
    },
  ];

  return (
    <>
      <PageHead title="Overview" subtitle="Project activity and website performance">
        <button type="button" className="button" onClick={onAddCustomer}><Icon name="plus" />Add customer</button>
        <button type="button" className="button button--primary" onClick={onAdd}><Icon name="plus" />Add project</button>
      </PageHead>

      <div className="small-boxes">
        {boxes.map(({ color, icon, label, value, link, go }) => (
          <section key={label} className={`small-box small-box--${color}`}>
            <div className="small-box__body">
              <p className="small-box__value">{value.toLocaleString("en-IN")}</p>
              <h2 className="small-box__label">{label}</h2>
            </div>
            <Icon name={icon} />
            <button type="button" className="small-box__more" aria-label={link} onClick={go}>
              More info <span aria-hidden="true">&rarr;</span>
            </button>
          </section>
        ))}
      </div>

      <section className="panel pipeline" aria-labelledby="pipeline-title">
        <div className="panel__head">
          <h2 id="pipeline-title">Project stages</h2>
          <button className="link-button" onClick={() => onShowStage("")}>View all projects &rarr;</button>
        </div>
        <div className="panel__body">
          <div className="distribution" aria-hidden="true">
            {stages.map(({ id, count }) => count > 0 && (
              <span key={id} className={"dot--" + id} style={{ flex: count }} />
            ))}
          </div>
          <div className="stage-links">
            {stages.map(({ id, label, count }) => (
              <button key={id} onClick={() => onShowStage(id)}>
                <span className={"dot dot--" + id} />{label} <strong>{count}</strong>
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="overview">
        <section className="panel" aria-labelledby="work-title">
          <div className="panel__head">
            <h2 id="work-title">Open projects</h2>
            <span className="panel__count">{open.length}</span>
          </div>
          <div className="panel__body">
            {open.length === 0 ? (
              <p className="empty">Nothing open. Every project is completed.</p>
            ) : (
              <ul className="work">
                {open.map((project) => (
                  <li key={project.id}>
                    <ProjectImage src={project.image} title={project.title} />
                    <div className="work__body">
                      <button type="button" className="title-button" onClick={() => onEdit(project)}>{project.title}</button>
                      <small>{customerName(project.customerId)}</small>
                    </div>
                    <StageSelect project={project} onChange={onStage} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <section className="panel" aria-labelledby="clicks-title">
          <div className="panel__head">
            <h2 id="clicks-title">Website clicks by project</h2>
            <span className="period">All time</span>
          </div>
          <div className="panel__body">
            {ranked.length === 0 ? (
              <p className="empty">No clicks yet. They are counted when a visitor opens a project’s website link.</p>
            ) : (
              <ol className="bars">
                {ranked.map((project) => (
                  <li key={project.id} tabIndex={0}>
                    <span className="bars__name">{project.title}</span>
                    <span className="bars__value">{project.clicks.toLocaleString("en-IN")}</span>
                    <span className="bars__track">
                      <span className="bars__fill" style={{ width: `${(project.clicks / ranked[0].clicks) * 100}%` }} />
                    </span>
                    <span className="bars__tip" role="tooltip">{Math.round((project.clicks / total) * 100)}% of all clicks</span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
