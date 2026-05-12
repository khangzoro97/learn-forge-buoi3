import api, { route } from '@forge/api';
import { kvs } from '@forge/kvs';
import Resolver from '@forge/resolver';

const resolver = new Resolver();
const NOTE_MAX_LENGTH = 500;

const buildNoteKey = (accountId, issueKey) => `note:${accountId}:${issueKey}`;

const mapIssueFields = (fields) => ({
  summary: fields.summary,
  status: {
    name: fields.status?.name,
    categoryKey: fields.status?.statusCategory?.key,
  },
  priority: fields.priority?.name,
  assignee: fields.assignee?.displayName,
  commentCount: fields.comment?.total ?? fields.comment?.comments?.length ?? 0,
  created: fields.created,
});

resolver.define('getIssueDetails', async ({ payload }) => {
  const issueKey = payload?.issueKey;

  if (!issueKey) {
    return null;
  }

  const response = await api.asUser().requestJira(
    route`/rest/api/3/issue/${issueKey}?fields=summary,status,priority,assignee,comment,created`
  );

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Jira API error (${response.status}): ${errorBody}`);
  }

  const issue = await response.json();

  if (!issue?.fields) {
    return null;
  }

  return mapIssueFields(issue.fields);
});

resolver.define('saveQuickNote', async ({ payload, context }) => {
  const accountId = context?.accountId;
  const issueKey = payload?.issueKey;
  const note = payload?.note?.trim();
  const reminderDate = payload?.reminderDate || null;

  if (!accountId || !issueKey) {
    throw new Error('Missing account or issue context.');
  }

  if (!note) {
    throw new Error('Note is required.');
  }

  if (note.length > NOTE_MAX_LENGTH) {
    throw new Error(`Note must be at most ${NOTE_MAX_LENGTH} characters.`);
  }

  const storageKey = buildNoteKey(accountId, issueKey);

  await kvs.set(storageKey, {
    note,
    reminderDate,
    updatedAt: new Date().toISOString(),
  });

  return {
    key: storageKey,
  };
});

export const handler = resolver.getDefinitions();
