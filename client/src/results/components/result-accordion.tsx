import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { AccordionDetails, AccordionSummary, Typography } from '@mui/material';
import type { ReactNode } from 'react';

import { AccordionRoot } from './result-accordion.styles';

type ResultAccordionProps = {
  title: string;
  /** Unmounted while closed, so state that should survive closing belongs in the parent. */
  children: ReactNode;
};

/** One expandable item of a results page. Uncontrolled and closed by default. */
export const ResultAccordion = ({ title, children }: ResultAccordionProps) => (
  <AccordionRoot
    disableGutters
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
