import api from './api';
import { RestaurantTable } from './table.service';

export interface Reservation {
  id: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  date: string;
  time: string;
  guestCount: number;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed' | 'no_show';
  tableId?: string;
  table?: RestaurantTable;
  specialRequests?: string;
  createdAt: string;
}

export const reservationService = {
  getReservations: async (): Promise<Reservation[]> => {
    const response = await api.get('/reservations');
    return response.data.data;
  },

  createReservation: async (data: Partial<Reservation>): Promise<Reservation> => {
    const response = await api.post('/reservations', data);
    return response.data.data;
  },

  updateReservation: async (id: string, data: Partial<Reservation>): Promise<Reservation> => {
    const response = await api.patch(`/reservations/${id}`, data);
    return response.data.data;
  },

  deleteReservation: async (id: string): Promise<void> => {
    await api.delete(`/reservations/${id}`);
  }
};
