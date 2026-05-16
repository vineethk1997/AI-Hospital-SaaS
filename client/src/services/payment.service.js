export const buildPaymentPayload = ({ amount }) => ({
  amount,
  currency: 'INR',
  status: 'paid',
  paidAt: new Date().toISOString(),
  provider: 'mock'
});

export const simulateMockPayment = ({ shouldFail = false } = {}) =>
  new Promise((resolve, reject) => {
    window.setTimeout(() => {
      if (shouldFail) {
        reject(new Error('Mock payment failed. Please try again.'));
        return;
      }

      resolve({ status: 'paid' });
    }, 1200);
  });
