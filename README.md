# Trello to Linear Migrator

> [!WARNING]
> **Use at your own risk.** This script is provided as-is, and the authors are not responsible for any data loss or issues caused during the migration process. Always test with a small subset of data first.

This is a simple script to migrate Trello cards to Linear issues using the Linear API.

## Prerequisites

1. **Node.js** installed.
2. **Linear API Key**: You can generate one at [Linear Settings > API](https://linear.app/settings/api).
3. **Trello Export JSON**: Export your Trello board as JSON (Board > Show Menu > More > Print and Export > Export as JSON).

## Setup

1. Clone this repository or download the files.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file based on `.env.example`:
   ```bash
   cp .env.example .env
   ```
4. Fill in the variables in `.env`:
   - `LINEAR_API_KEY`: Your Linear API key.
   - `LINEAR_TEAM_KEY`: Your team's key in Linear (e.g., ABC).
   - `TRELLO_JSON_PATH`: The path to the exported Trello JSON file (default: `json-to-import.json` (project root)).

## How to use

Run the migration script:
```bash
npm start
```

## What is migrated?

- **Title**: Card name.
- **Description**: Card description + Attachments + Checklists.
- **Status**: Mapped based on the Trello list name.
- **Labels**: Mapped if the label name exists in Linear.

## Notes

- The script ignores archived cards.
- Attachments and Checklists are added to the end of the issue description in Linear.
