import api from "./api";

export const holdSeat = async (eventId, seatId, userId) => {
  const response = await api.post(`/api/bookings/hold?eventId=${eventId}&seatId=${seatId}&userId=${userId}`);
  return response.data;
};

export const confirmBooking = async (bookingId, userId) => {
  const response = await api.post(`/api/bookings/${bookingId}/confirm?userId=${userId}`);
  return response.data;
};

export const cancelBooking = async (bookingId, userId) => {
  const response = await api.post(`/api/bookings/${bookingId}/cancel?userId=${userId}`);
  return response.data;
};

export const getUserBookings = async (userId) => {
  const response = await api.get(`/api/bookings/user/${userId}`);
  return response.data;
};

export const getBookingById = async (bookingId) => {
  const response = await api.get(`/api/bookings/${bookingId}`);
  return response.data;
};

export const getEventSeats = async (eventId) => {
  const response = await api.get(`/api/bookings/seats/event/${eventId}`);
  return response.data;
};

export const generateEventSeats = async (eventId) => {
  const response = await api.post(`/api/bookings/seats/generate/${eventId}`);
  return response.data;
};
