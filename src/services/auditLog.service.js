import { COLLECTIONS } from '../config/collections';
import { createDoc } from './firestore.service';

export const AUDIT_LOG_COLLECTION = COLLECTIONS.auditLog;

export async function logAuditEvent({
  entity,
  action,
  previousValue,
  newValue,
  user,
  userId,
  metadata = {},
}) {
  return createDoc(AUDIT_LOG_COLLECTION, {
    entity: entity || 'unknown',
    action: action || 'updated',
    previousValue: previousValue ?? null,
    newValue: newValue ?? null,
    user: user || 'system',
    userId: userId || null,
    metadata,
    createdAt: new Date().toISOString(),
  });
}

export default {
  logAuditEvent,
};
