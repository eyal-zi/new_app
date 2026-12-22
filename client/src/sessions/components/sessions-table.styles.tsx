import { Paper, Table, TableRow } from '@mui/material';
import { styled } from '@mui/material/styles';

import { TABLE_CELL_PADDING_PX } from './sessions-table.consts';

export const TablePanel = styled(Paper)({ overflow: 'hidden' });

export const FitTable = styled(Table)(({ theme }) => ({
  width: '100%',
  '& th, & td': {
    paddingInline: TABLE_CELL_PADDING_PX,
    fontSize: theme.typography.body1.fontSize,
  },
}));

export const FilterRow = styled(TableRow)({
  '& th, & td': { verticalAlign: 'top' },
});
