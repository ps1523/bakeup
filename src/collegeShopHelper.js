import { shopsData, getNearbyShopsForCollege, getCollegeDetails } from './shops.js';

/**
 * Get complete college info with nearby shops
 * @param {string} state - State name
 * @param {string} city - City name
 * @param {string} collegeId - College ID (e.g., 'C1')
 * @returns {Object} College details with nearby shops
 */
export const getCollegeWithShops = (state, city, collegeId) => {
  const college = getCollegeDetails(state, city, collegeId);
  
  if (!college) {
    return null;
  }

  const nearbyShops = getNearbyShopsForCollege(state, city, collegeId);

  return {
    college: college,
    nearbyShops: nearbyShops,
    shopCount: nearbyShops.length,
    categories: [...new Set(nearbyShops.map(shop => shop.category))],
    averageRating: (nearbyShops.reduce((sum, shop) => sum + shop.rating, 0) / nearbyShops.length).toFixed(2) || 0
  };
};

/**
 * Get all colleges in city with their shop counts
 */
export const getAllCollegesWithShopCounts = (state, city) => {
  if (!shopsData[state] || !shopsData[state][city]) {
    return [];
  }

  const colleges = shopsData[state][city].colleges || [];
  
  return colleges.map(college => ({
    ...college,
    nearbyShopCount: college.nearbyShops ? college.nearbyShops.length : 0
  }));
};

/**
 * Search shops by category for a college
 */
export const searchShopsForCollege = (state, city, collegeId, category) => {
  const shops = getNearbyShopsForCollege(state, city, collegeId);
  
  if (!category) {
    return shops;
  }

  return shops.filter(shop => 
    shop.category.toLowerCase() === category.toLowerCase()
  );
};

/**
 * Get top-rated shops for a college
 */
export const getTopShopsForCollege = (state, city, collegeId, limit = 5) => {
  const shops = getNearbyShopsForCollege(state, city, collegeId);
  
  return shops
    .sort((a, b) => b.rating - a.rating)
    .slice(0, limit);
};

/**
 * Get all available categories for college's nearby shops
 */
export const getShopCategoriesForCollege = (state, city, collegeId) => {
  const shops = getNearbyShopsForCollege(state, city, collegeId);
  
  const categories = {};
  shops.forEach(shop => {
    if (!categories[shop.category]) {
      categories[shop.category] = 0;
    }
    categories[shop.category]++;
  });

  return categories;
};

/**
 * Get distance-sorted shops for a college
 */
export const getShopsForCollegeSortedByDistance = (state, city, collegeId) => {
  const shops = getNearbyShopsForCollege(state, city, collegeId);
  
  return shops.sort((a, b) => {
    const distA = parseFloat(a.distance);
    const distB = parseFloat(b.distance);
    return distA - distB;
  });
};