export const money = (n) => '₹' + Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 });

export const groupBy = (arr, key) =>
  arr.reduce((acc, x) => {
    (acc[x[key]] ||= []).push(x);
    return acc;
  }, {});

export const formatDate = (d) =>
  new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

export const STATUS_STEPS = [
  { key: 'placed', label: 'Order Placed' },
  { key: 'preparing', label: 'Preparing' },
  { key: 'out_for_delivery', label: 'Out for Delivery' },
  { key: 'delivered', label: 'Delivered' },
];
export const STATUS_LABEL = {
  placed: 'Order Placed', preparing: 'Preparing', out_for_delivery: 'Out for Delivery', delivered: 'Delivered', cancelled: 'Cancelled',
};
export const STATUS_STYLE = {
  placed: 'bg-blue-50 text-blue-700', preparing: 'bg-amber-50 text-amber-700',
  out_for_delivery: 'bg-purple-50 text-purple-700', delivered: 'bg-green-50 text-green-700', cancelled: 'bg-red-50 text-red-700',
};

// Mirrors server/utils/pricing.js (the server recalculates the real bill on order).
export const previewBill = (itemTotal, discount = 0) => {
  const round = (n) => Math.round(n * 100) / 100;
  const deliveryFee = itemTotal === 0 || itemTotal >= 499 ? 0 : 40;
  const gst = round((itemTotal - discount) * 0.05);
  return { itemTotal, discount, deliveryFee, gst, total: round(itemTotal - discount + deliveryFee + gst) };
};
