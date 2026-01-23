import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { cartAPI } from '../services/api';
import toast from 'react-hot-toast';

const CartContext = createContext(null);

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState({
    itemCount: 0,
    subtotal: 0,
    deliveryCharge: 0,
    packagingCharge: 0,
    total: 0
  });
  const [loading, setLoading] = useState(false);

  // Fetch cart when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      fetchCart();
    } else {
      setItems([]);
      setSummary({
        itemCount: 0,
        subtotal: 0,
        deliveryCharge: 0,
        packagingCharge: 0,
        total: 0
      });
    }
  }, [isAuthenticated]);

  const fetchCart = useCallback(async () => {
    if (!isAuthenticated) return;

    try {
      setLoading(true);
      const response = await cartAPI.get();
      if (response.data.success) {
        setItems(response.data.data.items);
        setSummary(response.data.data.summary);
      }
    } catch (error) {
      console.error('Error fetching cart:', error);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  const addToCart = useCallback(async (productId, quantity, unit = 'kg') => {
    if (!isAuthenticated) {
      toast.error('Please login to add items to cart');
      return { success: false };
    }

    try {
      setLoading(true);
      const response = await cartAPI.add(productId, quantity, unit);
      if (response.data.success) {
        await fetchCart(); // Refresh cart
        return { success: true };
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to add item';
      toast.error(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, fetchCart]);

  const updateQuantity = useCallback(async (itemId, quantity) => {
    try {
      setLoading(true);

      if (quantity <= 0) {
        return removeFromCart(itemId);
      }

      const response = await cartAPI.update(itemId, quantity);
      if (response.data.success) {
        await fetchCart();
        return { success: true };
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to update quantity';
      toast.error(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, [fetchCart]);

  const updateProcessing = useCallback(async (itemId, processing) => {
    try {
      // Find the current item to get its quantity
      const item = items.find(i => i._id === itemId);
      if (!item) return { success: false };

      const response = await cartAPI.update(itemId, item.quantity, processing);
      if (response.data.success) {
        await fetchCart();
        return { success: true };
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to update processing options';
      toast.error(message);
      return { success: false, error: message };
    }
  }, [items, fetchCart]);

  const removeFromCart = useCallback(async (itemId) => {
    try {
      setLoading(true);
      const response = await cartAPI.remove(itemId);
      if (response.data.success) {
        await fetchCart();
        toast.success('Item removed from cart');
        return { success: true };
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to remove item';
      toast.error(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, [fetchCart]);

  const clearCart = useCallback(async () => {
    try {
      setLoading(true);
      const response = await cartAPI.clear();
      if (response.data.success) {
        setItems([]);
        setSummary({
          itemCount: 0,
          subtotal: 0,
          deliveryCharge: 0,
          packagingCharge: 0,
          total: 0
        });
        return { success: true };
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to clear cart';
      toast.error(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, []);

  // Get item count for badge
  const itemCount = items.reduce((count, item) => count + 1, 0);

  const value = {
    items,
    summary,
    itemCount,
    loading,
    fetchCart,
    addToCart,
    updateQuantity,
    updateProcessing,
    removeFromCart,
    clearCart
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};

export default CartContext;
