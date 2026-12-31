// Only reviewed Markdown filenames are eligible for the public collection.
export const releases = ["billing-day", "dart-switch-negation"];
export const articlePath = (id) => `/writing/${id}/`;
export const publicationDay = new Date().toISOString().slice(0, 10);
