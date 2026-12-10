import { useNavigate } from '@tanstack/react-router';

import {
  getCreateTrainingSessionMutationKey,
  useCreateTrainingSession,
} from '@/api/generated/api';
import { SessionType } from '@/api/generated/model';
import { RESULTS_ROUTE_PATH } from '@/sessions/consts';
import { CompareSummaryStep } from '@/shared/components/compare-summary-step/compare-summary-step';
import { ImagePickersStep } from '@/shared/components/image-pickers-step/image-pickers-step';
import { OversizedImageDialog } from '@/shared/components/oversized-image-dialog/oversized-image-dialog';
import { PageLayout } from '@/shared/components/page-layout/page-layout';
import type { Selection } from '@/shared/components/selection-list/types';
import { Steps } from '@/shared/components/steps/steps';
import type { StepItem } from '@/shared/components/steps/types';
import { UPLOAD_REQUEST_TIMEOUT_MS } from '@/shared/constants';
import { useDraft } from '@/shared/hooks/use-draft';
import { useOversizedImageApproval } from '@/shared/hooks/use-oversized-image-approval';
import { useSessionOwner } from '@/shared/hooks/use-session-owner';
import { useSessionSubmission } from '@/shared/hooks/use-session-submission';
import { SESSION_TYPE_LABELS } from '@/shared/session-type-constants';

import { DEFAULT_TYPE_OPTION } from '../components/select-type-step/consts';
import { SelectTypeStep } from '../components/select-type-step/select-type-step';
import {
  EMPTY_TRAINING_DRAFT,
  TRAINING_STEPS,
  TRAINING_STEPS_LABELS,
  UPLOAD_SUBTITLE,
  UPLOAD_TITLE,
  VARIATIONA_FILE_PICKER,
  VARIATIONB_FILE_PICKER,
} from '../consts';

export const TrainingPage = () => {
  // Held in a draft, not in the step, so it survives moving between steps and pages.
  const {
    draft: { step, variationaFile, variationbFile, requiredType },
    updateDraft,
    resetDraft,
    deleteDraft,
  } = useDraft(SessionType.training, EMPTY_TRAINING_DRAFT);

  const { pendingImage, pickFile, approve, dismiss } =
    useOversizedImageApproval<'variationaFile' | 'variationbFile'>(
      (field, file) => updateDraft({ [field]: file }),
    );

  const owner = useSessionOwner();
  const navigate = useNavigate();
  const { mutateAsync } = useCreateTrainingSession({
    request: { timeout: UPLOAD_REQUEST_TIMEOUT_MS },
  });
  const { isSubmitting, isPageOpen } = useSessionSubmission(
    SessionType.training,
    getCreateTrainingSessionMutationKey(),
  );

  const selections: Selection[] = requiredType
    ? [
        {
          id: requiredType,
          label:
            requiredType === DEFAULT_TYPE_OPTION.value
              ? DEFAULT_TYPE_OPTION.label
              : requiredType,
        },
      ]
    : [];

  const finish = async () => {
    if (!owner || !variationaFile || !variationbFile || isSubmitting) {
      return;
    }

    try {
      const { session_id } = await mutateAsync({
        data: {
          session_owner: owner,
          // The default type is the API's fallback, so it's omitted entirely.
          training_type:
            requiredType === DEFAULT_TYPE_OPTION.value
              ? undefined
              : requiredType,
          variationa_file: variationaFile,
          variationb_file: variationbFile,
        },
      });

      // The upload can outlive the page; don't pull the user back if they're away.
      if (isPageOpen()) {
        await navigate({
          to: RESULTS_ROUTE_PATH,
          params: { type: SessionType.training, sessionId: session_id },
        });
      }

      // `navigate` is assumed to succeed.
      deleteDraft();
    } catch {
      // Already reported by the query client; stay here so the user can retry.
    }
  };

  const hasDraft =
    step > 0 || !!variationaFile || !!variationbFile || requiredType !== null;

  const steps: StepItem[] = [
    {
      ...TRAINING_STEPS.upload,
      content: (
        <ImagePickersStep
          title={UPLOAD_TITLE}
          subtitle={UPLOAD_SUBTITLE}
          pickers={[
            {
              ...VARIATIONA_FILE_PICKER,
              value: variationaFile,
              onChange: (file) => pickFile('variationaFile', file),
            },
            {
              ...VARIATIONB_FILE_PICKER,
              value: variationbFile,
              onChange: (file) => pickFile('variationbFile', file),
            },
          ]}
        />
      ),
      isComplete: !!variationaFile && !!variationbFile,
    },
    {
      ...TRAINING_STEPS.selectType,
      content: (
        <SelectTypeStep
          requiredType={requiredType}
          onRequiredTypeChange={(value) => updateDraft({ requiredType: value })}
        />
      ),
      isComplete: requiredType !== null,
    },
    {
      ...TRAINING_STEPS.summary,
      content: (
        <CompareSummaryStep
          firstTitle={VARIATIONA_FILE_PICKER.label}
          secondTitle={VARIATIONB_FILE_PICKER.label}
          firstImage={variationaFile}
          secondImage={variationbFile}
          selections={selections}
        />
      ),
      isComplete: !!owner,
    },
  ];

  return (
    <PageLayout title={SESSION_TYPE_LABELS.training}>
      <Steps
        steps={steps}
        activeStep={step}
        onStepChange={(value) => updateDraft({ step: value })}
        onFinish={finish}
        onCancel={resetDraft}
        canCancel={hasDraft}
        isFinishing={isSubmitting}
        labels={TRAINING_STEPS_LABELS}
      />
      <OversizedImageDialog
        image={pendingImage}
        onApprove={approve}
        onDismiss={dismiss}
      />
    </PageLayout>
  );
};
