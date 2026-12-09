export const universityInformation = Object.freeze([
  { topic: "attendance", information: "Students must maintain a minimum attendance of 75%." },
  { topic: "examination", information: "End-term examinations begin on December 15." },
  { topic: "fees", information: "The semester fee payment deadline is December 5." },
  { topic: "library", information: "The library is open from 8 AM to 10 PM." },
  { topic: "assignments", information: "Late submissions carry a penalty of 10% per day." },
  { topic: "scholarship", information: "Students with a CGPA above 9 are eligible to apply for a merit scholarship." }
]);

const TOPIC_SYNONYMS = new Map([
  ["exam", "examination"],
  ["exams", "examination"],
  ["examinations", "examination"],
  ["fee", "fees"],
  ["assignment", "assignments"],
  ["scholarships", "scholarship"]
]);

export function cleanTopic(rawTopic) {
  if (typeof rawTopic !== "string") {
    return "";
  }
  return rawTopic.trim().replace(/\s+/g, " ").toLowerCase();
}

export function listTopics(records = universityInformation) {
  return records.map((entry) => entry.topic);
}

export function findUniversityPolicy(topic, records = universityInformation) {
  const normalized = cleanTopic(topic);
  const availableTopics = listTopics(records);

  if (!normalized) {
    return {
      found: false,
      requestedTopic: "",
      availableTopics,
      message: "Topic must be a non-empty string."
    };
  }

  const canonical = TOPIC_SYNONYMS.get(normalized) ?? normalized;
  const entry = records.find((record) => cleanTopic(record.topic) === canonical);

  if (!entry) {
    return {
      found: false,
      requestedTopic: normalized,
      availableTopics,
      message: `No university policy record exists for topic "${normalized}".`
    };
  }

  return {
    found: true,
    topic: entry.topic,
    information: entry.information
  };
}
