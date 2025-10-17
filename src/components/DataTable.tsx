'use client';

import React, { useEffect, useState } from 'react';
import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TextField,
  InputAdornment,
  IconButton,
  Chip,
  Button,
  Tooltip,
  Typography,
  Stack,
} from '@mui/material';
import {
  Search as SearchIcon,
  ArrowUpward as ArrowUpwardIcon,
  ArrowDownward as ArrowDownwardIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  Add as AddIcon,
} from '@mui/icons-material';
import { useAppSelector, useAppDispatch } from '@/lib/hooks';
import {
  setSearchTerm,
  setSortField,
  setCurrentPage,
  setRowsPerPage,
  deleteRow,
  startEditing,
  updateEditingData,
  saveEditing,
  cancelEditing,
  saveAllEditing,
  cancelAllEditing,
  applyFilters,
} from '@/lib/slices/tableSlice';
import { Column } from '@/lib/slices/columnSlice';
import { TableRow as TableRowType } from '@/lib/slices/tableSlice';
import ColumnManagementModal from './ColumnManagementModal';
import ImportExportModal from './ImportExportModal';
import DeleteConfirmationDialog from './DeleteConfirmationDialog';

const DataTable: React.FC = () => {
  const dispatch = useAppDispatch();
  const {
    data,
    filteredData,
    searchTerm,
    sortField,
    sortDirection,
    currentPage,
    rowsPerPage,
    editingRows,
    editingData,
  } = useAppSelector((state) => state.table);
  
  const { columns } = useAppSelector((state) => state.columns);
  
  const [columnModalOpen, setColumnModalOpen] = useState(false);
  const [importExportModalOpen, setImportExportModalOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [rowToDelete, setRowToDelete] = useState<string | null>(null);

  const visibleColumns = columns.filter(col => col.visible).sort((a, b) => a.order - b.order);

  useEffect(() => {
    dispatch(applyFilters());
  }, [dispatch, data, searchTerm, sortField, sortDirection]);

  const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
    dispatch(setSearchTerm(event.target.value));
  };

  const handleSort = (field: string) => {
    dispatch(setSortField(field));
  };

  const handleChangePage = (event: unknown, newPage: number) => {
    dispatch(setCurrentPage(newPage));
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    dispatch(setRowsPerPage(parseInt(event.target.value, 10)));
  };

  const handleDeleteClick = (id: string) => {
    setRowToDelete(id);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (rowToDelete) {
      dispatch(deleteRow(rowToDelete));
    }
    setDeleteDialogOpen(false);
    setRowToDelete(null);
  };

  const handleEditClick = (id: string) => {
    dispatch(startEditing(id));
  };

  const handleEditChange = (id: string, field: string, value: any) => {
    dispatch(updateEditingData({ id, field, value }));
  };

  const handleSaveEdit = (id: string) => {
    dispatch(saveEditing(id));
  };

  const handleCancelEdit = (id: string) => {
    dispatch(cancelEditing(id));
  };

  const handleSaveAll = () => {
    dispatch(saveAllEditing());
  };

  const handleCancelAll = () => {
    dispatch(cancelAllEditing());
  };

  const getSortIcon = (field: string) => {
    if (sortField !== field) return null;
    return sortDirection === 'asc' ? <ArrowUpwardIcon /> : <ArrowDownwardIcon />;
  };

  const renderCellContent = (row: TableRowType, column: Column) => {
    const isEditing = editingRows.includes(row.id);
    const value = isEditing && editingData[row.id] 
      ? editingData[row.id][column.field] 
      : row[column.field];

    if (isEditing) {
      if (column.type === 'select' && column.options) {
        return (
          <select
            value={value || ''}
            onChange={(e) => handleEditChange(row.id, column.field, e.target.value)}
            style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }}
          >
            <option value="">Select {column.label}</option>
            {column.options.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        );
      }

      return (
        <input
          type={column.type === 'number' ? 'number' : column.type === 'email' ? 'email' : 'text'}
          value={value || ''}
          onChange={(e) => handleEditChange(row.id, column.field, e.target.value)}
          style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }}
        />
      );
    }

    if (column.type === 'select' && column.options) {
      return <Chip label={value || 'N/A'} size="small" />;
    }

    return value || 'N/A';
  };

  const paginatedData = filteredData.slice(
    currentPage * rowsPerPage,
    currentPage * rowsPerPage + rowsPerPage
  );

  const hasEditingRows = editingRows.length > 0;

  return (
    <Box sx={{ width: '100%', p: { xs: 1, sm: 2, md: 3 } }}>
      <Paper sx={{ width: '100%', mb: 2 }}>
        {/* Header */}
        <Box sx={{ p: { xs: 1, sm: 2 }, borderBottom: 1, borderColor: 'divider' }}>
          <Stack 
            direction={{ xs: 'column', sm: 'row' }} 
            justifyContent="space-between" 
            alignItems={{ xs: 'stretch', sm: 'center' }} 
            spacing={2}
          >
            <Typography variant="h5" component="h1" sx={{ textAlign: { xs: 'center', sm: 'left' } }}>
              Dynamic Data Table Manager
            </Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ width: { xs: '100%', sm: 'auto' } }}>
              <Button
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={() => setImportExportModalOpen(true)}
                fullWidth={{ xs: true, sm: false }}
              >
                Import/Export
              </Button>
              <Button
                variant="outlined"
                onClick={() => setColumnModalOpen(true)}
                fullWidth={{ xs: true, sm: false }}
              >
                Manage Columns
              </Button>
            </Stack>
          </Stack>
        </Box>

        {/* Search and Controls */}
        <Box sx={{ p: { xs: 1, sm: 2 }, borderBottom: 1, borderColor: 'divider' }}>
          <Stack 
            direction={{ xs: 'column', sm: 'row' }} 
            spacing={2} 
            alignItems={{ xs: 'stretch', sm: 'center' }}
          >
            <TextField
              placeholder="Search all fields..."
              value={searchTerm}
              onChange={handleSearch}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
              sx={{ 
                minWidth: { xs: '100%', sm: 300 },
                width: { xs: '100%', sm: 'auto' }
              }}
            />
            {hasEditingRows && (
              <Stack 
                direction={{ xs: 'column', sm: 'row' }} 
                spacing={1}
                sx={{ width: { xs: '100%', sm: 'auto' } }}
              >
                <Button
                  variant="contained"
                  color="primary"
                  startIcon={<SaveIcon />}
                  onClick={handleSaveAll}
                  size="small"
                  fullWidth={{ xs: true, sm: false }}
                >
                  Save All
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<CancelIcon />}
                  onClick={handleCancelAll}
                  size="small"
                  fullWidth={{ xs: true, sm: false }}
                >
                  Cancel All
                </Button>
              </Stack>
            )}
          </Stack>
        </Box>

        {/* Table */}
        <TableContainer sx={{ maxHeight: { xs: 400, sm: 600 }, overflowX: 'auto' }}>
          <Table stickyHeader sx={{ minWidth: 800 }}>
            <TableHead>
              <TableRow>
                {visibleColumns.map((column) => (
                  <TableCell
                    key={column.id}
                    onClick={() => handleSort(column.field)}
                    sx={{
                      cursor: 'pointer',
                      userSelect: 'none',
                      '&:hover': { backgroundColor: 'action.hover' },
                    }}
                  >
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <span>{column.label}</span>
                      {getSortIcon(column.field)}
                    </Stack>
                  </TableCell>
                ))}
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedData.map((row) => {
                const isEditing = editingRows.includes(row.id);
                return (
                  <TableRow key={row.id} hover>
                    {visibleColumns.map((column) => (
                      <TableCell key={column.id}>
                        {renderCellContent(row, column)}
                      </TableCell>
                    ))}
                    <TableCell>
                      <Stack direction="row" spacing={1}>
                        {isEditing ? (
                          <>
                            <Tooltip title="Save">
                              <IconButton
                                size="small"
                                onClick={() => handleSaveEdit(row.id)}
                                color="primary"
                              >
                                <SaveIcon />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Cancel">
                              <IconButton
                                size="small"
                                onClick={() => handleCancelEdit(row.id)}
                                color="secondary"
                              >
                                <CancelIcon />
                              </IconButton>
                            </Tooltip>
                          </>
                        ) : (
                          <>
                            <Tooltip title="Edit">
                              <IconButton
                                size="small"
                                onClick={() => handleEditClick(row.id)}
                                color="primary"
                              >
                                <EditIcon />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete">
                              <IconButton
                                size="small"
                                onClick={() => handleDeleteClick(row.id)}
                                color="error"
                              >
                                <DeleteIcon />
                              </IconButton>
                            </Tooltip>
                          </>
                        )}
                      </Stack>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Pagination */}
        <TablePagination
          rowsPerPageOptions={[5, 10, 25, 50]}
          component="div"
          count={filteredData.length}
          rowsPerPage={rowsPerPage}
          page={currentPage}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </Paper>

      {/* Modals */}
      <ColumnManagementModal
        open={columnModalOpen}
        onClose={() => setColumnModalOpen(false)}
      />
      
      <ImportExportModal
        open={importExportModalOpen}
        onClose={() => setImportExportModalOpen(false)}
      />

      <DeleteConfirmationDialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={handleDeleteConfirm}
        rowId={rowToDelete}
      />
    </Box>
  );
};

export default DataTable;
