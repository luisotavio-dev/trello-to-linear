import dotenv from 'dotenv';
import { parseTrelloExport } from './trello-parser';
import { linearClient, getTeam, getWorkflowStates, getLabels } from './linear-client';
import { TrelloCard, TrelloChecklist } from './types';

dotenv.config();

async function migrate() {
  const apiKey = process.env.LINEAR_API_KEY;
  const teamKey = process.env.LINEAR_TEAM_KEY;
  const trelloJsonPath = process.env.TRELLO_JSON_PATH || 'json-to-import.json';

  if (!apiKey || !teamKey) {
    console.error('Error: LINEAR_API_KEY and LINEAR_TEAM_KEY must be set in .env file');
    process.exit(1);
  }

  console.log('--- Starting Migration ---');
  
  try {
    const trelloData = await parseTrelloExport(trelloJsonPath);
    console.log(`Loaded ${trelloData.cards.length} cards from Trello export.`);

    const team = await getTeam(teamKey);
    console.log(`Found Linear team: ${team.name} (${team.id})`);

    const states = await getWorkflowStates(team.id);
    const labels = await getLabels(team.id);

    // Map Trello lists to Linear states
    // This is a simple mapping, can be improved
    const stateMapping: Record<string, string> = {};
    for (const list of trelloData.lists) {
      const listName = list.name.toLowerCase();
      let targetState = states.find(s => s.name.toLowerCase() === listName);
      
      if (!targetState) {
        // Fallback mappings
        if (listName.includes('concluído') || listName.includes('done')) {
          targetState = states.find(s => s.type === 'completed');
        } else if (listName.includes('andamento') || listName.includes('doing') || listName.includes('progress')) {
          targetState = states.find(s => s.type === 'started');
        } else if (listName.includes('backlog')) {
          targetState = states.find(s => s.type === 'backlog');
        } else {
          targetState = states.find(s => s.type === 'unstarted');
        }
      }
      
      if (targetState) {
        stateMapping[list.id] = targetState.id;
      }
    }

    console.log('Migrating cards...');

    for (const card of trelloData.cards) {
      if (card.closed) continue; // Skip archived cards

      const description = buildDescription(card, trelloData.checklists);
      const stateId = stateMapping[card.idList];
      
      // Map labels
      const cardLabelNames = card.labels.map(l => l.name);
      const labelIds = labels
        .filter(l => cardLabelNames.includes(l.name))
        .map(l => l.id);

      try {
        await linearClient.createIssue({
          teamId: team.id,
          title: card.name,
          description,
          stateId,
          labelIds,
        });
        console.log(`Created issue: ${card.name}`);
      } catch (error) {
        console.error(`Failed to create issue for card ${card.name}:`, error);
      }
    }

    console.log('--- Migration Completed ---');
  } catch (error) {
    console.error('Migration failed:', error);
  }
}

function buildDescription(card: TrelloCard, allChecklists: TrelloChecklist[]): string {
  let desc = card.desc || '';

  // Add attachments
  if (card.attachments && card.attachments.length > 0) {
    desc += '\n\n### Attachments\n';
    for (const attachment of card.attachments) {
      desc += `- [${attachment.name}](${attachment.url})\n`;
    }
  }

  // Add checklists
  const cardChecklists = allChecklists.filter(cl => card.idChecklists.includes(cl.id));
  if (cardChecklists.length > 0) {
    desc += '\n\n### Checklists\n';
    for (const checklist of cardChecklists) {
      desc += `\n#### ${checklist.name}\n`;
      for (const item of checklist.checkItems) {
        const status = item.state === 'complete' ? '[x]' : '[ ]';
        desc += `${status} ${item.name}\n`;
      }
    }
  }

  return desc;
}

migrate();
