import { useNavigate } from '@tanstack/react-router';

import {
  getCreateInferenceSessionMutationKey,
  useCreateInferenceSession,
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

import { SelectStatisticsStep } from '../components/select-statistics-step/select-statistics-step';
import {
  EMPTY_INFERENCE_DRAFT,
  INFERENCE_STEPS,
  INFERENCE_STEPS_LABELS,
  MIN_STATISTICS,
  UPLOAD_SUBTITLE,
  UPLOAD_TITLE,
  VARIATIONA_FILE_PICKER,
  VARIATIONB_FILE_PICKER,
} from '../consts';

export const InferencePage = () => {
  // Held in a draft, not in the step, so it survives moving between steps and pages.
  const {
    draft: { step, variationaFile, variationbFile, statistics },
    updateDraft,
    resetDraft,
    deleteDraft,
  } = useDraft(SessionType.inference, EMPTY_INFERENCE_DRAFT);

  const { pendingImage, pickFile, approve, dismiss } =
    useOversizedImageApproval<'variationaFile' | 'variationbFile'>(
      (field, file) => updateDraft({ [field]: file }),
    );

  const owner = useSessionOwner();
  const navigate = useNavigate();
  const { mutateAsync } = useCreateInferenceSession({
    request: { timeout: UPLOAD_REQUEST_TIMEOUT_MS },
  });
  const { isSubmitting, isPageOpen } = useSessionSubmission(
    SessionType.inference,
    getCreateInferenceSessionMutationKey(),
  );

  const selections: Selection[] = statistics.map((statistic) => ({
    id: statistic,
    label: statistic,
  }));

  const removeStatistic = (id: string) =>
    updateDraft({ statistics: statistics.filter((value) => value !== id) });

  const finish = async () => {
    if (!owner || !variationaFile || !variationbFile || isSubmitting) {
      return;
    }

    try {
      const { session_id } = await mutateAsync({
        data: {
          session_owner: owner,
          statistics,
          variationa_file: variationaFile,
          variationb_file: variationbFile,
        },
      });

      // The upload can outlive the page; don't pull the user back if they're away.
      if (isPageOpen()) {
        await navigate({
          to: RESULTS_ROUTE_PATH,
          params: { type: SessionType.inference, sessionId: session_id },
        });
      }

      // `navigate` is assumed to succeed.
      deleteDraft();
    } catch {
      // Already reported by the query client; stay here so the user can retry.
    }
  };

  const hasDraft =
    step > 0 || !!variationaFile || !!variationbFile || statistics.length > 0;

  const steps: StepItem[] = [
    {
      ...INFERENCE_STEPS.upload,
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
      ...INFERENCE_STEPS.selectStatistics,
      content: (
        <SelectStatisticsStep
          statistics={statistics}
          onStatisticsChange={(value) => updateDraft({ statistics: value })}
        />
      ),
      isComplete: statistics.length > 0,
    },
    {
      ...INFERENCE_STEPS.summary,
      content: (
        <CompareSummaryStep
          firstTitle={VARIATIONA_FILE_PICKER.label}
          secondTitle={VARIATIONB_FILE_PICKER.label}
          firstImage={variationaFile}
          secondImage={variationbFile}
          selections={selections}
          // Read-only while submitting: the draft can't be edited then.
          onRemoveSelection={
            !isSubmitting && statistics.length > MIN_STATISTICS
              ? removeStatistic
              : undefined
          }
        />
      ),
      isComplete: !!owner,
    },
  ];

  return (
    <PageLayout title={SESSION_TYPE_LABELS.inference}>
      <Steps
        steps={steps}
        activeStep={step}
        onStepChange={(value) => updateDraft({ step: value })}
        onFinish={finish}
        onCancel={resetDraft}
        canCancel={hasDraft}
        isFinishing={isSubmitting}
        labels={INFERENCE_STEPS_LABELS}
      />
      <OversizedImageDialog
        image={pendingImage}
        onApprove={approve}
        onDismiss={dismiss}
      />
    </PageLayout>
  );
};
