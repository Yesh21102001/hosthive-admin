"use client";

import { useState } from "react";
import { STAGES } from "./stages";
import { Drawer } from "./ui";

const FIELDS = ["name", "contact", "phone", "email", "city", "notes"];

export default function CustomerEditor({ error, customer, projects, onSave, onClose }) {
  const [initial] = useState(() => Object.fromEntries(FIELDS.map((field) => [field, customer[field] || ""])));
  const [form, setForm] = useState(initial);
  const bind = (field) => ({
    value: form[field],
    maxLength: 2000,
    onChange: (event) => setForm({ ...form, [field]: event.target.value }),
  });

  return (
    <Drawer
      title={customer.id ? "Edit customer" : "Add customer"}
      submitLabel={customer.id ? "Save changes" : "Add customer"}
      changed={FIELDS.some((field) => form[field] !== initial[field])}
      onSubmit={() => onSave(Object.fromEntries(FIELDS.map((field) => [field, form[field].trim()])))}
      onClose={onClose}
    >
      {error && <p role="alert" className="notice">{error}</p>}
      <label className="field"><span>Business or customer name</span><input {...bind("name")} required autoFocus /></label>
      <label className="field"><span>Contact person <em>optional</em></span><input {...bind("contact")} /></label>
      <div className="field-row">
        <label className="field"><span>Phone <em>optional</em></span><input {...bind("phone")} type="tel" /></label>
        <label className="field"><span>City <em>optional</em></span><input {...bind("city")} /></label>
      </div>
      <label className="field"><span>Email <em>optional</em></span><input {...bind("email")} type="email" /></label>
      <label className="field"><span>Notes <em>optional</em></span><textarea {...bind("notes")} rows={4} /></label>

      {projects.length > 0 && (
        <section>
          <h3 className="drawer__section">Projects</h3>
          <ul className="linked">
            {projects.map((project) => (
              <li key={project.id}>
                <strong>{project.title}</strong>
                <span className={`stage stage--${project.stage}`}>{STAGES.find(({ id }) => id === project.stage).label}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </Drawer>
  );
}
