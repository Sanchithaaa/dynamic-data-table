'use client';

import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Checkbox,
  FormControlLabel,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Chip,
  Stack,
  Divider,
  Alert,
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  DragIndicator as DragIcon,
} from '@mui/icons-material';
import { useAppSelector, useAppDispatch } from '@/lib/hooks';
import {
  toggleColumnVisibility,
  addColumn,
  updateColumn,
  deleteColumn,
  resetColumns,
  setColumnVisibility,
} from '@/lib/slices/columnSlice';
import { Column } from '@/lib/slices/columnSlice';

interface ColumnManagementModalProps {
  open: boolean;
  onClose: () => void;
}

const ColumnManagementModal: React.FC<ColumnManagementModalProps> = ({
  open,
  onClose,
}) => {
  const dispatch = useAppDispatch();
  const { columns, defaultColumns } = useAppSelector((state) => state.columns);
  
  const [newColumn, setNewColumn] = useState({
    label: '',
    field: '',
    type: 'string' as 'string' | 'number' | 'email' | 'select',
    options: '',
    required: false,
  });
  const [showAddForm, setShowAddForm] = useState(false);
  const [error, setError] = useState('');

  const handleToggleVisibility = (columnId: string) => {
    dispatch(toggleColumnVisibility(columnId));
  };

  const handleAddColumn = () => {
    if (!newColumn.label || !newColumn.field) {
      setError('Label and Field are required');
      return;
    }

    if (columns.some(col => col.field === newColumn.field)) {
      setError('A column with this field name already exists');
      return;
    }

    const options = newColumn.type === 'select' && newColumn.options
      ? newColumn.options.split(',').map(opt => opt.trim()).filter(opt => opt)
      : undefined;

    dispatch(addColumn({
      label: newColumn.label,
      field: newColumn.field,
      type: newColumn.type,
      visible: true,
      options,
      required: newColumn.required,
    }));

    setNewColumn({
      label: '',
      field: '',
      type: 'string',
      options: '',
      required: false,
    });
    setShowAddForm(false);
    setError('');
  };

  const handleDeleteColumn = (columnId: string) => {
    dispatch(deleteColumn(columnId));
  };

  const handleResetColumns = () => {
    dispatch(resetColumns());
  };

  const isDefaultColumn = (columnId: string) => {
    return defaultColumns.some(col => col.id === columnId);
  };

  const visibleColumns = columns.filter(col => col.visible);
  const hiddenColumns = columns.filter(col => !col.visible);

  return (
    <Dialog 
      open={open} 
      onClose={onClose} 
      maxWidth="md" 
      fullWidth
      fullScreen={{ xs: true, sm: false }}
    >
      <DialogTitle>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography variant="h6">Manage Columns</Typography>
          <Button
            variant="outlined"
            color="secondary"
            onClick={handleResetColumns}
            size="small"
          >
            Reset to Default
          </Button>
        </Stack>
      </DialogTitle>
      
      <DialogContent>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        {/* Add New Column */}
        <Box sx={{ mb: 3 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
            <Typography variant="h6">Add New Column</Typography>
            <Button
              variant="outlined"
              startIcon={<AddIcon />}
              onClick={() => setShowAddForm(!showAddForm)}
            >
              {showAddForm ? 'Cancel' : 'Add Column'}
            </Button>
          </Stack>

          {showAddForm && (
            <Box sx={{ p: 2, border: 1, borderColor: 'divider', borderRadius: 1 }}>
              <Stack spacing={2}>
                <Stack direction="row" spacing={2}>
                  <TextField
                    label="Column Label"
                    value={newColumn.label}
                    onChange={(e) => setNewColumn({ ...newColumn, label: e.target.value })}
                    fullWidth
                    required
                  />
                  <TextField
                    label="Field Name"
                    value={newColumn.field}
                    onChange={(e) => setNewColumn({ ...newColumn, field: e.target.value })}
                    fullWidth
                    required
                    helperText="Used for data storage"
                  />
                </Stack>

                <Stack direction="row" spacing={2}>
                  <FormControl fullWidth>
                    <InputLabel>Column Type</InputLabel>
                    <Select
                      value={newColumn.type}
                      onChange={(e) => setNewColumn({ ...newColumn, type: e.target.value as any })}
                      label="Column Type"
                    >
                      <MenuItem value="string">Text</MenuItem>
                      <MenuItem value="number">Number</MenuItem>
                      <MenuItem value="email">Email</MenuItem>
                      <MenuItem value="select">Select</MenuItem>
                    </Select>
                  </FormControl>

                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={newColumn.required}
                        onChange={(e) => setNewColumn({ ...newColumn, required: e.target.checked })}
                      />
                    }
                    label="Required"
                  />
                </Stack>

                {newColumn.type === 'select' && (
                  <TextField
                    label="Options (comma-separated)"
                    value={newColumn.options}
                    onChange={(e) => setNewColumn({ ...newColumn, options: e.target.value })}
                    fullWidth
                    helperText="Enter options separated by commas"
                  />
                )}

                <Button
                  variant="contained"
                  onClick={handleAddColumn}
                  disabled={!newColumn.label || !newColumn.field}
                >
                  Add Column
                </Button>
              </Stack>
            </Box>
          )}
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* Visible Columns */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>
            Visible Columns ({visibleColumns.length})
          </Typography>
          <List>
            {visibleColumns.map((column) => (
              <ListItem key={column.id} divider>
                <DragIcon sx={{ mr: 1, color: 'text.secondary' }} />
                <ListItemText
                  primary={column.label}
                  secondary={
                    <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                      <Chip label={column.type} size="small" />
                      {column.required && <Chip label="Required" size="small" color="primary" />}
                      {column.options && (
                        <Chip 
                          label={`${column.options.length} options`} 
                          size="small" 
                          variant="outlined" 
                        />
                      )}
                    </Stack>
                  }
                />
                <ListItemSecondaryAction>
                  <Stack direction="row" spacing={1}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={column.visible}
                          onChange={() => handleToggleVisibility(column.id)}
                        />
                      }
                      label=""
                    />
                    {!isDefaultColumn(column.id) && (
                      <IconButton
                        edge="end"
                        onClick={() => handleDeleteColumn(column.id)}
                        color="error"
                        size="small"
                      >
                        <DeleteIcon />
                      </IconButton>
                    )}
                  </Stack>
                </ListItemSecondaryAction>
              </ListItem>
            ))}
          </List>
        </Box>

        {/* Hidden Columns */}
        {hiddenColumns.length > 0 && (
          <Box>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Hidden Columns ({hiddenColumns.length})
            </Typography>
            <List>
              {hiddenColumns.map((column) => (
                <ListItem key={column.id} divider>
                  <ListItemText
                    primary={column.label}
                    secondary={
                      <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                        <Chip label={column.type} size="small" />
                        {column.required && <Chip label="Required" size="small" color="primary" />}
                      </Stack>
                    }
                  />
                  <ListItemSecondaryAction>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={column.visible}
                          onChange={() => handleToggleVisibility(column.id)}
                        />
                      }
                      label=""
                    />
                  </ListItemSecondaryAction>
                </ListItem>
              ))}
            </List>
          </Box>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
};

export default ColumnManagementModal;
