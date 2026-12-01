import { ListItemIcon, ListItemText, type SvgIconProps } from '@mui/material';
import { type LinkProps, useMatchRoute } from '@tanstack/react-router';
import type { ComponentType } from 'react';

import { SidebarItemButton } from './sidebar-item.styles';

export interface SidebarItemProps {
  icon: ComponentType<SvgIconProps>;
  label: string;
  to: LinkProps['to'];
  onNavigate?: () => void;
}

export const SidebarItem = ({
  icon: Icon,
  label,
  to,
  onNavigate,
}: SidebarItemProps) => {
  const matchRoute = useMatchRoute();
  const selected = Boolean(matchRoute({ to, fuzzy: to !== '/' }));

  return (
    <SidebarItemButton to={to} selected={selected} onClick={onNavigate}>
      <ListItemIcon>
        <Icon />
      </ListItemIcon>
      <ListItemText primary={label} />
    </SidebarItemButton>
  );
};
