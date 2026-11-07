/** Builds the standard per-page meta tags (title, description, Open Graph, Twitter). */
export function pageMeta(title: string, description: string, extra: { name?: string; property?: string; content: string }[] = []) {
  return [
    { title },
    { name: "description", content: description },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
    ...extra,
  ];
}
