async function requestJson(url, options) {
  const response = await fetch(url, {
    ...options,
    headers: { "Content-Type": "application/json", ...options?.headers },
  });
  const body = await response.json().catch(() => ({ error: "Cannot reach the backend. Check that the API is running." }));
  if (!response.ok) throw Object.assign(new Error(body.error || "The request could not be completed."), { status: response.status });
  return body;
}

const projectUrl = (id) => `/api/admin/projects/${encodeURIComponent(id)}`;

export const login = (password) =>
  requestJson("/api/admin/login", { method: "POST", body: JSON.stringify({ password }) });
export const logout = () => requestJson("/api/admin/logout", { method: "POST" });
export const listProjects = () => requestJson("/api/admin/projects");
export const createProject = (project) =>
  requestJson("/api/admin/projects", { method: "POST", body: JSON.stringify(project) });
export const updateProject = (id, project) =>
  requestJson(projectUrl(id), { method: "PATCH", body: JSON.stringify(project) });
export const deleteProject = (id) => requestJson(projectUrl(id), { method: "DELETE" });

export const saveCustomer = (id, values) =>
  requestJson("/api/admin/customers" + (id ? "/" + encodeURIComponent(id) : ""), {
    method: id ? "PATCH" : "POST", body: JSON.stringify(values),
  });
export const deleteCustomer = id => requestJson("/api/admin/customers/" + encodeURIComponent(id), { method: "DELETE" });
