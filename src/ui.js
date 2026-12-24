"use client";

import { useEffect, useRef, useState } from "react";
import { STAGES } from "./stages";

// Image paths such as /images/… live on the public website, not in this app.
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

const PATHS = {
  overview: "M4 19V10M10 19V5M16 19v-7M21 19H3",
  projects: "M4 5h16v14H4zM4 10h16M9 10v9",
  customers: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c0-3.6 2.9-6 6.500-6s6.500 2.400 6.500 6M16 4.500a3.500 3.500 0 0 1 0 6.300M18 14.500c2.100.8 3.500 2.800 3.500 5.500",
  board: "M4 4h4v16H4zM10 4h4v10h-4zM16 4h4v13h-4z",
  table: "M4 6h16M4 12h16M4 18h16",
  external: "M14 4h6v6M20 4l-9 9M18 14v6H4V6h6",
  signout: "M10 4H4v16h6M15 8l4 4-4 4M19 12H9",
  plus: "M12 5v14M5 12h14",
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l4 4",
  edit: "M4 20h4L19 9l-4-4L4 16zM13 7l4 4",
  trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5",
  close: "M6 6l12 12M18 6L6 18",
  menu: "M4 7h16M4 12h16M4 17h16",
};

export function Icon({ name }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}

// The HostHive wordmark with the honeycomb (900×505). "light" has white text for dark backgrounds.
export function Logo({ variant = "dark" }) {
  return (
    <img className="logo" src={variant === "light" ? "/logo-light.png" : "/logo.png"}
      alt="HostHive – Websites that work" width={900} height={505} />
  );
}

export function PageHead({ title, subtitle, children }) {
  return (
    <header className="page-head">
      <div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      <div className="page-head__actions">{children}</div>
    </header>
  );
}

export function StageSelect({ project, onChange }) {
  return (
    <select
      className={`stage stage--${project.stage}`}
      aria-label={`Progress of ${project.title}`}
      value={project.stage}
      onChange={(event) => onChange(project, event.target.value)}
    >
      {STAGES.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
    </select>
  );
}

export function Avatar({ name }) {
  const initials = name.trim().split(/\s+/).slice(0, 2).map((word) => word.charAt(0).toUpperCase()).join("");
  return <span className="avatar" aria-hidden="true">{initials || "?"}</span>;
}

export function ProjectImage({ src, title }) {
  const ref = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    // Catches images that failed before React attached onError.
    const image = ref.current;
    setFailed(Boolean(image?.complete && image.naturalWidth === 0));
  }, [src]);

  return (
    <span className="thumb">
      {src && (
        <img
          ref={ref}
          src={src.startsWith("/") && !src.startsWith("/api/project-images/") ? SITE_URL + src : src}
          alt=""
          hidden={failed}
          onLoad={() => setFailed(false)}
          onError={() => setFailed(true)}
        />
      )}
      {(!src || failed) && <span className="thumb__fallback">{title.trim().charAt(0).toUpperCase() || "?"}</span>}
    </span>
  );
}

// Native modal dialog: gives us the focus trap, Escape key and backdrop.
export function Modal({ className, labelledBy, onClose, children }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog.open) dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className={className}
      aria-labelledby={labelledBy}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      onClose={() => {
        // The browser can force-close on a repeated Escape; keep React in step.
        if (ref.current && !ref.current.open) onClose();
      }}
    >
      {children}
    </dialog>
  );
}

// Side panel with a form. `changed` guards against losing unsaved edits.
export function Drawer({ title, submitLabel, changed, onSubmit, onClose, children }) {
  function close() {
    if (!changed || window.confirm("Discard your unsaved changes?")) onClose();
  }

  return (
    <Modal className="drawer" labelledBy="drawer-title" onClose={close}>
      <form
        className="drawer__form"
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
        }}
      >
        <header className="drawer__head">
          <h2 id="drawer-title">{title}</h2>
          <button type="button" className="icon-button" aria-label="Close" onClick={close}><Icon name="close" /></button>
        </header>
        <div className="drawer__body">{children}</div>
        <footer className="drawer__foot">
          <button type="button" className="button" onClick={close}>Cancel</button>
          <button type="submit" className="button button--primary">{submitLabel}</button>
        </footer>
      </form>
    </Modal>
  );
}
