export interface TrelloLabel {
  id: string;
  name: string;
  color: string;
}

export interface TrelloList {
  id: string;
  name: string;
  closed: boolean;
}

export interface TrelloAttachment {
  id: string;
  name: string;
  url: string;
}

export interface TrelloCheckItem {
  id: string;
  name: string;
  state: 'complete' | 'incomplete';
}

export interface TrelloChecklist {
  id: string;
  name: string;
  checkItems: TrelloCheckItem[];
}

export interface TrelloCard {
  id: string;
  name: string;
  desc: string;
  closed: boolean;
  idList: string;
  idLabels: string[];
  labels: TrelloLabel[];
  attachments: TrelloAttachment[];
  idChecklists: string[];
  dateLastActivity: string;
}

export interface TrelloExport {
  cards: TrelloCard[];
  lists: TrelloList[];
  labels: TrelloLabel[];
  checklists: TrelloChecklist[];
}
