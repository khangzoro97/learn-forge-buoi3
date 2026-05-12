import React, { useEffect, useMemo, useState } from 'react';
import ForgeReconciler, {
  Badge,
  Button,
  ButtonGroup,
  DynamicTable,
  Heading,
  Lozenge,
  Spinner,
  Stack,
  Text,
} from '@forge/react';
import { invoke } from '@forge/bridge';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'open', label: 'Open' },
  { id: 'bugs', label: 'Bugs' },
];

const tableHead = {
  cells: [
    {
      key: 'key',
      content: 'Key',
      isSortable: true,
      width: 12,
    },
    {
      key: 'summary',
      content: 'Summary',
      shouldTruncate: true,
    },
    {
      key: 'status',
      content: 'Status',
    },
    {
      key: 'priority',
      content: 'Priority',
    },
    {
      key: 'assignee',
      content: 'Assignee',
    },
  ],
};

const getStatusAppearance = (statusCategoryKey) => {
  switch (statusCategoryKey) {
    case 'done':
      return 'success';
    case 'indeterminate':
      return 'inprogress';
    default:
      return 'default';
  }
};

const getPriorityAppearance = (priority) => {
  const normalized = priority.toLowerCase();

  if (normalized.includes('highest') || normalized.includes('blocker')) {
    return 'important';
  }

  if (normalized.includes('high')) {
    return 'added';
  }

  if (normalized.includes('lowest') || normalized.includes('trivial')) {
    return 'removed';
  }

  if (normalized.includes('low')) {
    return 'success';
  }

  return 'default';
};

const matchesFilter = (issue, filter) => {
  if (filter === 'open') {
    return issue.statusCategoryKey !== 'done';
  }

  if (filter === 'bugs') {
    return issue.issueType.toLowerCase() === 'bug';
  }

  return true;
};

const ProjectIssuesPage = () => {
  const [issues, setIssues] = useState([]);
  const [activeFilter, setActiveFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    invoke('getProjectIssues')
      .then((data) => {
        setIssues(Array.isArray(data) ? data : []);
      })
      .catch((loadError) => {
        setError(loadError?.message || 'Unable to load project issues.');
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const filteredIssues = useMemo(
    () => issues.filter((issue) => matchesFilter(issue, activeFilter)),
    [issues, activeFilter]
  );

  const rows = useMemo(
    () =>
      filteredIssues.map((issue) => ({
        key: issue.id,
        cells: [
          {
            key: issue.key,
            content: issue.key,
          },
          {
            key: `${issue.id}-summary`,
            content: issue.summary,
          },
          {
            key: `${issue.id}-status`,
            content: (
              <Lozenge appearance={getStatusAppearance(issue.statusCategoryKey)}>
                {issue.status}
              </Lozenge>
            ),
          },
          {
            key: `${issue.id}-priority`,
            content: (
              <Badge appearance={getPriorityAppearance(issue.priority)} text={issue.priority} />
            ),
          },
          {
            key: `${issue.id}-assignee`,
            content: issue.assignee,
          },
        ],
      })),
    [filteredIssues]
  );

  if (loading) {
    return <Spinner label="Loading project issues" />;
  }

  if (error) {
    return <Text>{error}</Text>;
  }

  return (
    <Stack space="space.200">
      <ButtonGroup>
        {FILTERS.map((filter) => (
          <Button
            key={filter.id}
            appearance={activeFilter === filter.id ? 'primary' : 'subtle'}
            onClick={() => setActiveFilter(filter.id)}
          >
            <Text weight={activeFilter === filter.id ? 'bold' : 'regular'}>
              {filter.label}
            </Text>
          </Button>
        ))}
      </ButtonGroup>

      <DynamicTable
        head={tableHead}
        rows={rows}
        rowsPerPage={10}
        emptyView="No issues match the selected filter."
      />
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <ProjectIssuesPage />
  </React.StrictMode>
);
