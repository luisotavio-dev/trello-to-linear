import { LinearClient } from '@linear/sdk';
import dotenv from 'dotenv';

dotenv.config();

export const linearClient = new LinearClient({
  apiKey: process.env.LINEAR_API_KEY,
});

export async function getTeam(teamKey: string) {
  const teams = await linearClient.teams();
  const team = teams.nodes.find(t => t.key === teamKey);
  if (!team) {
    throw new Error(`Team with key ${teamKey} not found`);
  }
  return team;
}

export async function getWorkflowStates(teamId: string) {
  const team = await linearClient.team(teamId);
  const states = await team.states();
  return states.nodes;
}

export async function getLabels(teamId: string) {
  const team = await linearClient.team(teamId);
  const labels = await team.labels();
  return labels.nodes;
}
