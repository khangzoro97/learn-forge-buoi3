import React, { useCallback, useEffect, useState } from 'react';
import { invoke } from '@forge/bridge';
import ForgeReconciler, {
  Badge,
  Button,
  Heading,
  Inline,
  Lozenge,
  SectionMessage,
  Spinner,
  Stack,
  Text,
  useProductContext,
} from '@forge/react';

const VIEW_STATE = {
  LOADING: 'loading',
  ERROR: 'error',
  EMPTY: 'empty',
  SUCCESS: 'success',
};

const getStatusAppearance = (categoryKey) => {
  switch (categoryKey) {
    case 'new':
      return 'new';
    case 'done':
      return 'success';
    case 'indeterminate':
      return 'inprogress';
    default:
      return 'default';
  }
};

const formatCreatedDate = (created, locale, timezone) => {
  if (!created) {
    return '—';
  }

  return new Intl.DateTimeFormat(locale || undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: timezone || undefined,
  }).format(new Date(created));
};

const formatDisplayValue = (value) => {
  if (value === undefined || value === null || value === '') {
    return '—';
  }

  return String(value);
};

const App = () => {
  const context = useProductContext();
  const [viewState, setViewState] = useState(VIEW_STATE.LOADING);
  const [issueDetails, setIssueDetails] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [refreshToken, setRefreshToken] = useState(0);

  const loadIssueDetails = useCallback(async (issueKey) => {
    setViewState(VIEW_STATE.LOADING);
    setErrorMessage('');

    try {
      const data = await invoke('getIssueDetails', { issueKey });

      if (!data) {
        setIssueDetails(null);
        setViewState(VIEW_STATE.EMPTY);
        return;
      }

      setIssueDetails(data);
      setViewState(VIEW_STATE.SUCCESS);
    } catch (error) {
      setIssueDetails(null);
      setErrorMessage(error?.message || 'Unable to load issue details.');
      setViewState(VIEW_STATE.ERROR);
    }
  }, []);

  useEffect(() => {
    if (!context) {
      return;
    }

    const issueKey = context.extension?.issue?.key;

    if (!issueKey) {
      setIssueDetails(null);
      setViewState(VIEW_STATE.EMPTY);
      return;
    }

    loadIssueDetails(issueKey);
  }, [context, loadIssueDetails, refreshToken]);

  const handleRefresh = () => {
    setRefreshToken((current) => current + 1);
  };

  if (!context) {
    return <Spinner label="Loading context" />;
  }

  if (viewState === VIEW_STATE.LOADING) {
    return <Spinner label="Loading issue details" />;
  }

  if (viewState === VIEW_STATE.ERROR) {
    return (
      <Stack space="space.200">
        <SectionMessage appearance="error" title="Unable to load issue details">
          <Text>{errorMessage}</Text>
        </SectionMessage>
        <Button onClick={handleRefresh}>Refresh</Button>
      </Stack>
    );
  }

  if (viewState === VIEW_STATE.EMPTY) {
    return (
      <Stack space="space.200">
        <SectionMessage appearance="warning" title="No issue data available">
          <Text>Issue details could not be found for the current context.</Text>
        </SectionMessage>
        <Button onClick={handleRefresh}>Refresh</Button>
      </Stack>
    );
  }

  return (
    <Stack space="space.200">
      <Heading as="h3">{formatDisplayValue(issueDetails.summary)}</Heading>

      <Inline space="space.100" alignBlock="center">
        <Text>Status:</Text>
        <Lozenge appearance={getStatusAppearance(issueDetails.status?.categoryKey)}>
          {formatDisplayValue(issueDetails.status?.name)}
        </Lozenge>
      </Inline>

      <Inline space="space.100" alignBlock="center">
        <Text>Priority:</Text>
        <Badge>{formatDisplayValue(issueDetails.priority)}</Badge>
      </Inline>

      <Text>Assignee: {formatDisplayValue(issueDetails.assignee)}</Text>
      <Text>Comments: {issueDetails.commentCount ?? 0}</Text>
      <Text>
        Created: {formatCreatedDate(issueDetails.created, context.locale, context.timezone)}
      </Text>

      <Button onClick={handleRefresh}>Refresh</Button>
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
