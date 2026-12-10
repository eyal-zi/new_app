import type { PendingImage } from '@/shared/hooks/use-oversized-image-approval';
import { ConfirmationDialog } from '@/shared/ui/confirmation-dialog';

import { CANCEL_LABEL, CONFIRM_LABEL, getDescription, TITLE } from './consts';

type OversizedImageDialogProps = {
  /** The image awaiting approval; nothing is shown without one. */
  image: PendingImage | null;
  onApprove: () => void;
  onDismiss: () => void;
};

export const OversizedImageDialog = ({
  image,
  onApprove,
  onDismiss,
}: OversizedImageDialogProps) =>
  image && (
    <ConfirmationDialog
      open
      title={TITLE}
      description={getDescription(image.file.name, image.width, image.height)}
      cancelLabel={CANCEL_LABEL}
      confirmLabel={CONFIRM_LABEL}
      onCancel={onDismiss}
      onConfirm={onApprove}
    />
  );
