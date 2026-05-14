import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { invoke } from '@forge/bridge';
import ForgeReconciler, {
  Badge,
  BarChart,
  Box,
  Button,
  DonutChart,
  DynamicTable,
  EmptyState,
  Heading,
  Inline,
  Lozenge,
  SectionMessage,
  Spinner,
  Stack,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  Text,
  useProductContext,
  xcss,
} from '@forge/react';

const VIEW = {
  LOADING: 'loading',
  ERROR: 'error',
  EMPTY: 'empty',
  SUCCESS: 'success',
};

const statCardStyles = xcss({
  padding: 'space.200',
  backgroundColor: 'elevation.surface.raised',
  borderRadius: 'border.radius.200',
  borderWidth: 'border.width',
  borderColor: 'color.border',
  borderStyle: 'solid',
  minWidth: 'size.1000',
});

const staleEmptyWrapStyles = xcss({
  padding: 'space.200',
  backgroundColor: 'color.background.success.bold',
  borderRadius: 'border.radius.200',
});

const issuesTableHead = {
  cells: [
    {
      key: 'key',
      content: 'Key',
      isSortable: true,
      width: 14,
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
    {
      key: 'updated',
      content: 'Updated',
    },
  ],
};

const staleTableHead = {
  cells: [
    {
      key: 'key',
      content: 'Key',
      isSortable: true,
      width: 14,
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
      key: 'updated',
      content: 'Last updated',
    },
  ],
};

const getStatusAppearance = (statusCategoryKey) => {
  switch (statusCategoryKey) {
    case 'done':
      return 'success';
    case 'indeterminate':
      return 'inprogress';
    case 'new':
      return 'new';
    default:
      return 'default';
  }
};

const getPriorityAppearance = (priority) => {
  const normalized = String(priority).toLowerCase();

  if (normalized.includes('highest') || normalized.includes('blocker')) {
    return 'removed';
  }

  if (normalized.includes('high')) {
    return 'important';
  }

  if (normalized.includes('lowest') || normalized.includes('trivial')) {
    return 'success';
  }

  if (normalized.includes('low')) {
    return 'added';
  }

  return 'default';
};

const formatUpdated = (iso) => {
  if (!iso) {
    return '—';
  }

  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
};

const buildIssueRows = (issues) =>
  issues.map((issue) => ({
    key: issue.id,
    cells: [
      { key: `${issue.id}-key`, content: issue.key },
      { key: `${issue.id}-summary`, content: issue.summary },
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
          <Badge appearance={getPriorityAppearance(issue.priority)}>{issue.priority}</Badge>
        ),
      },
      { key: `${issue.id}-assignee`, content: issue.assignee },
      { key: `${issue.id}-updated`, content: formatUpdated(issue.updated) },
    ],
  }));

const buildStaleRows = (issues) =>
  issues.map((issue) => ({
    key: issue.id,
    cells: [
      { key: `${issue.id}-key`, content: issue.key },
      { key: `${issue.id}-summary`, content: issue.summary },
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
          <Badge appearance={getPriorityAppearance(issue.priority)}>{issue.priority}</Badge>
        ),
      },
      { key: `${issue.id}-updated`, content: formatUpdated(issue.updated) },
    ],
  }));

const StatCard = ({ label, value }) => (
  <Box xcss={statCardStyles}>
    <Stack space="space.050">
      <Text>{label}</Text>
      <Heading as="h3">{value}</Heading>
    </Stack>
  </Box>
);

const ProjectHealthDashboard = () => {
  const productContext = useProductContext();
  const [view, setView] = useState(VIEW.LOADING);
  const [errorMessage, setErrorMessage] = useState('');
  const [data, setData] = useState(null);
  const [refreshToken, setRefreshToken] = useState(0);

  const loadDashboard = useCallback(async () => {
    setView(VIEW.LOADING);
    setErrorMessage('');

    try {
      const result = await invoke('getProjectHealthDashboard');

      if (!result || (result.overview?.total ?? 0) === 0) {
        setData(result);
        setView(VIEW.EMPTY);
        return;
      }

      setData(result);
      setView(VIEW.SUCCESS);
    } catch (err) {
      setData(null);
      setErrorMessage(err?.message || 'Unable to load project health data.');
      setView(VIEW.ERROR);
    }
  }, []);

  useEffect(() => {
    if (!productContext) {
      return;
    }

    loadDashboard();
  }, [productContext, loadDashboard, refreshToken]);

  const handleRefresh = () => {
    setRefreshToken((n) => n + 1);
  };

  const donutData = useMemo(() => {
    const slices = data?.overview?.statusDonut ?? [];

    if (slices.length > 0) {
      return slices.map((s) => [s.type, s.label, s.value]);
    }

    return [['none', 'No status data', 1]];
  }, [data]);

  const barChartData = useMemo(() => {
    const b = data?.bugsByPriority ?? {};
    const order = ['Highest', 'High', 'Medium', 'Low'];

    return order.map((label) => [label, b[label] ?? 0, 'bugs']);
  }, [data]);

  const issueRows = useMemo(
    () => (data?.recentIssues ? buildIssueRows(data.recentIssues) : []),
    [data]
  );

  const staleRows = useMemo(
    () => (data?.staleIssues ? buildStaleRows(data.staleIssues) : []),
    [data]
  );

  if (!productContext) {
    return <Spinner label="Loading project context" />;
  }

  if (view === VIEW.LOADING) {
    return <Spinner label="Loading project health dashboard" />;
  }

  if (view === VIEW.ERROR) {
    return (
      <Stack space="space.200">
        <SectionMessage appearance="error" title="Could not load dashboard">
          <Text>{errorMessage}</Text>
        </SectionMessage>
        <Button onClick={handleRefresh}>Refresh</Button>
      </Stack>
    );
  }

  if (view === VIEW.EMPTY) {
    return (
      <Stack space="space.200">
        <EmptyState
          header="No issues in this project"
          description="Create issues in Jira to see health metrics, charts, and tables on this dashboard."
        />
        <Button onClick={handleRefresh}>Refresh</Button>
      </Stack>
    );
  }

  const { overview } = data;

  return (
    <Stack space="space.300">
      <Inline spread="space-between" alignBlock="center">
        <Button onClick={handleRefresh}>Refresh</Button>
      </Inline>

      <Tabs id="project-health-tabs" defaultSelected={0}>
        <TabList>
          <Tab>Overview</Tab>
          <Tab>Issues Table</Tab>
          <Tab>Stale Issues</Tab>
          <Tab>Bugs Chart</Tab>
        </TabList>

        <TabPanel>
          <Stack space="space.300">
            <Inline space="space.100" wrap="wrap">
              <StatCard label="Total issues" value={overview.total} />
              <StatCard label="In progress" value={overview.inProgress} />
              <StatCard label="Done" value={overview.done} />
              <StatCard label="Bugs" value={overview.bugs} />
            </Inline>

            <DonutChart
              title="Status distribution"
              subtitle="Issues by workflow status category"
              data={donutData}
              colorAccessor={0}
              labelAccessor={1}
              valueAccessor={2}
              height={320}
              showMarkLabels
            />
          </Stack>
        </TabPanel>

        <TabPanel>
          <DynamicTable
            caption="10 most recently updated issues"
            head={issuesTableHead}
            rows={issueRows}
            rowsPerPage={10}
            defaultSortKey="key"
            defaultSortOrder="DESC"
            emptyView="No issues returned for this project."
          />
        </TabPanel>

        <TabPanel>
          {staleRows.length === 0 ? (
            <Box xcss={staleEmptyWrapStyles}>
              <EmptyState
                header="No stale issues"
                description="Every issue in this project was updated within the last 7 days."
              />
            </Box>
          ) : (
            <DynamicTable
              caption="Issues with no update in 7+ days"
              head={staleTableHead}
              rows={staleRows}
              rowsPerPage={10}
              defaultSortKey="key"
              defaultSortOrder="ASC"
            />
          )}
        </TabPanel>

        <TabPanel>
          <BarChart
            title="Bugs by priority"
            subtitle="Open and closed bugs grouped by priority (Highest / High / Medium / Low)"
            data={barChartData}
            xAccessor={0}
            yAccessor={1}
            colorAccessor={2}
            height={360}
          />
        </TabPanel>
      </Tabs>
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <ProjectHealthDashboard />
  </React.StrictMode>
);
