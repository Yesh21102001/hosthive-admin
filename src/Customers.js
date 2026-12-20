"use client";

import { useState } from "react";
import { Avatar, Icon, PageHead } from "./ui";

export default function Customers({ customers, projects, onAdd, onEdit, onDelete, onAddProject, onShowProjects }) {
  const [query, setQuery] = useState("");
  const search = query.trim().toLowerCase();
  const visible = customers.filter((customer) =>
    [customer.name, customer.contact, customer.phone, customer.email, customer.city].join(" ").toLowerCase().includes(search)
  );

  return (
    <>
      <PageHead title="Customers" subtitle="The people and businesses you build for.">
        <button type="button" className="button button--primary" onClick={onAdd}><Icon name="plus" />Add customer</button>
      </PageHead>

      <div className="toolbar">
        <label className="search">
          <Icon name="search" />
          <input type="search" aria-label="Search customers" placeholder="Search name, phone, email or city" value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>
      </div>

      {visible.length === 0 ? (
        <div className="panel no-results">
          <h2>{customers.length === 0 ? "No customers yet" : "No customers match"}</h2>
          <p>{customers.length === 0 ? "Add a customer, then link their projects." : "Try another name, phone, email or city."}</p>
        </div>
      ) : (
        <ul className="customers">
          {visible.map((customer) => {
            const owned = projects.filter((project) => project.customerId === customer.id);
            const open = owned.filter((project) => project.stage !== "completed").length;
            return (
              <li key={customer.id} className="panel customer">
                <div className="customer__head">
                  <Avatar name={customer.name} />
                  <div>
                    <h2>{customer.name}</h2>
                    <small>{[customer.contact, customer.city].filter(Boolean).join(", ") || "No contact person yet"}</small>
                  </div>
                  <button type="button" className="icon-button" aria-label={`Edit ${customer.name}`} title="Edit" onClick={() => onEdit(customer)}><Icon name="edit" /></button>
                  <button type="button" className="icon-button icon-button--danger" aria-label={`Delete ${customer.name}`} title="Delete" onClick={() => onDelete(customer)}><Icon name="trash" /></button>
                </div>
                <div className="customer__contact">
                  {customer.phone && <a href={`tel:${customer.phone.replace(/\s/g, "")}`}>{customer.phone}</a>}
                  {customer.email && <a href={`mailto:${customer.email}`}>{customer.email}</a>}
                  {!customer.phone && !customer.email && (
                    <button type="button" className="link-button" onClick={() => onEdit(customer)}>Add phone or email</button>
                  )}
                </div>
                <div className="customer__foot">
                  {owned.length > 0 ? (
                    <button type="button" className="link-button" onClick={() => onShowProjects(customer)}>
                      {owned.length} {owned.length === 1 ? "project" : "projects"}{open > 0 && `, ${open} open`}
                    </button>
                  ) : <small>No projects</small>}
                  <button type="button" className="link-button" onClick={() => onAddProject(customer)}>Add project</button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
