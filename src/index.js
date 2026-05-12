import Resolver from '@forge/resolver';
import api, { route } from '@forge/api';

const resolver = new Resolver();

resolver.define('getProjectIssues', async ({ context }) => {
  const projectKey = context?.extension?.project?.key;

  if (!projectKey) {
    throw new Error('Project key is not available.');
  }

  const response = await api.asUser().requestJira(route`/rest/api/3/search/jql`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      jql: `project = "${projectKey}" ORDER BY key DESC`,
      maxResults: 100,
      fields: ['summary', 'status', 'priority', 'assignee', 'issuetype'],
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Failed to load issues: ${response.status} ${body}`);
  }

  const data = await response.json();

  return data.issues.map((issue) => ({
    id: issue.id,
    key: issue.key,
    summary: issue.fields.summary,
    status: issue.fields.status?.name ?? 'Unknown',
    statusCategoryKey: issue.fields.status?.statusCategory?.key ?? 'new',
    priority: issue.fields.priority?.name ?? 'None',
    assignee: issue.fields.assignee?.displayName ?? 'Unassigned',
    issueType: issue.fields.issuetype?.name ?? 'Unknown',
  }));
});

export const handler = resolver.getDefinitions();
