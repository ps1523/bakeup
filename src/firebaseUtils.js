import { database } from './firebase';
import { ref, set, get, update, remove, push, query, orderByChild, equalTo } from 'firebase/database';

// ==================== USER OPERATIONS ====================

export const createUserProfile = async (uid, userData) => {
  try {
    if (!database) {
      console.error('Database not initialized');
      return { success: false, error: 'Database connection not available' };
    }
    const userRef = ref(database, `users/${uid}`);
    await set(userRef, {
      ...userData,
      createdAt: new Date().getTime(),
      updatedAt: new Date().getTime()
    });
    console.log('✅ User profile created successfully');
    return { success: true, message: 'User profile created successfully' };
  } catch (error) {
    console.error('❌ Error creating user profile:', error);
    return { success: false, error: error.message };
  }
};

export const getUserProfile = async (uid) => {
  try {
    if (!database) {
      console.error('Database not initialized');
      return { success: false, error: 'Database connection not available', data: {} };
    }
    const userRef = ref(database, `users/${uid}`);
    const snapshot = await get(userRef);
    if (snapshot.exists()) {
      console.log('✅ User profile loaded successfully');
      return { success: true, data: snapshot.val() };
    } else {
      console.log('⚠️ User profile not found');
      return { success: false, message: 'User profile not found', data: {} };
    }
  } catch (error) {
    console.error('❌ Error fetching user profile:', error);
    // Return empty data object to prevent app crashes
    return { success: false, error: error.message, data: {} };
  }
};

export const updateUserProfile = async (uid, updates) => {
  try {
    const userRef = ref(database, `users/${uid}`);
    await update(userRef, {
      ...updates,
      updatedAt: new Date().getTime()
    });
    return { success: true, message: 'User profile updated successfully' };
  } catch (error) {
    console.error('Error updating user profile:', error);
    return { success: false, error: error.message };
  }
};

// ==================== ORDER OPERATIONS ====================

export const createOrder = async (uid, orderData) => {
  try {
    const ordersRef = ref(database, `orders`);
    const newOrderRef = push(ordersRef);
    await set(newOrderRef, {
      ...orderData,
      userId: uid,
      createdAt: new Date().toISOString(),
      status: 'Processing'
    });
    return { success: true, orderId: newOrderRef.key, message: 'Order created successfully' };
  } catch (error) {
    console.error('Error creating order:', error);
    return { success: false, error: error.message };
  }
};

export const getUserOrders = async (uid) => {
  try {
    const ordersRef = ref(database, `orders`);
    const ordersQuery = query(ordersRef, orderByChild('userId'), equalTo(uid));
    const snapshot = await get(ordersQuery);
    if (snapshot.exists()) {
      const orders = [];
      snapshot.forEach((childSnapshot) => {
        orders.push({
          id: childSnapshot.key,
          ...childSnapshot.val()
        });
      });
      return { success: true, data: orders };
    } else {
      return { success: true, data: [] };
    }
  } catch (error) {
    console.error('Error fetching user orders:', error);
    return { success: false, error: error.message };
  }
};

export const getOrderById = async (orderId) => {
  try {
    const orderRef = ref(database, `orders/${orderId}`);
    const snapshot = await get(orderRef);
    if (snapshot.exists()) {
      return { success: true, data: { id: orderId, ...snapshot.val() } };
    } else {
      return { success: false, message: 'Order not found' };
    }
  } catch (error) {
    console.error('Error fetching order:', error);
    return { success: false, error: error.message };
  }
};

export const updateOrder = async (orderId, updates) => {
  try {
    const orderRef = ref(database, `orders/${orderId}`);
    await update(orderRef, updates);
    return { success: true, message: 'Order updated successfully' };
  } catch (error) {
    console.error('Error updating order:', error);
    return { success: false, error: error.message };
  }
};

export const cancelOrder = async (orderId) => {
  try {
    const orderRef = ref(database, `orders/${orderId}`);
    await update(orderRef, { status: 'Cancelled' });
    return { success: true, message: 'Order cancelled successfully' };
  } catch (error) {
    console.error('Error cancelling order:', error);
    return { success: false, error: error.message };
  }
};

// ==================== CART OPERATIONS ====================

export const addToCartDB = async (uid, cartItem) => {
  try {
    const cartRef = ref(database, `cart/${uid}/${cartItem.id}`);
    await set(cartRef, cartItem);
    return { success: true, message: 'Item added to cart' };
  } catch (error) {
    console.error('Error adding to cart:', error);
    return { success: false, error: error.message };
  }
};

export const getCart = async (uid) => {
  try {
    const cartRef = ref(database, `cart/${uid}`);
    const snapshot = await get(cartRef);
    if (snapshot.exists()) {
      return { success: true, data: snapshot.val() };
    } else {
      return { success: true, data: {} };
    }
  } catch (error) {
    console.error('Error fetching cart:', error);
    return { success: false, error: error.message };
  }
};

export const updateCartItem = async (uid, itemId, updates) => {
  try {
    const cartItemRef = ref(database, `cart/${uid}/${itemId}`);
    await update(cartItemRef, updates);
    return { success: true, message: 'Cart item updated' };
  } catch (error) {
    console.error('Error updating cart item:', error);
    return { success: false, error: error.message };
  }
};

export const removeFromCart = async (uid, itemId) => {
  try {
    const cartItemRef = ref(database, `cart/${uid}/${itemId}`);
    await remove(cartItemRef);
    return { success: true, message: 'Item removed from cart' };
  } catch (error) {
    console.error('Error removing from cart:', error);
    return { success: false, error: error.message };
  }
};

export const clearCart = async (uid) => {
  try {
    const cartRef = ref(database, `cart/${uid}`);
    await remove(cartRef);
    return { success: true, message: 'Cart cleared' };
  } catch (error) {
    console.error('Error clearing cart:', error);
    return { success: false, error: error.message };
  }
};

// ==================== FAVORITES OPERATIONS ====================

export const addToFavorites = async (uid, product) => {
  try {
    const favoriteRef = ref(database, `favorites/${uid}/${product.id}`);
    await set(favoriteRef, product);
    return { success: true, message: 'Added to favorites' };
  } catch (error) {
    console.error('Error adding to favorites:', error);
    return { success: false, error: error.message };
  }
};

export const getFavorites = async (uid) => {
  try {
    const favoritesRef = ref(database, `favorites/${uid}`);
    const snapshot = await get(favoritesRef);
    if (snapshot.exists()) {
      const favorites = [];
      snapshot.forEach((childSnapshot) => {
        favorites.push({
          id: childSnapshot.key,
          ...childSnapshot.val()
        });
      });
      return { success: true, data: favorites };
    } else {
      return { success: true, data: [] };
    }
  } catch (error) {
    console.error('Error fetching favorites:', error);
    return { success: false, error: error.message };
  }
};

export const removeFromFavorites = async (uid, productId) => {
  try {
    const favoriteRef = ref(database, `favorites/${uid}/${productId}`);
    await remove(favoriteRef);
    return { success: true, message: 'Removed from favorites' };
  } catch (error) {
    console.error('Error removing from favorites:', error);
    return { success: false, error: error.message };
  }
};

// ==================== ADDRESS OPERATIONS ====================

export const saveAddress = async (uid, addressData) => {
  try {
    const addressesRef = ref(database, `addresses/${uid}`);
    const newAddressRef = push(addressesRef);
    await set(newAddressRef, {
      ...addressData,
      createdAt: new Date().toISOString()
    });
    return { success: true, addressId: newAddressRef.key, message: 'Address saved' };
  } catch (error) {
    console.error('Error saving address:', error);
    return { success: false, error: error.message };
  }
};

export const getAddresses = async (uid) => {
  try {
    const addressesRef = ref(database, `addresses/${uid}`);
    const snapshot = await get(addressesRef);
    if (snapshot.exists()) {
      const addresses = [];
      snapshot.forEach((childSnapshot) => {
        addresses.push({
          id: childSnapshot.key,
          ...childSnapshot.val()
        });
      });
      return { success: true, data: addresses };
    } else {
      return { success: true, data: [] };
    }
  } catch (error) {
    console.error('Error fetching addresses:', error);
    return { success: false, error: error.message };
  }
};

export const updateAddress = async (uid, addressId, updates) => {
  try {
    const addressRef = ref(database, `addresses/${uid}/${addressId}`);
    await update(addressRef, updates);
    return { success: true, message: 'Address updated' };
  } catch (error) {
    console.error('Error updating address:', error);
    return { success: false, error: error.message };
  }
};

export const deleteAddress = async (uid, addressId) => {
  try {
    const addressRef = ref(database, `addresses/${uid}/${addressId}`);
    await remove(addressRef);
    return { success: true, message: 'Address deleted' };
  } catch (error) {
    console.error('Error deleting address:', error);
    return { success: false, error: error.message };
  }
};

// ==================== REVIEW OPERATIONS ====================

export const addReview = async (uid, reviewData) => {
  try {
    const reviewsRef = ref(database, `reviews`);
    const newReviewRef = push(reviewsRef);
    await set(newReviewRef, {
      ...reviewData,
      userId: uid,
      createdAt: new Date().toISOString()
    });
    return { success: true, reviewId: newReviewRef.key, message: 'Review added' };
  } catch (error) {
    console.error('Error adding review:', error);
    return { success: false, error: error.message };
  }
};

export const getShopReviews = async (shopId) => {
  try {
    const reviewsRef = ref(database, `reviews`);
    const reviewsQuery = query(reviewsRef, orderByChild('shopId'), equalTo(shopId));
    const snapshot = await get(reviewsQuery);
    if (snapshot.exists()) {
      const reviews = [];
      snapshot.forEach((childSnapshot) => {
        reviews.push({
          id: childSnapshot.key,
          ...childSnapshot.val()
        });
      });
      return { success: true, data: reviews };
    } else {
      return { success: true, data: [] };
    }
  } catch (error) {
    console.error('Error fetching reviews:', error);
    return { success: false, error: error.message };
  }
};

export const deleteReview = async (reviewId) => {
  try {
    const reviewRef = ref(database, `reviews/${reviewId}`);
    await remove(reviewRef);
    return { success: true, message: 'Review deleted' };
  } catch (error) {
    console.error('Error deleting review:', error);
    return { success: false, error: error.message };
  }
};

// ==================== NOTIFICATION OPERATIONS ====================

export const addNotification = async (uid, notificationData) => {
  try {
    const notificationsRef = ref(database, `notifications/${uid}`);
    const newNotifRef = push(notificationsRef);
    await set(newNotifRef, {
      ...notificationData,
      createdAt: new Date().toISOString(),
      read: false
    });
    return { success: true, notificationId: newNotifRef.key };
  } catch (error) {
    console.error('Error adding notification:', error);
    return { success: false, error: error.message };
  }
};

export const getNotifications = async (uid) => {
  try {
    const notificationsRef = ref(database, `notifications/${uid}`);
    const snapshot = await get(notificationsRef);
    if (snapshot.exists()) {
      const notifications = [];
      snapshot.forEach((childSnapshot) => {
        notifications.push({
          id: childSnapshot.key,
          ...childSnapshot.val()
        });
      });
      return { success: true, data: notifications };
    } else {
      return { success: true, data: [] };
    }
  } catch (error) {
    console.error('Error fetching notifications:', error);
    return { success: false, error: error.message };
  }
};

export const markNotificationAsRead = async (uid, notificationId) => {
  try {
    const notifRef = ref(database, `notifications/${uid}/${notificationId}`);
    await update(notifRef, { read: true });
    return { success: true, message: 'Notification marked as read' };
  } catch (error) {
    console.error('Error marking notification as read:', error);
    return { success: false, error: error.message };
  }
};

export const deleteNotification = async (uid, notificationId) => {
  try {
    const notifRef = ref(database, `notifications/${uid}/${notificationId}`);
    await remove(notifRef);
    return { success: true, message: 'Notification deleted' };
  } catch (error) {
    console.error('Error deleting notification:', error);
    return { success: false, error: error.message };
  }
};
