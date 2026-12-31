/** GitHub stars when the site was built. Without an answer the menu shows only the GitHub icon. */
export const stars: number | undefined = await fetch("https://api.github.com/repos/noodle-rest/noodle", { signal: AbortSignal.timeout(4000) })
  .then((response) => response.ok ? response.json() : undefined)
  .then((repository) => repository?.stargazers_count)
  .catch(() => undefined)
