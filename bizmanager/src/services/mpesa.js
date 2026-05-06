import api from './api'

/**
 * Fetch recent M-Pesa transactions from the backend.
 * The backend receives STK push callbacks and stores them.
 */
export const getMpesaTransactions = () => api.get('/payments/mpesa')

/**
 * Initiate an STK push to a customer phone number.
 * @param {string} phone  - format: 2547XXXXXXXX
 * @param {number} amount - KES amount
 * @param {string} ref    - order/invoice reference
 */
export const initiateStkPush = ({ phone, amount, ref }) =>
  api.post('/payments/mpesa/stk', { phone, amount, ref })

/**
 * Match a payment to a sale record.
 */
export const matchPayment = ({ paymentId, saleId }) =>
  api.post('/payments/mpesa/match', { paymentId, saleId })
