import { createContext, useContext, useReducer, useEffect } from 'react';

const CartContext = createContext();

const cartReducer = (state, action) => {
  switch (action.type) {
    case 'ADD_TO_CART': {
      const existing = state.cart.find(i => i.id === action.payload.id);
      const newCart = existing
        ? state.cart.map(i => i.id === action.payload.id ? { ...i, qty: i.qty + 1 } : i)
        : [...state.cart, { ...action.payload, qty: 1 }];
      return { ...state, cart: newCart };
    }
    case 'REMOVE_FROM_CART':
      return { ...state, cart: state.cart.filter(i => i.id !== action.payload) };
    case 'UPDATE_QTY':
      return {
        ...state,
        cart: state.cart.map(i =>
          i.id === action.payload.id ? { ...i, qty: Math.max(1, action.payload.qty) } : i
        )
      };
    case 'CLEAR_CART':
      return { ...state, cart: [] };
    case 'ADD_TO_WISHLIST': {
      const exists = state.wishlist.find(i => i.id === action.payload.id);
      return exists ? state : { ...state, wishlist: [...state.wishlist, action.payload] };
    }
    case 'REMOVE_FROM_WISHLIST':
      return { ...state, wishlist: state.wishlist.filter(i => i.id !== action.payload) };
    case 'SET_COUPON':
      return { ...state, coupon: action.payload };
    default:
      return state;
  }
};

const COUPONS = { 'EID2024': 15, 'MUBARAK': 20, 'GIFT10': 10 };

export function CartProvider({ children }) {
  const savedCart = JSON.parse(localStorage.getItem('eid_cart') || '[]');
  const savedWishlist = JSON.parse(localStorage.getItem('eid_wishlist') || '[]');

  const [state, dispatch] = useReducer(cartReducer, {
    cart: savedCart, wishlist: savedWishlist, coupon: null
  });

  useEffect(() => {
    localStorage.setItem('eid_cart', JSON.stringify(state.cart));
  }, [state.cart]);

  useEffect(() => {
    localStorage.setItem('eid_wishlist', JSON.stringify(state.wishlist));
  }, [state.wishlist]);

  const subtotal = state.cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  const discount = state.coupon ? subtotal * (COUPONS[state.coupon] / 100) : 0;
  const total = subtotal - discount;
  const cartCount = state.cart.reduce((sum, i) => sum + i.qty, 0);

  const applyCoupon = (code) => {
    if (COUPONS[code.toUpperCase()]) {
      dispatch({ type: 'SET_COUPON', payload: code.toUpperCase() });
      return { success: true, discount: COUPONS[code.toUpperCase()] };
    }
    return { success: false };
  };

  return (
    <CartContext.Provider value={{
      cart: state.cart, wishlist: state.wishlist, coupon: state.coupon,
      subtotal, discount, total, cartCount,
      addToCart: (p) => dispatch({ type: 'ADD_TO_CART', payload: p }),
      removeFromCart: (id) => dispatch({ type: 'REMOVE_FROM_CART', payload: id }),
      updateQty: (id, qty) => dispatch({ type: 'UPDATE_QTY', payload: { id, qty } }),
      clearCart: () => dispatch({ type: 'CLEAR_CART' }),
      addToWishlist: (p) => dispatch({ type: 'ADD_TO_WISHLIST', payload: p }),
      removeFromWishlist: (id) => dispatch({ type: 'REMOVE_FROM_WISHLIST', payload: id }),
      isInCart: (id) => state.cart.some(i => i.id === id),
      isInWishlist: (id) => state.wishlist.some(i => i.id === id),
      applyCoupon,
    }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
