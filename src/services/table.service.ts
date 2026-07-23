import api from './api';

export interface RestaurantTable {
  id: string;
  restaurantId: string;
  name: string;
  capacity: number;
  status: 'available' | 'occupied' | 'reserved' | 'cleaning';
  metadata: any;
  createdAt: string;
  updatedAt: string;
}

export const tableService = {
  getTables: async () => {
    const response = await api.get('/tables');
    return response.data.data;
  },

  createTable: async (data: { name: string; capacity?: number; status?: string }) => {
    const response = await api.post('/tables', data);
    return response.data.data;
  },

  updateTable: async (id: string, data: Partial<RestaurantTable>) => {
    const response = await api.put(`/tables/${id}`, data);
    return response.data.data;
  },

  deleteTable: async (id: string) => {
    const response = await api.delete(`/tables/${id}`);
    return response.data;
  },
};
