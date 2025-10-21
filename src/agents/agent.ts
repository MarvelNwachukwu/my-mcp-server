import { AgentBuilder } from "@iqai/adk";
import { env } from "../env.js";
import { getJokeAgent } from "./joke-agent/agent.js";

export const getRootAgent = () => {
  const jokeAgent = getJokeAgent();

  return AgentBuilder.create("root_agent")
    .withDescription(
      "Root agent for the MCP starter, it will delegate tasks to sub-agents based on the request."
    )
    .withInstruction(
      "You are a helpful assistant that can delegate tasks to sub-agents based on the request."
    )
    .withModel(env.LLM_MODEL)
    .withSubAgents([jokeAgent])
    .build();
};
