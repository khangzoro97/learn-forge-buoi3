import React, { useState } from 'react';
import { invoke } from '@forge/bridge';
import ForgeReconciler, {
  Button,
  DatePicker,
  ErrorMessage,
  Form,
  FormFooter,
  Label,
  LoadingButton,
  SectionMessage,
  Spinner,
  Stack,
  Text,
  TextArea,
  useForm,
  useProductContext,
} from '@forge/react';

const NOTE_MAX_LENGTH = 500;

const getFieldValue = (event) => {
  if (typeof event === 'string') {
    return event;
  }

  return event?.target?.value ?? '';
};

const QuickNoteForm = ({ context, onSaved }) => {
  const [submitError, setSubmitError] = useState('');
  const [noteLength, setNoteLength] = useState(0);
  const {
    getFieldId,
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      note: '',
      reminderDate: '',
    },
  });
  const noteField = register('note', {
    required: 'Note is required.',
    maxLength: {
      value: NOTE_MAX_LENGTH,
      message: `Note must be at most ${NOTE_MAX_LENGTH} characters.`,
    },
    validate: (value) => value.trim().length > 0 || 'Note is required.',
  });
  const { onChange: noteOnChange, ...noteTextAreaProps } = noteField;

  const onSubmit = async (data) => {
    const issueKey = context?.extension?.issue?.key;

    if (!issueKey) {
      setSubmitError('Issue key is missing from the current context.');
      return;
    }

    setSubmitError('');

    try {
      await invoke('saveQuickNote', {
        issueKey,
        note: data.note,
        reminderDate: data.reminderDate || null,
      });
      onSaved();
    } catch (error) {
      setSubmitError(error?.message || 'Unable to save note.');
    }
  };

  return (
    <Form onSubmit={handleSubmit(onSubmit)}>
      <Stack space="space.200">
        <Stack space="space.050">
          <Label labelFor={getFieldId('note')}>Note</Label>
          <TextArea
            {...noteTextAreaProps}
            placeholder="Enter a quick note for this issue"
            onChange={(event) => {
              const nextValue = getFieldValue(event);
              noteOnChange(event);
              setNoteLength(nextValue.length);
            }}
          />
          <Text>{`${noteLength}/${NOTE_MAX_LENGTH}`}</Text>
          {errors.note ? <ErrorMessage>{errors.note.message}</ErrorMessage> : null}
        </Stack>

        <Stack space="space.050">
          <Label labelFor={getFieldId('reminderDate')}>Reminder date</Label>
          <DatePicker {...register('reminderDate')} />
        </Stack>

        {submitError ? (
          <SectionMessage appearance="error" title="Unable to save note">
            <Text>{submitError}</Text>
          </SectionMessage>
        ) : null}

        <FormFooter>
          <LoadingButton isLoading={isSubmitting} type="submit">
            Save note
          </LoadingButton>
        </FormFooter>
      </Stack>
    </Form>
  );
};

const QuickNoteActionApp = () => {
  const context = useProductContext();
  const [isSaved, setIsSaved] = useState(false);
  const [formKey, setFormKey] = useState(0);

  const handleAddAnother = () => {
    setIsSaved(false);
    setFormKey((current) => current + 1);
  };

  if (!context) {
    return <Spinner label="Loading context" />;
  }

  if (isSaved) {
    return (
      <Stack space="space.200">
        <SectionMessage appearance="success" title="Note saved">
          <Text>Your quick note was saved for this issue.</Text>
        </SectionMessage>
        <Button onClick={handleAddAnother}>Thêm note mới</Button>
      </Stack>
    );
  }

  return (
    <QuickNoteForm
      key={formKey}
      context={context}
      onSaved={() => setIsSaved(true)}
    />
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <QuickNoteActionApp />
  </React.StrictMode>
);
