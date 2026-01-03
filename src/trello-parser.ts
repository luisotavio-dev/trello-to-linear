import fs from 'fs-extra';
import { TrelloExport } from './types';

export async function parseTrelloExport(filePath: string): Promise<TrelloExport> {
  const data = await fs.readJson(filePath);
  return data as TrelloExport;
}
