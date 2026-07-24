import api from './api';

export interface MenuCategory {
  id: string;
  name: string;
  description?: string;
  sortOrder: number;
}

export interface MenuItem {
  id: string;
  categoryId: string;
  name: string;
  description?: string;
  price: number;
  costPrice?: number;
  imageUrl?: string;
  isAvailable: boolean;
  metadata?: {
    type?: 'veg' | 'non-veg' | 'egg' | 'vegan';
    modifiers?: {
      name: string;
      options: { name: string; price: number }[];
    }[];
  };
  category?: {
    name: string;
  };
}

export const menuService = {
  getCategories: async () => {
    const response = await api.get('/menu/categories');
    return response.data.data as MenuCategory[];
  },

  createCategory: async (data: Partial<MenuCategory>) => {
    const response = await api.post('/menu/categories', data);
    return response.data.data as MenuCategory;
  },

  updateCategory: async (id: string, data: Partial<MenuCategory>) => {
    const response = await api.put(`/menu/categories/${id}`, data);
    return response.data.data as MenuCategory;
  },

  deleteCategory: async (id: string) => {
    const response = await api.delete(`/menu/categories/${id}`);
    return response.data;
  },

  getItems: async () => {
    const response = await api.get('/menu/items');
    return response.data.data as MenuItem[];
  },

  createItem: async (data: Partial<MenuItem>) => {
    // Map type to metadata.type for consistency if we want
    const payload = { ...data };
    if (data.metadata?.type) {
      (payload as any).type = data.metadata.type;
    }
    const response = await api.post('/menu/items', payload);
    return response.data.data as MenuItem;
  },

  updateItem: async (id: string, data: Partial<MenuItem>) => {
    // Map type to metadata.type if present
    const payload = { ...data };
    if (data.metadata?.type) {
      (payload as any).type = data.metadata.type;
    }
    const response = await api.put(`/menu/items/${id}`, payload);
    return response.data.data as MenuItem;
  },

  deleteItem: async (id: string) => {
    const response = await api.delete(`/menu/items/${id}`);
    return response.data;
  },
};
