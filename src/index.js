import api, { route } from '@forge/api';
import Resolver from '@forge/resolver';

const resolver = new Resolver();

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

export const handler = resolver.getDefinitions();
