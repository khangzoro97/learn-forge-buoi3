import React from 'react';
import ForgeReconciler, {
  DynamicTable,
  Spinner,
  useProductContext,
} from '@forge/react';

const formatValue = (value) => {
  if (value === undefined || value === null || value === '') {
    return '—';
  }

  return String(value);
};

const buildDebugRows = (context) => {
  const { accountId, cloudId, locale, timezone, extension } = context;
  const fields = [
    ['accountId', accountId],
    ['cloudId', cloudId],
    ['locale', locale],
    ['timezone', timezone],
    ['issue.key', extension?.issue?.key],
    ['project.key', extension?.project?.key],
  ];

  return fields.map(([field, value]) => ({
    key: field,
    cells: [
      {
        key: `${field}-name`,
        content: field,
      },
      {
        key: `${field}-value`,
        content: formatValue(value),
      },
    ],
  }));
};

const debugTableHead = {
  cells: [
    {
      key: 'field',
      content: 'Field',
      isSortable: false,
    },
    {
      key: 'value',
      content: 'Value',
      isSortable: false,
    },
  ],
};

const App = () => {
  const context = useProductContext();

  if (!context) {
    return <Spinner label="Loading context" />;
  }

  return (
    <DynamicTable
      head={debugTableHead}
      rows={buildDebugRows(context)}
    />
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
