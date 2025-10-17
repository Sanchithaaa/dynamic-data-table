import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface Column {
  id: string;
  label: string;
  field: string;
  type: 'string' | 'number' | 'email' | 'select';
  visible: boolean;
  order: number;
  options?: string[]; // For select type columns
  required?: boolean;
}

export interface ColumnState {
  columns: Column[];
  defaultColumns: Column[];
}

const defaultColumns: Column[] = [
  {
    id: 'name',
    label: 'Name',
    field: 'name',
    type: 'string',
    visible: true,
    order: 0,
    required: true,
  },
  {
    id: 'email',
    label: 'Email',
    field: 'email',
    type: 'email',
    visible: true,
    order: 1,
    required: true,
  },
  {
    id: 'age',
    label: 'Age',
    field: 'age',
    type: 'number',
    visible: true,
    order: 2,
    required: true,
  },
  {
    id: 'role',
    label: 'Role',
    field: 'role',
    type: 'select',
    visible: true,
    order: 3,
    options: ['Developer', 'Designer', 'Manager', 'Analyst', 'QA Engineer', 'DevOps'],
    required: true,
  },
  {
    id: 'department',
    label: 'Department',
    field: 'department',
    type: 'select',
    visible: true,
    order: 4,
    options: ['Engineering', 'Design', 'Data', 'Marketing', 'Sales', 'HR'],
  },
  {
    id: 'location',
    label: 'Location',
    field: 'location',
    type: 'string',
    visible: true,
    order: 5,
  },
];

const initialState: ColumnState = {
  columns: [...defaultColumns],
  defaultColumns: [...defaultColumns],
};

const columnSlice = createSlice({
  name: 'columns',
  initialState,
  reducers: {
    toggleColumnVisibility: (state, action: PayloadAction<string>) => {
      const column = state.columns.find(col => col.id === action.payload);
      if (column) {
        column.visible = !column.visible;
      }
    },
    addColumn: (state, action: PayloadAction<Omit<Column, 'id' | 'order'>>) => {
      const newColumn: Column = {
        ...action.payload,
        id: action.payload.field,
        order: state.columns.length,
      };
      state.columns.push(newColumn);
    },
    updateColumn: (state, action: PayloadAction<{ id: string; updates: Partial<Column> }>) => {
      const column = state.columns.find(col => col.id === action.payload.id);
      if (column) {
        Object.assign(column, action.payload.updates);
      }
    },
    deleteColumn: (state, action: PayloadAction<string>) => {
      // Don't allow deletion of default columns
      const isDefault = state.defaultColumns.some(col => col.id === action.payload);
      if (!isDefault) {
        state.columns = state.columns.filter(col => col.id !== action.payload);
        // Reorder remaining columns
        state.columns.forEach((col, index) => {
          col.order = index;
        });
      }
    },
    reorderColumns: (state, action: PayloadAction<{ fromIndex: number; toIndex: number }>) => {
      const { fromIndex, toIndex } = action.payload;
      const columns = [...state.columns];
      const [movedColumn] = columns.splice(fromIndex, 1);
      columns.splice(toIndex, 0, movedColumn);
      
      // Update order property
      columns.forEach((col, index) => {
        col.order = index;
      });
      
      state.columns = columns;
    },
    resetColumns: (state) => {
      state.columns = [...state.defaultColumns];
    },
    setColumnVisibility: (state, action: PayloadAction<{ id: string; visible: boolean }>) => {
      const column = state.columns.find(col => col.id === action.payload.id);
      if (column) {
        column.visible = action.payload.visible;
      }
    },
  },
});

export const {
  toggleColumnVisibility,
  addColumn,
  updateColumn,
  deleteColumn,
  reorderColumns,
  resetColumns,
  setColumnVisibility,
} = columnSlice.actions;

export default columnSlice.reducer;

