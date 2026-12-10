export const learningAreas = [
  {
    id: "frontend",
    name: "Frontend",
    side: "right",
    symbol: "FE",
    description:
      "Lerne mit HTML, Webseiten klar zu strukturieren und verständliche Formulare zu erstellen.",
    topics: ["html", "css", "javascript", "react"],
  },
  {
    id: "backend",
    name: "Backend",
    side: "right",
    symbol: "BE",
    description:
      "PHP verarbeitet Anfragen auf dem Server. Lerne Eingaben, Antworten und sichere Datenbankabfragen kennen. Der PHP-Lernbereich verändert nicht das bestehende Python-Backend dieses Projekts.",
    topics: ["php"],
  },
  {
    id: "datenbanken",
    name: "Datenbanken",
    side: "right",
    symbol: "DB",
    description: "Dieser Lernbereich wird noch ergänzt.",
    topics: ["sql", "postgresql", "sqlite"],
  },
  {
    id: "ui-ux",
    name: "UI/UX",
    side: "left",
    symbol: "UX",
    description: "Dieser Lernbereich wird noch ergänzt.",
    topics: ["figma", "ux"],
  },
  {
    id: "ki",
    name: "Künstliche Intelligenz",
    side: "left",
    symbol: "KI",
    description: "Dieser Lernbereich wird noch ergänzt.",
    topics: ["machine-learning", "deep-learning"],
  },
  {
    id: "data-science",
    name: "Data Science",
    side: "left",
    symbol: "DS",
    description: "Dieser Lernbereich wird noch ergänzt.",
    topics: ["python", "pandas"],
  },
];
export const areaForTopic = (id) => learningAreas.find((area) => area.topics.includes(id));
export function findTopics(courses, query) {
  const normalize = (value) =>
    value
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  const words = normalize(query).split(/\s+/).filter(Boolean);
  return courses.filter((course) => {
    const area = areaForTopic(course.id);
    const text = normalize(
      [
        course.name,
        course.id,
        course.tag,
        course.description,
        area?.name,
        area?.id,
        ...course.lessons.map((lesson) => lesson.title),
      ].join(" "),
    );
    return words.every((word) => text.includes(word));
  });
}

// Namen aller Unterthemen; nur HTML und PHP besitzen Lerninhalte.
export const dashboardTopics = [
  { id: "html", name: "HTML" },
  { id: "css", name: "CSS" },
  { id: "javascript", name: "JavaScript" },
  { id: "python", name: "Python" },
  { id: "sql", name: "MySQL" },
  { id: "react", name: "React" },
  { id: "php", name: "PHP" },
  { id: "figma", name: "Figma" },
  { id: "ux", name: "UX Research & Usability" },
  { id: "postgresql", name: "PostgreSQL" },
  { id: "sqlite", name: "SQLite" },
  { id: "machine-learning", name: "Machine Learning" },
  { id: "deep-learning", name: "Deep Learning" },
  { id: "pandas", name: "pandas" },
];
