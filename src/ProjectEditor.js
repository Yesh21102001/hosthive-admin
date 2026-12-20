"use client";

import { useEffect, useState } from "react";
import { STAGES } from "./stages";
import { Drawer, ProjectImage } from "./ui";

const EMPTY = {
  title: "", customerId: "", stage: "planning", category: "", subtitle: "",
  description: "", image: "", link: "", status: "active",
};
const FIELDS = Object.keys(EMPTY);

// `project` may be partial: { customerId } when adding a project from a customer.
export default function ProjectEditor({ project, notice, customers, categories, onSave, onClose }) {
  const [initial] = useState(() => Object.fromEntries(FIELDS.map((field) => [field, project[field] || EMPTY[field]])));
  const [form, setForm] = useState(initial);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [imageError, setImageError] = useState("");
  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function selectImage(event) {
    const input = event.target;
    const selected = input.files[0];
    setImageError("");
    if (selected && (!["image/jpeg", "image/png", "image/webp"].includes(selected.type) || selected.size > 5 * 1024 * 1024)) {
      input.value = "";
      setImageError("Choose a JPG, PNG or WebP image up to 5 MB.");
    }
    setFile(input.files[0] || null);
  }

  const set = (field, value) => setForm({ ...form, [field]: value });
  const bind = (field) => ({ value: form[field], maxLength: 2000, onChange: (event) => set(field, event.target.value) });

  const published = form.status === "active";
  const optional = !published && <em>needed to publish</em>;

  return (
    <Drawer
      title={project.id ? "Edit project" : "Add project"}
      submitLabel={project.id ? "Save changes" : "Add project"}
      changed={Boolean(file) || FIELDS.some((field) => form[field] !== initial[field])}
      onSubmit={() => onSave({ ...Object.fromEntries(FIELDS.map(field => [field, form[field].trim()])), image: file || form.image })}
      onClose={onClose}
    >
      {notice && <p className="notice">{notice}</p>}

      <label className="field"><span>Project name</span><input {...bind("title")} required autoFocus /></label>
      <label className="field">
        <span>Customer</span>
        <select value={form.customerId} onChange={(event) => set("customerId", event.target.value)}>
          <option value="">No customer</option>
          {customers.map((customer) => <option key={customer.id} value={customer.id}>{customer.name}</option>)}
        </select>
      </label>
      <label className="field">
        <span>Category</span>
        <input {...bind("category")} required list="categories" />
        <datalist id="categories">{categories.map((category) => <option key={category} value={category} />)}</datalist>
      </label>
      <fieldset className="pick">
        <legend>Progress</legend>
        {STAGES.map(({ id, label }) => (
          <label key={id} className={`stage stage--${id}`}>
            <input type="radio" name="stage" checked={form.stage === id} onChange={() => set("stage", id)} />
            {label}
          </label>
        ))}
      </fieldset>

      <h3 className="drawer__section">On the website</h3>
      <div className="preview" role="group" aria-label="Card preview">
        <ProjectImage src={file ? preview : form.image} title={form.title} />
        <div>
          <strong>{form.title || "Project name"}</strong>
          <small>{form.subtitle || "Short subtitle"}</small>
        </div>
      </div>
      <fieldset className="choice">
        <legend>Visibility</legend>
        <label>
          <input type="radio" name="status" checked={!published} onChange={() => set("status", "draft")} />
          <span><strong>Draft</strong><small>Only visible here</small></span>
        </label>
        <label>
          <input type="radio" name="status" checked={published} onChange={() => set("status", "active")} />
          <span><strong>Published</strong><small>Visible to everyone</small></span>
        </label>
      </fieldset>
      <label className="field"><span>Short subtitle {optional}</span><input {...bind("subtitle")} required={published} /></label>
      <label className="field"><span>Description {optional}</span><textarea {...bind("description")} required={published} rows={4} /></label>
      <label className="field">
        <span>Image {optional}</span>
        <input className="image-picker" type="file" accept="image/png,image/jpeg,image/webp"
          required={published && !form.image} onChange={selectImage} aria-describedby="image-hint" />
        <small id="image-hint">{form.image && !file && "Keep the current image or choose a replacement. "}JPG, PNG or WebP up to 5 MB.</small>
      </label>
      {imageError && <p role="alert" className="notice">{imageError}</p>}
      {file && <img className="image-selection" src={preview || undefined} alt="Selected project preview" />}
      <label className="field">
        <span>Website link <em>optional</em></span>
        <input {...bind("link")} type="url" pattern="\s*https?:\/\/.+" title="Enter an http(s) URL" placeholder="https://" />
      </label>
    </Drawer>
  );
}
