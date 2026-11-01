import { useState } from 'react';
import { formatVND } from '../utils/classes.js';
import { bookingEvent, ticketTiers, serviceFeePerTicket } from '../data/booking.js';
import { getPublicEventById } from '../services/eventCatalog.js';

export default function useCheckout(eventId = 'anh-trai') {
  const event = getPublicEventById(eventId);
  const availableTicketTiers = eventId === bookingEvent.id ? ticketTiers : [];
  const [step, setStep] = useState(1);
  const [quantities, setQuantities] = useState({ ga: 0, vip: 0, vvip: 0 });
  const [customer, setCustomer] = useState({ fullName: '', email: '', phone: '' });
  const [error, setError] = useState('');
  const [paymentNotice, setPaymentNotice] = useState('');
  const selectedTickets = availableTicketTiers
    .filter((tier) => quantities[tier.id] > 0)
    .map((tier) => ({ ...tier, quantity: quantities[tier.id] }));
  const totalTickets = selectedTickets.reduce((total, tier) => total + tier.quantity, 0);
  const subtotal = selectedTickets.reduce((total, tier) => total + tier.quantity * tier.price, 0);
  const serviceFee = totalTickets * serviceFeePerTicket;

  function goToStep(nextStep) {
    setError('');
    setPaymentNotice('');
    setStep(nextStep);
  }
  function updateQty(tier, delta) {
    if (!availableTicketTiers.some((option) => option.id === tier)) return;
    setQuantities((previous) => ({ ...previous, [tier]: Math.max(0, Math.min(8, previous[tier] + delta)) }));
    setError('');
  }
  function proceedToCheckout() {
    if (!totalTickets) {
      setError('Vui lòng chọn ít nhất 1 vé để tiếp tục.');
      return;
    }
    goToStep(2);
  }
  function updateCustomer(field, value) {
    setCustomer((previous) => ({ ...previous, [field]: value }));
    setError('');
  }
  function submitCustomer(event) {
    event.preventDefault();
    if (!totalTickets) {
      goToStep(1);
      return;
    }
    if (customer.fullName.trim().length < 2) {
      setError('Vui lòng nhập họ tên người nhận vé.');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(customer.email.trim())) {
      setError('Vui lòng nhập địa chỉ email hợp lệ.');
      return;
    }
    if (!/^\+?\d{9,15}$/.test(customer.phone.replace(/[\s().-]/g, ''))) {
      setError('Vui lòng nhập số điện thoại hợp lệ.');
      return;
    }
    setCustomer((previous) => ({
      ...previous,
      fullName: previous.fullName.trim(),
      email: previous.email.trim(),
      phone: previous.phone.trim(),
    }));
    goToStep(3);
  }
  function prepareVNPay() {
    if (!totalTickets || step !== 3) return;
    // No API or gateway credentials yet; never fabricate a paid order or a QR ticket.
    setPaymentNotice('Đơn hàng đã sẵn sàng. Thanh toán qua VNPay hiện chưa khả dụng.');
  }
  return {
    event,
    ticketTiers: availableTicketTiers,
    isAvailable: Boolean(event && availableTicketTiers.length),
    step,
    quantities,
    customer,
    error,
    paymentNotice,
    selectedTickets,
    totalTickets,
    subtotal,
    serviceFee,
    totalAmount: subtotal + serviceFee,
    totalDisplay: `${formatVND(subtotal)} (${totalTickets} vé)`,
    updateQty,
    selectSingleTier: (tier) => updateQty(tier, 1),
    proceedToCheckout,
    updateCustomer,
    submitCustomer,
    prepareVNPay,
    goBack: () => goToStep(Math.max(1, step - 1)),
    revisitStep: (nextStep) => {
      if (nextStep < step) goToStep(nextStep);
    },
  };
}
