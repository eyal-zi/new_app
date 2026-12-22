import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { AccordionDetails, AccordionSummary, Typography } from '@mui/material';
import type { ReactNode } from 'react';

import { AccordionRoot } from './result-accordion.styles';

type ResultAccordionProps = {
  title: string;
  /**
   * Makes the accordion controlled. Leave both out for an uncontrolled one that
   * starts closed.
   */
  expanded?: boolean;
  onToggle?: () => void;
  /** Unmounted while closed, so state that should survive closing belongs in the parent. */
  children: ReactNode;
};

/** One expandable item of a results page. Closed by default unless controlled. */
export const ResultAccordion = ({
  title,
  expanded,
  onToggle,
  children,
}: ResultAccordionProps) => (
  <AccordionRoot
    disableGutters
    expanded={expanded}
    onChange={onToggle}
    slotProps={{ transition: { unmountOnExit: true } }}
  >
    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
      {/* A span, since the accordion already wraps its summary in a heading. */}
      <Typography variant="h6" component="span">
        {title}
      </Typography>
    </AccordionSummary>
    <AccordionDetails>{children}</AccordionDetails>
  </AccordionRoot>
);
