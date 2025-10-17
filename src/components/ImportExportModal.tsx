'use client';

import React, { useState, useRef } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  Tabs,
  Tab,
  Alert,
  Stack,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
} from '@mui/material';
import {
  Upload as UploadIcon,
  Download as DownloadIcon,
  FileUpload as FileUploadIcon,
} from '@mui/icons-material';
import Papa from 'papaparse';
import { saveAs } from 'file-saver';
import { useAppSelector, useAppDispatch } from '@/lib/hooks';
import { importData } from '@/lib/slices/tableSlice';
import { TableRow as TableRowType } from '@/lib/slices/tableSlice';

interface ImportExportModalProps {
  open: boolean;
  onClose: () => void;
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`import-export-tabpanel-${index}`}
      aria-labelledby={`import-export-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const ImportExportModal: React.FC<ImportExportModalProps> = ({
  open,
  onClose,
}) => {
  const dispatch = useAppDispatch();
  const { data, filteredData } = useAppSelector((state) => state.table);
  const { columns } = useAppSelector((state) => state.columns);
  
  const [tabValue, setTabValue] = useState(0);
  const [importError, setImportError] = useState('');
  const [importSuccess, setImportSuccess] = useState('');
  const [previewData, setPreviewData] = useState<TableRowType[]>([]);
  const [showPreview, setShowPreview] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
    setImportError('');
    setImportSuccess('');
    setShowPreview(false);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.type !== 'text/csv' && !file.name.endsWith('.csv')) {
      setImportError('Please select a valid CSV file');
      return;
    }

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (results.errors.length > 0) {
          setImportError(`CSV parsing error: ${results.errors[0].message}`);
          return;
        }

        const csvData = results.data as any[];
        if (csvData.length === 0) {
          setImportError('CSV file is empty');
          return;
        }

        // Validate required fields
        const requiredFields = ['name', 'email', 'age', 'role'];
        const missingFields = requiredFields.filter(field => 
          !csvData[0].hasOwnProperty(field)
        );

        if (missingFields.length > 0) {
          setImportError(`Missing required fields: ${missingFields.join(', ')}`);
          return;
        }

        // Transform data to match our table structure
        const transformedData: TableRowType[] = csvData.map((row, index) => ({
          id: `imported-${Date.now()}-${index}`,
          name: row.name || '',
          email: row.email || '',
          age: parseInt(row.age) || 0,
          role: row.role || '',
          department: row.department || '',
          location: row.location || '',
        }));

        setPreviewData(transformedData);
        setShowPreview(true);
        setImportError('');
      },
      error: (error) => {
        setImportError(`Error reading file: ${error.message}`);
      },
    });
  };

  const handleImportConfirm = () => {
    if (previewData.length > 0) {
      dispatch(importData(previewData));
      setImportSuccess(`Successfully imported ${previewData.length} rows`);
      setShowPreview(false);
      setPreviewData([]);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleExport = () => {
    const visibleColumns = columns.filter(col => col.visible).sort((a, b) => a.order - b.order);
    
    // Prepare data for export
    const exportData = filteredData.map(row => {
      const exportRow: any = {};
      visibleColumns.forEach(col => {
        exportRow[col.label] = row[col.field] || '';
      });
      return exportRow;
    });

    // Convert to CSV
    const csv = Papa.unparse(exportData);
    
    // Create and download file
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const fileName = `data-table-export-${new Date().toISOString().split('T')[0]}.csv`;
    saveAs(blob, fileName);
  };

  const visibleColumns = columns.filter(col => col.visible).sort((a, b) => a.order - b.order);

  return (
    <Dialog 
      open={open} 
      onClose={onClose} 
      maxWidth="lg" 
      fullWidth
      fullScreen={{ xs: true, sm: false }}
    >
      <DialogTitle>Import & Export Data</DialogTitle>
      
      <DialogContent>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={handleTabChange}>
            <Tab label="Import CSV" />
            <Tab label="Export CSV" />
          </Tabs>
        </Box>

        <TabPanel value={tabValue} index={0}>
          <Stack spacing={3}>
            <Typography variant="h6">Import Data from CSV</Typography>
            
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                onChange={handleFileUpload}
                style={{ display: 'none' }}
              />
              <Button
                variant="contained"
                startIcon={<FileUploadIcon />}
                onClick={() => fileInputRef.current?.click()}
                size="large"
              >
                Choose CSV File
              </Button>
              <Typography variant="body2" sx={{ mt: 1, color: 'text.secondary' }}>
                Select a CSV file to import data. Required fields: Name, Email, Age, Role
              </Typography>
            </Paper>

            {importError && (
              <Alert severity="error">{importError}</Alert>
            )}

            {importSuccess && (
              <Alert severity="success">{importSuccess}</Alert>
            )}

            {showPreview && previewData.length > 0 && (
              <Box>
                <Typography variant="h6" sx={{ mb: 2 }}>
                  Preview Data ({previewData.length} rows)
                </Typography>
                <TableContainer component={Paper} sx={{ maxHeight: 400 }}>
                  <Table stickyHeader size="small">
                    <TableHead>
                      <TableRow>
                        {visibleColumns.map((column) => (
                          <TableCell key={column.id}>{column.label}</TableCell>
                        ))}
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {previewData.slice(0, 10).map((row, index) => (
                        <TableRow key={index}>
                          {visibleColumns.map((column) => (
                            <TableCell key={column.id}>
                              {column.type === 'select' && column.options ? (
                                <Chip label={row[column.field] || 'N/A'} size="small" />
                              ) : (
                                row[column.field] || 'N/A'
                              )}
                            </TableCell>
                          ))}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
                {previewData.length > 10 && (
                  <Typography variant="body2" sx={{ mt: 1, color: 'text.secondary' }}>
                    Showing first 10 rows of {previewData.length} total rows
                  </Typography>
                )}
                
                <Stack direction="row" spacing={2} sx={{ mt: 2 }}>
                  <Button
                    variant="contained"
                    color="primary"
                    onClick={handleImportConfirm}
                  >
                    Import Data
                  </Button>
                  <Button
                    variant="outlined"
                    onClick={() => {
                      setShowPreview(false);
                      setPreviewData([]);
                      if (fileInputRef.current) {
                        fileInputRef.current.value = '';
                      }
                    }}
                  >
                    Cancel
                  </Button>
                </Stack>
              </Box>
            )}
          </Stack>
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          <Stack spacing={3}>
            <Typography variant="h6">Export Data to CSV</Typography>
            
            <Paper sx={{ p: 2 }}>
              <Stack spacing={2}>
                <Typography variant="body1">
                  Export current table view to CSV file. Only visible columns will be included.
                </Typography>
                
                <Box>
                  <Typography variant="subtitle2" sx={{ mb: 1 }}>
                    Export will include:
                  </Typography>
                  <Stack direction="row" spacing={1} flexWrap="wrap">
                    {visibleColumns.map((column) => (
                      <Chip key={column.id} label={column.label} size="small" />
                    ))}
                  </Stack>
                </Box>

                <Box>
                  <Typography variant="subtitle2" sx={{ mb: 1 }}>
                    Data Summary:
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    • Total rows: {data.length}
                    <br />
                    • Filtered rows: {filteredData.length}
                    <br />
                    • Visible columns: {visibleColumns.length}
                  </Typography>
                </Box>

                <Button
                  variant="contained"
                  startIcon={<DownloadIcon />}
                  onClick={handleExport}
                  disabled={filteredData.length === 0}
                  size="large"
                >
                  Export CSV ({filteredData.length} rows)
                </Button>
              </Stack>
            </Paper>
          </Stack>
        </TabPanel>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
};

export default ImportExportModal;
