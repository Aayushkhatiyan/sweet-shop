import { useState, useEffect } from 'react';
import PaymentForm from './payment-form';

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string;
  category: string;
}

interface Address {
  id: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

interface ComprehensiveCheckoutProps {
  items: CartItem[];
  onClose: () => void;
}

export default function ComprehensiveCheckout({ items, onClose }: ComprehensiveCheckoutProps) {
  const [currentStep, setCurrentStep] = useState<'address' | 'payment' | 'confirmation' | 'success'>('address');
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'upi' | 'cod'>('card');
  const [clientSecret, setClientSecret] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [orderId, setOrderId] = useState('');

  const [newAddress, setNewAddress] = useState({
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
    isDefault: false
  });

  const totalAmount = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const deliveryFee = totalAmount >= 500 ? 0 : 40;
  const finalTotal = totalAmount + deliveryFee;

  useEffect(() => {
    loadAddresses();
  }, []);

  const loadAddresses = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch('/api/addresses', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const userAddresses = await response.json();
        setAddresses(userAddresses);
        const defaultAddr = userAddresses.find((addr: Address) => addr.isDefault);
        if (defaultAddr) {
          setSelectedAddress(defaultAddr);
        }
      }
    } catch (err) {
      console.error('Failed to load addresses:', err);
    }
  };

  const handleAddAddress = async () => {
    if (!newAddress.street || !newAddress.city || !newAddress.state || !newAddress.postalCode) {
      setError('Please fill in all address fields');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setError('Please login to continue');
        return;
      }

      const response = await fetch('/api/addresses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(newAddress),
      });

      if (response.ok) {
        const address = await response.json();
        setAddresses([...addresses, address]);
        setSelectedAddress(address);
        setNewAddress({
          street: '',
          city: '',
          state: '',
          postalCode: '',
          country: 'India',
          isDefault: false
        });
      } else {
        throw new Error('Failed to add address');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add address');
    } finally {
      setLoading(false);
    }
  };

  const handleProceedToPayment = () => {
    if (!selectedAddress) {
      setError('Please select or add a delivery address');
      return;
    }
    setCurrentStep('payment');
  };

  const createPaymentIntent = async () => {
    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setError('Please login to continue');
        return;
      }

      const response = await fetch('/api/payments/create-payment-intent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          amount: finalTotal,
          currency: 'usd',
          items: items.map(item => ({
            id: item.id,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
          })),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create payment intent');
      }

      setClientSecret(data.clientSecret);
      
      await createOrder();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const createOrder = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token || !selectedAddress) return;

      const orderResponse = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          addressId: selectedAddress.id,
          totalAmount: finalTotal,
          paymentMethod,
          deliveryFee,
          items: items.map(item => ({
            sweetId: item.id,
            quantity: item.quantity,
            price: item.price,
          })),
        }),
      });

      if (orderResponse.ok) {
        const order = await orderResponse.json();
        setOrderId(order.id);
      }
    } catch (err) {
      console.error('Failed to create order:', err);
    }
  };

  const handlePaymentSuccess = () => {
    setCurrentStep('success');
    setTimeout(() => {
      onClose();
    }, 3000);
  };

  const handleCODOrder = async () => {
    setLoading(true);
    await createOrder();
    setCurrentStep('confirmation');
    setLoading(false);
  };

  const handleUPIPayment = () => {
    setCurrentStep('confirmation');
    setTimeout(() => {
      setCurrentStep('success');
    }, 2000);
  };

  if (currentStep === 'success') {
    return (
      <div className="fixed inset-0 bg-primary-600 flex items-center justify-center z-50">
      <div className="bg-secondary-100 text-secondary-900 rounded-lg p-8 max-w-md w-full mx-4">
          <div className="text-center">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-foreground mb-2">Order Confirmed!</h2>
            <p className="text-muted-foreground mb-4">Your order has been placed successfully.</p>
            <p className="text-sm text-muted-foreground/80 mb-4">Order ID: {orderId}</p>
            <p className="text-sm text-muted-foreground/80">This window will close automatically...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
      <div className="bg-card text-card-foreground rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-foreground">Checkout</h2>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex items-center justify-between mb-8">
          <div className={`flex items-center ${currentStep === 'address' ? 'text-primary' : 'text-muted-foreground'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep === 'address' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
              1
            </div>
            <span className="ml-2">Address</span>
          </div>
          <div className={`flex items-center ${currentStep === 'payment' || currentStep === 'confirmation' || currentStep === 'success' ? 'text-primary' : 'text-muted-foreground'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep === 'payment' || currentStep === 'confirmation' || currentStep === 'success' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
              2
            </div>
            <span className="ml-2">Payment</span>
          </div>
          <div className={`flex items-center ${currentStep === 'confirmation' || currentStep === 'success' ? 'text-primary' : 'text-muted-foreground'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep === 'confirmation' || currentStep === 'success' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
              3
            </div>
            <span className="ml-2">Confirmation</span>
          </div>
        </div>

        {currentStep === 'address' && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-foreground">Delivery Address</h3>
            
            {addresses.length > 0 && (
              <div className="space-y-3">
                {addresses.map((address) => (
                  <div
                    key={address.id}
                    className={`p-4 border rounded-lg cursor-pointer ${selectedAddress?.id === address.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200'}`}
                    onClick={() => setSelectedAddress(address)}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium text-foreground">{address.street}</p>
                        <p className="text-sm text-muted-foreground">{address.city}, {address.state} - {address.postalCode}</p>
                        <p className="text-sm text-muted-foreground">{address.country}</p>
                      </div>
                      {address.isDefault && (
                        <span className="bg-primary/10 text-primary text-xs px-2 py-1 rounded-md">Default</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="border-t pt-4">
              <h4 className="font-medium text-foreground mb-3">Add New Address</h4>
              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Street Address"
                  value={newAddress.street}
                  onChange={(e) => setNewAddress({...newAddress, street: e.target.value})}
                  className="w-full p-2 border border-input bg-background rounded-lg text-foreground"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="City"
                    value={newAddress.city}
                    onChange={(e) => setNewAddress({...newAddress, city: e.target.value})}
                    className="w-full p-2 border border-input bg-background rounded-lg text-foreground"
                  />
                  <input
                    type="text"
                    placeholder="State"
                    value={newAddress.state}
                    onChange={(e) => setNewAddress({...newAddress, state: e.target.value})}
                    className="w-full p-2 border border-input bg-background rounded-lg text-foreground"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Postal Code"
                  value={newAddress.postalCode}
                  onChange={(e) => setNewAddress({...newAddress, postalCode: e.target.value})}
                  className="w-full p-2 border border-input bg-background rounded-lg text-foreground"
                />
                <button
                  onClick={handleAddAddress}
                  disabled={loading}
                  className="w-full bg-primary text-primary-foreground py-2 px-4 rounded-lg hover:bg-primary/90 disabled:bg-muted disabled:text-muted-foreground"
                >
                  {loading ? 'Adding...' : 'Add Address'}
                </button>
              </div>
            </div>

            <div className="border-t pt-4">
              <h4 className="font-medium text-foreground mb-3">Order Summary</h4>
              <div className="space-y-2 text-sm text-muted-foreground">
                <div className="flex justify-between">
                  <span>Items ({items.length})</span>
                  <span>${totalAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery Fee</span>
                  <span>{deliveryFee === 0 ? 'FREE' : `$${deliveryFee.toFixed(2)}`}</span>
                </div>
                <div className="flex justify-between font-semibold text-lg text-foreground border-t border-border pt-2">
                  <span>Total</span>
                  <span>${finalTotal.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {error && (
              <div className="bg-destructive/10 border border-destructive text-destructive px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            <button
              onClick={handleProceedToPayment}
              className="w-full bg-primary text-primary-foreground py-3 px-4 rounded-lg hover:bg-primary/90"
            >
              Proceed to Payment
            </button>
          </div>
        )}

        {currentStep === 'payment' && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-foreground">Payment Method</h3>
            
            <div className="space-y-3">
              <label className="flex items-center p-4 border rounded-lg cursor-pointer">
                <input
                  type="radio"
                  name="payment"
                  value="card"
                  checked={paymentMethod === 'card'}
                  onChange={(e) => setPaymentMethod(e.target.value as 'card')}
                  className="mr-3"
                />
                <div className="flex-1">
                  <p className="font-medium text-foreground">Credit/Debit Card</p>
                  <p className="text-sm text-muted-foreground">Visa, Mastercard, RuPay</p>
                </div>
                <svg className="w-6 h-6 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                </svg>
              </label>

              <label className="flex items-center p-4 border rounded-lg cursor-pointer">
                <input
                  type="radio"
                  name="payment"
                  value="upi"
                  checked={paymentMethod === 'upi'}
                  onChange={(e) => setPaymentMethod(e.target.value as 'upi')}
                  className="mr-3"
                />
                <div className="flex-1">
                  <p className="font-medium text-foreground">UPI Payment</p>
                  <p className="text-sm text-muted-foreground">Google Pay, PhonePe, Paytm</p>
                </div>
                <svg className="w-6 h-6 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
                </svg>
              </label>

              <label className="flex items-center p-4 border rounded-lg cursor-pointer">
                <input
                  type="radio"
                  name="payment"
                  value="cod"
                  checked={paymentMethod === 'cod'}
                  onChange={(e) => setPaymentMethod(e.target.value as 'cod')}
                  className="mr-3"
                />
                <div className="flex-1">
                  <p className="font-medium text-foreground">Cash on Delivery</p>
                  <p className="text-sm text-muted-foreground">Pay when you receive</p>
                </div>
                <svg className="w-6 h-6 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </label>
            </div>

            {paymentMethod === 'card' && (
              <div>
                {clientSecret ? (
                  <PaymentForm
                    clientSecret={clientSecret}
                    amount={finalTotal}
                    onSuccess={handlePaymentSuccess}
                    onCancel={() => setCurrentStep('address')}
                  />
                ) : (
                  <button
                    onClick={createPaymentIntent}
                    disabled={loading}
                    className="w-full bg-primary text-primary-foreground py-3 px-4 rounded-lg hover:bg-primary/90 disabled:bg-muted disabled:text-muted-foreground"
                  >
                    {loading ? 'Processing...' : `Pay $${finalTotal.toFixed(2)}`}
                  </button>
                )}
              </div>
            )}

            {paymentMethod === 'upi' && (
              <div className="space-y-4">
                <div className="bg-primary/10 p-4 rounded-lg">
                  <p className="text-sm text-primary">You will be redirected to your UPI app to complete the payment.</p>
                </div>
                <button
                  onClick={handleUPIPayment}
                  disabled={loading}
                  className="w-full bg-primary text-primary-foreground py-3 px-4 rounded-lg hover:bg-primary/90 disabled:bg-muted disabled:text-muted-foreground"
                >
                  {loading ? 'Processing...' : `Pay $${finalTotal.toFixed(2)} via UPI`}
                </button>
              </div>
            )}

            {paymentMethod === 'cod' && (
              <div className="space-y-4">
                <div className="bg-yellow-400/10 p-4 rounded-lg">
                  <p className="text-sm text-yellow-600">Please keep exact change ready. Delivery partner will collect payment upon delivery.</p>
                </div>
                <button
                  onClick={handleCODOrder}
                  disabled={loading}
                  className="w-full bg-primary text-primary-foreground py-3 px-4 rounded-lg hover:bg-primary/90 disabled:bg-muted disabled:text-muted-foreground"
                >
                  {loading ? 'Placing Order...' : `Place Order ($${finalTotal.toFixed(2)})`}
                </button>
              </div>
            )}

            <button
              onClick={() => setCurrentStep('address')}
              className="w-full bg-muted text-muted-foreground py-2 px-4 rounded-lg hover:bg-muted/90"
            >
              Back to Address
            </button>
          </div>
        )}

        {currentStep === 'confirmation' && (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-foreground mb-2">Order Processing</h3>
            <p className="text-muted-foreground mb-4">Your order is being processed and will be confirmed shortly.</p>
            <p className="text-sm text-muted-foreground/80">Order ID: {orderId}</p>
          </div>
        )}
      </div>
    </div>
  );
}
