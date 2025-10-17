import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface TableRow {
  id: string;
  name: string;
  email: string;
  age: number;
  role: string;
  department?: string;
  location?: string;
  [key: string]: any; // For dynamic columns
}

export interface TableState {
  data: TableRow[];
  filteredData: TableRow[];
  searchTerm: string;
  sortField: string;
  sortDirection: 'asc' | 'desc';
  currentPage: number;
  rowsPerPage: number;
  editingRows: string[];
  editingData: Record<string, Partial<TableRow>>;
}

const initialState: TableState = {
  data: [
    {
      id: '1',
      name: 'John Doe',
      email: 'john.doe@example.com',
      age: 28,
      role: 'Developer',
      department: 'Engineering',
      location: 'New York',
    },
    {
      id: '2',
      name: 'Jane Smith',
      email: 'jane.smith@example.com',
      age: 32,
      role: 'Designer',
      department: 'Design',
      location: 'San Francisco',
    },
    {
      id: '3',
      name: 'Mike Johnson',
      email: 'mike.johnson@example.com',
      age: 45,
      role: 'Manager',
      department: 'Engineering',
      location: 'Chicago',
    },
    {
      id: '4',
      name: 'Sarah Wilson',
      email: 'sarah.wilson@example.com',
      age: 29,
      role: 'Developer',
      department: 'Engineering',
      location: 'Seattle',
    },
    {
      id: '5',
      name: 'David Brown',
      email: 'david.brown@example.com',
      age: 35,
      role: 'Analyst',
      department: 'Data',
      location: 'Boston',
    },
  ],
  filteredData: [],
  searchTerm: '',
  sortField: '',
  sortDirection: 'asc',
  currentPage: 0,
  rowsPerPage: 10,
  editingRows: [],
  editingData: {},
};

const tableSlice = createSlice({
  name: 'table',
  initialState,
  reducers: {
    setSearchTerm: (state, action: PayloadAction<string>) => {
      state.searchTerm = action.payload;
      state.currentPage = 0; // Reset to first page when searching
    },
    setSortField: (state, action: PayloadAction<string>) => {
      if (state.sortField === action.payload) {
        state.sortDirection = state.sortDirection === 'asc' ? 'desc' : 'asc';
      } else {
        state.sortField = action.payload;
        state.sortDirection = 'asc';
      }
    },
    setCurrentPage: (state, action: PayloadAction<number>) => {
      state.currentPage = action.payload;
    },
    setRowsPerPage: (state, action: PayloadAction<number>) => {
      state.rowsPerPage = action.payload;
      state.currentPage = 0; // Reset to first page when changing rows per page
    },
    addRow: (state, action: PayloadAction<TableRow>) => {
      state.data.push(action.payload);
    },
    updateRow: (state, action: PayloadAction<{ id: string; data: Partial<TableRow> }>) => {
      const index = state.data.findIndex(row => row.id === action.payload.id);
      if (index !== -1) {
        state.data[index] = { ...state.data[index], ...action.payload.data };
      }
    },
    deleteRow: (state, action: PayloadAction<string>) => {
      state.data = state.data.filter(row => row.id !== action.payload);
    },
    importData: (state, action: PayloadAction<TableRow[]>) => {
      state.data = action.payload;
    },
    startEditing: (state, action: PayloadAction<string>) => {
      if (!state.editingRows.includes(action.payload)) {
        state.editingRows.push(action.payload);
      }
      const row = state.data.find(r => r.id === action.payload);
      if (row) {
        state.editingData[action.payload] = { ...row };
      }
    },
    updateEditingData: (state, action: PayloadAction<{ id: string; field: string; value: any }>) => {
      if (state.editingData[action.payload.id]) {
        state.editingData[action.payload.id][action.payload.field] = action.payload.value;
      }
    },
    saveEditing: (state, action: PayloadAction<string>) => {
      const editingData = state.editingData[action.payload];
      if (editingData) {
        const index = state.data.findIndex(row => row.id === action.payload);
        if (index !== -1) {
          state.data[index] = { ...state.data[index], ...editingData };
        }
        delete state.editingData[action.payload];
      }
      state.editingRows = state.editingRows.filter(id => id !== action.payload);
    },
    cancelEditing: (state, action: PayloadAction<string>) => {
      delete state.editingData[action.payload];
      state.editingRows = state.editingRows.filter(id => id !== action.payload);
    },
    saveAllEditing: (state) => {
      Object.keys(state.editingData).forEach(id => {
        const editingData = state.editingData[id];
        const index = state.data.findIndex(row => row.id === id);
        if (index !== -1) {
          state.data[index] = { ...state.data[index], ...editingData };
        }
      });
      state.editingData = {};
      state.editingRows = [];
    },
    cancelAllEditing: (state) => {
      state.editingData = {};
      state.editingRows = [];
    },
    applyFilters: (state) => {
      let filtered = [...state.data];
      
      // Apply search filter
      if (state.searchTerm) {
        const searchLower = state.searchTerm.toLowerCase();
        filtered = filtered.filter(row =>
          Object.values(row).some(value =>
            String(value).toLowerCase().includes(searchLower)
          )
        );
      }
      
      // Apply sorting
      if (state.sortField) {
        filtered.sort((a, b) => {
          const aValue = a[state.sortField];
          const bValue = b[state.sortField];
          
          if (typeof aValue === 'number' && typeof bValue === 'number') {
            return state.sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
          }
          
          const aStr = String(aValue).toLowerCase();
          const bStr = String(bValue).toLowerCase();
          
          if (state.sortDirection === 'asc') {
            return aStr.localeCompare(bStr);
          } else {
            return bStr.localeCompare(aStr);
          }
        });
      }
      
      state.filteredData = filtered;
    },
  },
});

export const {
  setSearchTerm,
  setSortField,
  setCurrentPage,
  setRowsPerPage,
  addRow,
  updateRow,
  deleteRow,
  importData,
  startEditing,
  updateEditingData,
  saveEditing,
  cancelEditing,
  saveAllEditing,
  cancelAllEditing,
  applyFilters,
} = tableSlice.actions;

export default tableSlice.reducer;
