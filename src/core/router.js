/* Hash-Router. Die App bleibt ohne Server lauffähig und ist direkt verlinkbar. */

export function parseHash(hash = window.location.hash) {
  const raw = String(hash || "").replace(/^#\/?/, "");
  const [pathPart, queryPart = ""] = raw.split("?");
  const segments = pathPart.split("/").filter(Boolean);
  const query = Object.fromEntries(new URLSearchParams(queryPart));
  return {
    segments,
    query,
    path: `#/${segments.join("/")}${queryPart ? `?${queryPart}` : ""}`,
  };
}

export function navigate(to, { replace = false } = {}) {
  const target = String(to || "").startsWith("#") ? String(to) : `#/${String(to || "").replace(/^\/+/, "")}`;
  if (window.location.hash === target) {
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    return;
  }
  if (replace) {
    window.history.replaceState(null, "", target);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  } else {
    window.location.hash = target;
  }
}

export function navigateWith(path, query = {}, { replace = false } = {}) {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") params.set(key, value);
  });
  const queryString = params.toString();
  navigate(`/${String(path).replace(/^\/+/, "")}${queryString ? `?${queryString}` : ""}`, { replace });
}

export function currentRoute() {
  return parseHash();
}
