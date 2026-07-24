import { Document } from '../types';
import { handbookDocument } from './handbook';
import { itSecurityDocument } from './itSecurityPolicy';
import { travelDocument } from './travelPolicy';
import { remoteWorkDocument } from './remoteWorkPolicy';

export const documentsRegistry: Record<string, Document> = {
  'handbook': handbookDocument,
  'it-security': itSecurityDocument,
  'travel-expense': travelDocument,
  'remote-work': remoteWorkDocument
};

export const availableDocuments: Document[] = [
  handbookDocument,
  itSecurityDocument,
  travelDocument,
  remoteWorkDocument
];

