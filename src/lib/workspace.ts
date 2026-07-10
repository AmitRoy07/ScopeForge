export function workspaceSlugFromEmail(email: string) {
  const [localPart] = email.split("@");
  const slugBase = localPart
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  return `${slugBase || "workspace"}-${crypto.randomUUID().slice(0, 8)}`;
}

export function workspaceNameFromUser(name: string) {
  return `${name.trim().split(/\s+/)[0]}'s Workspace`;
}
