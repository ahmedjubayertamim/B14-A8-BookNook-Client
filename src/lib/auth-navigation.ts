export function getLoginRedirectUrl(path: string) {
  return `/login?callbackURL=${encodeURIComponent(path)}`;
}

export function getPostLoginPath() {
  const requestedPath = new URLSearchParams(window.location.search).get(
    "callbackURL"
  );

  if (!requestedPath || !requestedPath.startsWith("/") || requestedPath.startsWith("//")) {
    return "/";
  }

  const candidate = new URL(requestedPath, window.location.origin);
  return candidate.origin === window.location.origin
    ? `${candidate.pathname}${candidate.search}${candidate.hash}`
    : "/";
}
