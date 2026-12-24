import { getCollection } from "astro:content"

export const ARTICLES_PER_PAGE = 10

export async function getArticles(tag?: string) {
  const posts = (await getCollection("blog")).sort(
    (a, b) => b.data.date.valueOf() - a.data.date.valueOf()
  )

  return tag
    ? posts.filter((post) => post.data.tags.includes(tag))
    : posts.filter((post) => !post.data.tags.includes("release"))
}

// "Noodle 1.1.3: Settings Fixes" becomes 1.1.3 and "Settings Fixes". Other titles have no version.
export function splitTitle(title: string) {
  const [, version, name = title] = title.match(/^Noodle (\d+(?:\.\d+)+): (.+)$/) ?? []
  return { version, name }
}
