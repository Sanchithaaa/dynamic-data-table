'use client';

import { AppBar, Toolbar, Typography, Box } from '@mui/material';
import DataTable from '@/components/DataTable';
import ThemeToggle from '@/components/ThemeToggle';

export default function Home() {
  return (
    <Box sx={{ flexGrow: 1 }}>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Dynamic Data Table Manager
          </Typography>
          <ThemeToggle />
        </Toolbar>
      </AppBar>
      <DataTable />
    </Box>
  );
}
