import Resolver from '@forge/resolver';
import api, { route } from '@forge/api';

const resolver = new Resolver();

/**
 * Jira Cloud removed POST /rest/api/3/search (410). Use enhanced search + approximate count.
 * @see https://developer.atlassian.com/cloud/jira/platform/rest/v3/api-group-issue-search/
 */
const searchJql = async ({ jql, maxResults, fields }) => {
  const response = await api.asUser().requestJira(route`/rest/api/3/search/jql`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      jql,
      maxResults,
      fields: fields ?? ['summary', 'status', 'priority', 'assignee', 'updated'],
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Jira search/jql failed (${response.status}): ${text}`);
  }

  return response.json();
};

const approximateCount = async (jql) => {
  const response = await api.asUser().requestJira(route`/rest/api/3/search/approximate-count`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ jql }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Jira approximate count failed (${response.status}): ${text}`);
  }

  const data = await response.json();
  return data.count ?? 0;
};

const mapIssueRow = (issue) => ({
  id: issue.id,
  key: issue.key,
  summary: issue.fields.summary ?? '',
  status: issue.fields.status?.name ?? '—',
  statusCategoryKey: issue.fields.status?.statusCategory?.key ?? 'new',
  priority: issue.fields.priority?.name ?? 'None',
  assignee: issue.fields.assignee?.displayName ?? 'Unassigned',
  updated: issue.fields.updated ?? '',
});

resolver.define('getProjectHealthDashboard', async ({ context }) => {
  const projectKey = context?.extension?.project?.key;

  if (!projectKey) {
    throw new Error('Project key is not available in this context.');
  }

  const projectJql = `project = "${projectKey.replace(/"/g, '\\"')}"`;

  const [
    total,
    inProgress,
    done,
    bugs,
    todo,
    recentSearch,
    staleSearch,
    bugsSearch,
  ] = await Promise.all([
    approximateCount(projectJql),
    approximateCount(`${projectJql} AND statusCategory = "In Progress"`),
    approximateCount(`${projectJql} AND statusCategory = "Done"`),
    approximateCount(`${projectJql} AND issuetype = Bug`),
    approximateCount(`${projectJql} AND statusCategory = "To Do"`),
    searchJql({
      jql: `${projectJql} ORDER BY updated DESC`,
      maxResults: 10,
      fields: ['summary', 'status', 'priority', 'assignee', 'updated'],
    }),
    searchJql({
      jql: `${projectJql} AND updated < -7d ORDER BY updated ASC`,
      maxResults: 50,
      fields: ['summary', 'status', 'priority', 'assignee', 'updated'],
    }),
    searchJql({
      jql: `${projectJql} AND issuetype = Bug`,
      maxResults: 500,
      fields: ['priority'],
    }),
  ]);

  const bugsByPriority = { Highest: 0, High: 0, Medium: 0, Low: 0 };

  const bugIssues = bugsSearch.issues ?? bugsSearch.values ?? [];

  for (const issue of bugIssues) {
    const name = issue.fields?.priority?.name ?? 'Medium';

    if (name === 'Highest') {
      bugsByPriority.Highest += 1;
    } else if (name === 'High') {
      bugsByPriority.High += 1;
    } else if (name === 'Medium') {
      bugsByPriority.Medium += 1;
    } else if (name === 'Low' || name === 'Lowest') {
      bugsByPriority.Low += 1;
    } else {
      bugsByPriority.Medium += 1;
    }
  }

  const accounted = todo + inProgress + done;
  const other = Math.max(0, total - accounted);

  const statusDonut = [
    { type: 'todo', label: 'To Do', value: todo },
    { type: 'inprogress', label: 'In Progress', value: inProgress },
    { type: 'done', label: 'Done', value: done },
  ];

  if (other > 0) {
    statusDonut.push({ type: 'other', label: 'Other', value: other });
  }

  const statusDonutFiltered = statusDonut.filter((slice) => slice.value > 0);

  return {
    projectKey,
    overview: {
      total,
      inProgress,
      done,
      bugs,
      statusDonut: statusDonutFiltered,
    },
    recentIssues: (recentSearch.issues ?? recentSearch.values ?? []).map(mapIssueRow),
    staleIssues: (staleSearch.issues ?? staleSearch.values ?? []).map(mapIssueRow),
    bugsByPriority,
  };
});

export const handler = resolver.getDefinitions();
