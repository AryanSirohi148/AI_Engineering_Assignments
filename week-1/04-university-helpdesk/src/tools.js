import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { findUniversityPolicy, listTopics, universityInformation } from "./knowledgeBase.js";

export function buildUniversityInfoTool(records = universityInformation) {
  const topics = listTopics(records);

  return tool(
    async ({ topic }) => {
      console.log(`[Tool Call] get_university_information`, JSON.stringify({ topic }));
      const lookup = findUniversityPolicy(topic, records);
      console.log(
        `[Tool Output] get_university_information`,
        JSON.stringify({ found: lookup.found, topic: lookup.found ? lookup.topic : lookup.requestedTopic })
      );
      return JSON.stringify(lookup);
    },
    {
      name: "get_university_information",
      description: `Look up official university policy details for a given topic. Known topics: ${topics.join(", ")}.`,
      schema: z.object({
        topic: z
          .string()
          .trim()
          .min(1, "Topic cannot be empty.")
          .describe(`Policy topic name to look up (e.g. ${topics.join(", ")}).`)
      })
    }
  );
}
