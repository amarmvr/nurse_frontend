import { api } from '../lib/api';

export interface PaymentOrderResponse {
  order_id: string;
  amount: number;
  currency: string;
  key_id: string;
  booking_id: string;
}

export const paymentsService = {
  createOrder: (booking_id: string) =>
    api.post<PaymentOrderResponse>('/payments/order', { booking_id }),
  verify: (payload: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
    booking_id: string;
  }) => api.post('/payments/verify', payload),
  history: () => api.get('/payments/consumer/history'),
};
