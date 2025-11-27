import React, { useState } from 'react';
import './App.css';
import { ChevronRight, Zap, Users } from 'lucide-react';
import { shopsData } from './shops.js';

// Firebase imports
import { auth, createUserWithEmailAndPassword, signInWithEmailAndPassword } from './firebase.js';
import { 
  createUserProfile, 
  getUserProfile, 
  addToCartDB,
  getCart,
  clearCart,
  createOrder,
  getUserOrders,
  addToFavorites,
  getFavorites,
  removeFromFavorites,
  addNotification
} from './firebaseUtils.js';
import { onAuthStateChanged } from 'firebase/auth';

const BBPAdvancedEcommerce = () => {
  const [currentPage, setCurrentPage] = useState('landing');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [userDetails, setUserDetails] = useState({
    name: '', email: '', phone: '', password: '',
    address: '', city: '', state: '', course: '', department: '', year: ''
  });
  const [selectedState, setSelectedState] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedCollege, setSelectedCollege] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [cart, setCart] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [priceFilter, setPriceFilter] = useState('all');
  const [sortBy, setSortBy] = useState('popularity');
  const [, setFirebaseError] = useState('');
  const [isProcessingOrder, setIsProcessingOrder] = useState(false);
  const [walletBalance] = useState(5000);
  const [showCart, setShowCart] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [notifications] = useState([
    { id: 1, text: '50% OFF on Electronics - Limited Time!', type: 'deal', time: '5 min ago' },
    { id: 2, text: 'Your order #ORD123457 is out for delivery', type: 'order', time: '1 hour ago' },
    { id: 3, text: 'Price drop alert: Smart Watch Pro now ₹3999', type: 'alert', time: '2 hours ago' }
  ]);
  const [studentDetailsPage, setStudentDetailsPage] = useState(false);
  const [selectedShop, setSelectedShop] = useState(null);

  // ADD COLLEGE-BASED PRODUCTS
  const collegeProducts = {
    'Anna University': [
      { id: 1, name: 'Engineering Notes', price: 299, originalPrice: 499, category: 'Books', store: 'Campus Stationery', image: '📓', rating: 4.5, stock: 50 },
      { id: 2, name: 'Laptop Stand', price: 1299, originalPrice: 1999, category: 'Electronics', store: 'Tech Hub', image: '💻', rating: 4.7, stock: 20 },
      { id: 3, name: 'USB-C Cable', price: 249, originalPrice: 499, category: 'Electronics', store: 'Tech Hub', image: '🔌', rating: 4.5, stock: 100 },
    ],
    'IIT Madras': [
      { id: 4, name: 'Physics Textbook', price: 599, originalPrice: 999, category: 'Books', store: 'Campus Stationery', image: '📚', rating: 4.8, stock: 40 },
      { id: 5, name: 'Smart Watch', price: 3999, originalPrice: 5999, category: 'Electronics', store: 'Tech Hub', image: '⌚', rating: 4.7, stock: 20 },
      { id: 6, name: 'Wireless Earbuds', price: 1299, originalPrice: 2499, category: 'Electronics', store: 'Tech Hub', image: '🎧', rating: 4.6, stock: 35 },
    ],
    'PSG College of Technology': [
      { id: 7, name: 'Mechanical Drawing Set', price: 399, originalPrice: 699, category: 'Stationery', store: 'Campus Stationery', image: '📐', rating: 4.4, stock: 60 },
      { id: 8, name: 'College T-Shirt', price: 499, originalPrice: 899, category: 'Clothing', store: 'Fashion Point', image: '👕', rating: 4.6, stock: 45 },
      { id: 9, name: 'Backpack', price: 1299, originalPrice: 2199, category: 'Accessories', store: 'Fashion Point', image: '🎒', rating: 4.7, stock: 30 },
    ],
  };

  // Get products based on selected college
  const products = collegeProducts[selectedCollege] || [];

  // --- E-COMMERCE ENHANCEMENTS ---
  const [orderHistory, setOrderHistory] = useState([]);
  const [shippingAddress, setShippingAddress] = useState({
    name: userDetails.name || '',
    line1: '',
    city: selectedCity || '',
    state: selectedState || '',
    pincode: '',
    phone: userDetails.phone || ''
  });

  // load saved data once
  React.useEffect(() => {
    // Monitor Firebase Auth state
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setFirebaseUser(user);
        setIsLoggedIn(true);
        
        // Load user profile from Firebase with retry logic
        try {
          console.log('Loading user profile for:', user.uid);
          const profileResult = await getUserProfile(user.uid);
          if (profileResult.success && profileResult.data) {
            const profile = profileResult.data;
            setUserDetails({
              name: profile.name || '',
              email: profile.email || user.email || '',
              phone: profile.phone || '',
              password: '',
              address: profile.address || '',
              city: profile.city || '',
              state: profile.state || '',
              course: profile.course || '',
              department: profile.department || '',
              year: profile.year || ''
            });
            setSelectedState(profile.state || '');
            setSelectedCity(profile.city || '');
            setSelectedCollege(profile.college || null);

            // Restore session: Redirect to home if profile is complete, otherwise profile setup
            if (profile.college) {
              setCurrentPage('home');
            } else {
              setCurrentPage('profile');
            }
          }
        } catch (error) {
          console.error('Error loading user profile:', error);
        }

        // Load cart from Firebase
        try {
          const cartResult = await getCart(user.uid);
          if (cartResult.success && cartResult.data) {
            const cartArray = Object.values(cartResult.data);
            setCart(cartArray);
          }
        } catch (error) {
          console.error('Error loading cart:', error);
        }

        // Load favorites from Firebase
        try {
          const favResult = await getFavorites(user.uid);
          if (favResult.success) {
            setFavorites(favResult.data);
          }
        } catch (error) {
          console.error('Error loading favorites:', error);
        }

        // Load orders from Firebase
        try {
          const ordersResult = await getUserOrders(user.uid);
          if (ordersResult.success) {
            setOrderHistory(ordersResult.data);
          }
        } catch (error) {
          console.error('Error loading orders:', error);
        }

      } else {
        setFirebaseUser(null);
        setIsLoggedIn(false);
        // Load saved local data if not logged in
        try {
          const savedCart = JSON.parse(localStorage.getItem('cc_cart') || '[]');
          const savedFavs = JSON.parse(localStorage.getItem('cc_favs') || '[]');
          const savedOrders = JSON.parse(localStorage.getItem('cc_orders') || '[]');
          const savedAddress = JSON.parse(localStorage.getItem('cc_address') || 'null');
          if (Array.isArray(savedCart)) setCart(savedCart);
          if (Array.isArray(savedFavs)) setFavorites(savedFavs);
          if (Array.isArray(savedOrders)) setOrderHistory(savedOrders);
          if (savedAddress) setShippingAddress(savedAddress);
        } catch (e) {
          console.warn('Failed to load persisted ecommerce data', e);
        }
      }
    });

    return unsubscribe;
  }, []);

  // persist cart, favorites, orders and address
  React.useEffect(() => {
    try {
      localStorage.setItem('cc_cart', JSON.stringify(cart));
      localStorage.setItem('cc_favs', JSON.stringify(favorites));
      localStorage.setItem('cc_orders', JSON.stringify(orderHistory));
      localStorage.setItem('cc_address', JSON.stringify(shippingAddress));
      
      // Sync to Firebase if user is logged in
      if (firebaseUser) {
        // Sync cart
        cart.forEach(item => {
          addToCartDB(firebaseUser.uid, item).catch(err => console.error('Error syncing cart:', err));
        });
      }
    } catch (e) {
      console.warn('Failed to persist ecommerce data', e);
    }
  }, [cart, favorites, orderHistory, shippingAddress, firebaseUser]);

  // cart helpers (handle quantities, stocks)
  const addToCart = async (product, qty = 1, shop = null) => {
    const cartItem = {
      ...product,
      quantity: qty,
      shopId: shop?.id || selectedShop?.id || product.store,
      shopName: shop?.name || selectedShop?.name || product.store,
      shopCategory: shop?.category || selectedShop?.category || product.category
    };

    const existingIndex = cart.findIndex(
      (c) => c.id === product.id && c.shopId === cartItem.shopId
    );

    let updatedCart;
    if (existingIndex > -1) {
      // Update quantity if same product from same shop
      updatedCart = [...cart];
      updatedCart[existingIndex].quantity = Math.min(
        (updatedCart[existingIndex].quantity || 1) + qty,
        updatedCart[existingIndex].stock || 999
      );
    } else {
      // Add new item
      updatedCart = [...cart, cartItem];
    }

    setCart(updatedCart);
    
    // Sync with Firebase if logged in
    if (firebaseUser) {
      try {
        await addToCartDB(firebaseUser.uid, cartItem);
      } catch (error) {
        console.error('Error adding to cart in Firebase:', error);
      }
    }
    
    localStorage.setItem('cc_cart', JSON.stringify(updatedCart));
    alert(`✅ ${product.name} added to cart from ${cartItem.shopName}!`);
    setShowCart(true);
  };

  const calculateTotals = () => {
    const subtotal = cart.reduce((s, i) => s + Number(i.price || 0) * (i.quantity || 1), 0);
    const shipping = subtotal >= 500 ? 0 : cart.length === 0 ? 0 : 49;
    const tax = +(subtotal * 0.18).toFixed(0); // 18% GST (rounded)
    const total = subtotal + shipping + tax;
    return { subtotal, shipping, tax, total };
  };

  const updateCartQuantity = (itemId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(itemId);
      return;
    }
    const updatedCart = cart.map(item => {
      if (item.id === itemId) {
        return { ...item, quantity: Math.min(newQuantity, item.stock || 999) };
      }
      return item;
    });
    setCart(updatedCart);
    localStorage.setItem('cc_cart', JSON.stringify(updatedCart));
  };

  const removeFromCart = (itemId) => {
    const updatedCart = cart.filter(item => item.id !== itemId);
    setCart(updatedCart);
    localStorage.setItem('cc_cart', JSON.stringify(updatedCart));
    alert('Item removed from cart');
  };

  const startCheckout = async () => {
    if (cart.length === 0) {
      alert('Your cart is empty!');
      return;
    }

    if (!firebaseUser) {
      alert('Please login to place an order');
      return;
    }

    setIsProcessingOrder(true);

    try {
      const { total } = calculateTotals();
      
      // Create order in Firebase
      const orderData = {
        items: cart,
        total,
        shippingAddress,
        status: 'pending',
        timestamp: new Date().toISOString()
      };

      const result = await createOrder(firebaseUser.uid, orderData);
      
      if (result.success) {
        // Clear cart
        await clearCart(firebaseUser.uid);
        setCart([]);
        localStorage.removeItem('cc_cart');
        
        // Add order to history
        const newOrder = {
          id: result.orderId,
          ...orderData
        };
        setOrderHistory([newOrder, ...orderHistory]);
        
        // Add notification
        await addNotification(firebaseUser.uid, {
          text: `Order #${result.orderId} placed successfully!`,
          type: 'order',
          timestamp: new Date().toISOString()
        });
        
        alert('✅ Order placed successfully!');
        setShowCart(false);
        setCurrentPage('orders');
      } else {
        alert('Failed to place order: ' + result.error);
      }
    } catch (error) {
      console.error('Checkout error:', error);
      alert('Error placing order: ' + error.message);
    } finally {
      setIsProcessingOrder(false);
    }
  };

  // --- end e-commerce enhancements ---

  const states = [
    'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat',
    'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh',
    'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
    'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh',
    'Uttarakhand', 'West Bengal', 'Andaman and Nicobar Islands', 'Chandigarh',
    'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Jammu and Kashmir',
    'Ladakh', 'Lakshadweep', 'Puducherry'
  ];

 const citiesByState = {
  'Tamil Nadu': [
    'Chennai','Coimbatore','Madurai','Trichy','Salem','Tirunelveli','Erode','Vellore',
    'Tiruppur','Thanjavur','Karur','Dindigul','Kanchipuram','Nagercoil','Sivakasi',
    'Pudukkottai','Cuddalore','Nagapattinam','Thoothukudi','Dharmapuri'
  ],

  'Karnataka': [
    'Bangalore','Mysore','Mangalore','Hubli','Belagavi','Kalaburagi','Udupi','Davanagere',
    'Shivamogga','Tumkur','Hassan','Bagalkot','Karwar','Chitradurga','Raichur',
    'Kolar','Bidar','Hospet','Gokarna','Madikeri'
  ],

  'Kerala': [
    'Kochi','Trivandrum','Kozhikode','Thrissur','Alappuzha','Kannur','Palakkad','Kollam',
    'Malappuram','Kottayam','Pathanamthitta','Idukki','Ernakulam','Kasargod','Muvattupuzha',
    'Neyyattinkara','Thalassery','Ponnani','Wayanad','Varkala'
  ],

  'Maharashtra': [
    'Mumbai','Pune','Nagpur','Nashik','Thane','Aurangabad','Kolhapur','Solapur',
    'Satara','Sangli','Jalgaon','Amravati','Akola','Latur','Ratnagiri',
    'Beed','Wardha','Chandrapur','Dhule','Bhandara'
  ],

  'Delhi': [
    'New Delhi','South Delhi','North Delhi','East Delhi','West Delhi','Dwarka','Rohini','Karol Bagh',
    'Connaught Place','Saket','Vasant Kunj','Chanakyapuri','Janakpuri','Lajpat Nagar','Pitampura',
    'Mayur Vihar','Greater Kailash','Shahdara','Okhla','Hauz Khas'
  ],

  'Andhra Pradesh': [
    'Vijayawada','Visakhapatnam','Guntur','Nellore','Tirupati','Kakinada','Rajahmundry','Anantapur',
    'Ongole','Kadapa','Srikakulam','Chittoor','Eluru','Machilipatnam','Kurnool',
    'Vizianagaram','Tenali','Hindupur','Nandyal','Bhimavaram'
  ],

  'Telangana': [
    'Hyderabad','Warangal','Karimnagar','Nizamabad','Khammam','Siddipet','Mahbubnagar','Adilabad',
    'Nalgonda','Ramagundam','Miryalaguda','Jagtial','Mancherial','Suryapet','Vikarabad',
    'Kamareddy','Medak','Kothagudem','Bodhan','Zaheerabad'
  ],

  'Uttar Pradesh': [
    'Lucknow','Kanpur','Varanasi','Agra','Noida','Ghaziabad','Meerut','Allahabad',
    'Gorakhpur','Bareilly','Aligarh','Moradabad','Jhansi','Mathura','Ayodhya',
    'Firozabad','Shahjahanpur','Sultanpur','Basti','Etawah'
  ],

  'Gujarat': [
    'Ahmedabad','Surat','Vadodara','Rajkot','Gandhinagar','Bhavnagar','Jamnagar','Junagadh',
    'Anand','Navsari','Bharuch','Mehsana','Morbi','Patan','Porbandar',
    'Surendranagar','Godhra','Valsad','Amreli','Dahod'
  ],

  'Rajasthan': [
    'Jaipur','Jodhpur','Udaipur','Kota','Ajmer','Bikaner','Alwar','Bharatpur',
    'Sikar','Pali','Tonk','Chittorgarh','Bhilwara','Barmer','Sri Ganganagar',
    'Jaisalmer','Dungarpur','Nagaur','Hanumangarh','Sawai Madhopur'
  ],

  'West Bengal': [
    'Kolkata','Howrah','Durgapur','Siliguri','Asansol','Kharagpur','Haldia','Bardhaman',
    'Malda','Berhampore','Cooch Behar','Jalpaiguri','Midnapore','Bankura','Darjeeling',
    'Purulia','Krishnanagar','Barasat','Bongaon','Bolpur'
  ],

  'Punjab': [
    'Amritsar','Ludhiana','Jalandhar','Patiala','Mohali','Bathinda','Hoshiarpur','Moga',
    'Firozpur','Sangrur','Phagwara','Malerkotla','Pathankot','Kapurthala','Barnala',
    'Gurdaspur','Abohar','Faridkot','Muktsar','Rupnagar'
  ],

  'Haryana': [
    'Gurugram','Faridabad','Panipat','Hisar','Karnal','Ambala','Sirsa','Rohtak',
    'Bhiwani','Yamunanagar','Rewari','Bahadurgarh','Palwal','Jhajjar','Fatehabad',
    'Jind','Kaithal','Kurukshetra','Sonipat','Mahendragarh'
  ],

  'Bihar': [
    'Patna','Gaya','Bhagalpur','Muzaffarpur','Darbhanga','Purnea','Arrah','Begusarai',
    'Katihar','Sasaram','Chapra','Hajipur','Sitamarhi','Munger','Bettiah',
    'Motihari','Nawada','Kishanganj','Samastipur','Sheikhpura'
  ],

  'Madhya Pradesh': [
    'Bhopal','Indore','Jabalpur','Gwalior','Ujjain','Sagar','Rewa','Ratlam',
    'Satna','Khandwa','Dewas','Chhindwara','Bhind','Shivpuri','Hoshangabad',
    'Neemuch','Vidisha','Sehore','Itarsi','Betul'
  ],

  'Odisha': [
    'Bhubaneswar','Cuttack','Rourkela','Berhampur','Puri','Sambalpur','Balasore','Baripada',
    'Jeypore','Jharsuguda','Bargarh','Angul','Kendrapara','Bhadrak','Rayagada',
    'Phulbani','Paradip','Nayagarh','Koraput','Dhenkanal'
  ],

  'Jharkhand': [
    'Ranchi','Jamshedpur','Dhanbad','Hazaribagh','Bokaro','Giridih','Deoghar','Ramgarh',
    'Chaibasa','Phusro','Medininagar','Gumia','Ghatshila','Latehar','Simdega',
    'Lohardaga','Pakur','Sahebganj','Khunti','Madhupur'
  ],

  'Assam': [
    'Guwahati','Dibrugarh','Silchar','Jorhat','Tezpur','Tinsukia','Nagaon','Goalpara',
    'Barpeta','Karimganj','Sivasagar','Dhemaji','Lakhimpur','Hailakandi','Morigaon',
    'Golaghat','Bongaigaon','Cachar','Dhubri','Udalguri'
  ],

  'Chhattisgarh': [
    'Raipur','Bhilai','Bilaspur','Korba','Durg','Raigarh','Jagdalpur','Ambikapur',
    'Mahasamund','Rajnandgaon','Kanker','Dhamtari','Balod','Sukma','Kawardha',
    'Jashpur','Surajpur','Bijapur','Bemetara','Bhatapara'
  ],

  'Uttarakhand': [
    'Dehradun','Haridwar','Rishikesh','Haldwani','Nainital','Kashipur','Rudrapur','Roorkee',
    'Almora','Pithoragarh','Mussoorie','Tehri','Chamoli','Bageshwar','Uttarkashi',
    'Srinagar Garhwal','Kotdwar','Lansdowne','Pantnagar','Joshimath'
  ],

  'Himachal Pradesh': [
    'Shimla','Manali','Dharamshala','Solan','Mandi','Kullu','Bilaspur','Una',
    'Hamirpur','Chamba','Palampur','Kangra','Nahan','Dalhousie','Kinnaur',
    'Joginder Nagar','Poanta Sahib','Nurpur','Rampur Bushahr','Sundernagar'
  ],

  'Goa': [
    'Panaji','Margao','Vasco da Gama','Mapusa','Ponda','Bicholim','Canacona','Curchorem',
    'Sanguem','Quepem','Cuncolim','Sanquelim','Aldona','Calangute','Colva',
    'Candolim','Arambol','Anjuna','Pernem','Mormugao'
  ],

  'Puducherry': [
    'Puducherry','Karaikal','Mahe','Yanam','Villiyanur','Ozhukarai','Nellithope','Ariyankuppam',
    'Lawspet','Reddiarpalayam','Kottakuppam','Kalapet','Bahour','Muthialpet','Saram',
    'Mudaliarpet','Kurumbapet','Thavalakuppam','Nonankuppam','Embalam'
  ],

  'Jammu and Kashmir': [
    'Srinagar','Jammu','Anantnag','Baramulla','Kupwara','Pulwama','Kathua','Sopore',
    'Udhampur','Ganderbal','Kulgam','Budgam','Poonch','Bandipora','Rajouri',
    'Handwara','Reasi','Shopian','Doda','Leh'
  ],

  'Tripura': [
    'Agartala','Dharmanagar','Kailashahar','Belonia','Udaipur','Ambassa','Khowai','Bishalgarh',
    'Sonamura','Teliamura','Jogendranagar','Mohanpur','Ranir Bazar','Jirania','Panisagar',
    'Kumarghat','Sabroom','Melaghar','Santirbazar','Bagafa'
  ],

  'Meghalaya': [
    'Shillong','Tura','Jowai','Baghmara','Nongpoh','Mairang','Nongstoin','Khliehriat',
    'Resubelpara','Williamnagar','Boko','Balat','Smit','Sohra','Mawkyrwat',
    'Umiam','Pynursla','Mendipathar','Amjong','Mawlai'
  ],

  'Manipur': [
    'Imphal','Churachandpur','Thoubal','Bishnupur','Ukhrul','Senapati','Tamenglong','Chandel',
    'Moreh','Kakching','Jiribam','Noney','Lamlai','Lilong','Keirao',
    'Nambol','Mayang Imphal','Moijing','Oinam','Sagolband'
  ],

  'Nagaland': [
    'Kohima','Dimapur','Mokokchung','Tuensang','Wokha','Zunheboto','Mon','Peren',
    'Phek','Kiphire','Tseminyu','Chumukedima','Medziphema','Jalukie','Changtongya',
    'Aghunato','Pfutsero','Longleng','Noklak','Botsa'
  ],

  'Arunachal Pradesh': [
    'Itanagar','Naharlagun','Tawang','Bomdila','Ziro','Aalo','Pasighat','Tezu',
    'Namsai','Changlang','Longding','Yingkiong','Hawai','Khonsa','Daporijo',
    'Roing','Koloriang','Mechuka','Seppa','Tuting'
  ],

  'Sikkim': [
    'Gangtok','Namchi','Gyalshing','Mangan','Rangpo','Pelling','Jorethang','Singtam',
    'Yuksom','Legship','Soreng','Chungthang','Ravangla','Lachung','Lachen',
    'Pakong','Namthang','Hee Bermiok','Tathangchen','Upper Dzongu'
  ]
};


  const collegesByCity = {

  // ======================================
  // TAMIL NADU
  // ======================================

  'Chennai': [
    'Anna University',
    'IIT Madras',
    'Loyola College',
    'SRM Institute of Science and Technology',
    'VIT Chennai',
    'SSN College of Engineering',
    'Presidency College',
    'Madras Christian College (MCC)',
    'Ethiraj College for Women',
    'Stella Maris College',
    'Sathyabama University',
    'Hindustan Institute of Technology',
    'Velammal Engineering College',
    'Jeppiaar Engineering College',
    'Panimalar Engineering College',
    'DG Vaishnav College',
    'Meenakshi Engineering College',
    'Saveetha Engineering College',
    'Tagore Engineering College',
    'New College Chennai'
  ],

  'Coimbatore': [
    'PSG College of Technology',
    'Coimbatore Institute of Technology (CIT)',
    'Amrita Vishwa Vidyapeetham',
    'Government College of Technology (GCT)',
    'Kumaraguru College of Technology',
    'Sri Krishna College of Engineering',
    'Karunya Institute of Technology',
    'SNS College of Technology',
    'Rathinam Group of Institutions',
    'Dr. NGP Institute of Technology',
    'Hindusthan College of Engineering',
    'KG College of Arts and Science',
    'PSG College of Arts & Science',
    'Sri Ramakrishna Engineering College',
    'VLB Janakiammal College',
    'Park College of Engineering',
    'Kalaignar Karunanidhi Institute',
    'Nehru Institute of Technology',
    'Tamil Nadu Agricultural University',
    'Avinashilingam University'
  ],

  // ======================================
  // KARNATAKA
  // ======================================

  'Bangalore': [
    'Indian Institute of Science (IISc)',
    'IIM Bangalore',
    'Christ University',
    'RV College of Engineering',
    'BMS College of Engineering',
    'PES University',
    'MS Ramaiah Institute of Technology',
    'Dayananda Sagar College of Engineering',
    'Jain University',
    'Alliance University',
    'Reva University',
    'New Horizon College of Engineering',
    'Acharya Institute of Technology',
    'East Point College of Engineering',
    'Presidency University Bangalore',
    'CMR Institute of Technology',
    'HKBK College of Engineering',
    'Oxford College of Engineering',
    'Nitte Meenakshi Institute',
    'Garden City University'
  ],

  // ======================================
  // MAHARASHTRA
  // ======================================

  'Mumbai': [
    'IIT Bombay',
    'University of Mumbai',
    'St. Xavier’s College',
    'Narsee Monjee Institute (NMIMS)',
    'KJ Somaiya College',
    'VJTI',
    'SP Jain Institute',
    'Thakur College of Engineering',
    'HR College of Commerce',
    'Wilson College',
    'RA Podar College',
    'Sophia College',
    'Bhavan’s College',
    'Don Bosco Institute of Tech',
    'Rizvi College',
    'MET Institute',
    'SIES College',
    'Ruia College',
    'Tolani College',
    'Jai Hind College'
  ],

  'Pune': [
    'Savitribai Phule Pune University',
    'COEP',
    'Symbiosis International University',
    'MIT-WPU',
    'Bharati Vidyapeeth',
    'Fergusson College',
    'DY Patil College',
    'VIT Pune',
    'Sinhgad College of Engineering',
    'AISSMS College of Engineering',
    'Pimpri Chinchwad College (PCCOE)',
    'Indira College',
    'Trinity College of Engineering',
    'Maharashtra Institute of Tech',
    'SKNCOE',
    'ISB&M',
    'SPPU Affiliated Colleges',
    'Rajiv Gandhi Business School',
    'Modern College Pune',
    'Tilak Maharashtra Vidyapeeth'
  ],

  // ======================================
  // DELHI NCR
  // ======================================

  'Delhi': [
    'Delhi University (DU)',
    'IIT Delhi',
    'DTU',
    'NSUT',
    'Jamia Millia Islamia',
    'IP University',
    'St. Stephen’s College',
    'SRCC',
    'Hansraj College',
    'Hindu College',
    'Miranda House',
    'Ramjas College',
    'Lady Shri Ram College',
    'Maharaja Agrasen Institute of Tech',
    'Bhagat Singh College',
    'Apeejay School of Management',
    'Ambedkar University Delhi',
    'Zakir Husain College',
    'Deshbandhu College',
    'IGNOU Delhi'
  ],

  // ======================================
  // TELANGANA
  // ======================================

  'Hyderabad': [
    'Osmania University',
    'University of Hyderabad',
    'IIIT Hyderabad',
    'JNTU Hyderabad',
    'NIFT Hyderabad',
    'BITS Pilani Hyderabad',
    'St. Francis College',
    'Aurora’s Degree College',
    'Vardhaman College of Engineering',
    'CBIT',
    'MGIT',
    'ICFAI University',
    'Gitam Hyderabad',
    'Anurag University',
    'VNR VJIET',
    'Muffakham Jah College',
    'Shadan College',
    'Malla Reddy Engineering College',
    'Deccan College',
    'Narayana Engineering College'
  ],

  // ======================================
  // WEST BENGAL
  // ======================================

  'Kolkata': [
    'Jadavpur University',
    'IIT Kharagpur (Nearby)',
    'St. Xavier’s College Kolkata',
    'Presidency University',
    'IEM Kolkata',
    'Heritage Institute of Technology',
    'Techno India University',
    'Adamas University',
    'Sister Nivedita University',
    'JIS College of Engineering',
    'B.P. Poddar Institute',
    'Amity Kolkata',
    'NSHM Knowledge Campus',
    'Ashutosh College',
    'Bethune College',
    'Ramakrishna Mission Vidyamandira',
    'Guru Nanak Institute of Tech',
    'Future Institute',
    'Calcutta University',
    'Brainware University'
  ],

  // ======================================
  // GUJARAT
  // ======================================

  'Ahmedabad': [
    'IIM Ahmedabad',
    'Ahmedabad University',
    'Nirma University',
    'CEPT University',
    'LD Engineering College',
    'Gujarat University',
    'DAIICT (Gandhinagar)',
    'Pandit Deendayal Energy University',
    'Silver Oak University',
    'GLS University',
    'Amity University Ahmedabad',
    'Rai University',
    'SAL Engineering College',
    'Vishwakarma Government Engineering College',
    'GIT Gandhinagar',
    'Marwadi University',
    'Asia Pacific Institute',
    'LJ University',
    'Anant National University',
    'St. Xavier’s College Ahmedabad'
  ],

  // ======================================
  // RAJASTHAN
  // ======================================

  'Jaipur': [
    'University of Rajasthan',
    'JECRC University',
    'Manipal University Jaipur',
    'MNIT Jaipur',
    'Poornima University',
    'Amity University Rajasthan',
    'Jaipur National University',
    'ICFAI University Jaipur',
    'Vivekananda Global University',
    'SKIT Jaipur',
    'Arya College of Engineering',
    'NIMS University',
    'Maharishi Arvind College',
    'St. Xavier’s Jaipur',
    'Rawat College',
    'Maharaja College Jaipur',
    'Apex University',
    'Jagannath University',
    'Subodh College',
    'Suresh Gyan Vihar University'
  ]

};

 
  // minimal shopsData used by the shopping page — extend as needed
 

  // ENHANCED LANDING PAGE
  if (currentPage === 'landing') {
    return (
      <div className="min-h-screen bg-[#111111] text-white overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-[#F1C40F] opacity-10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-[#F1C40F] opacity-10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        </div>

        {/* Navigation Header */}
        <nav className="relative z-10 flex justify-between items-center p-6 max-w-7xl mx-auto">
          <div className="text-4xl font-black text-[#FFFFFF]">🛍️ CONNECT 360</div>
          <div className="flex gap-4">
            <button
              onClick={() => setCurrentPage('login')}
              className="px-6 py-2 bg-[#F1C40F] text-[#111111] rounded-lg font-bold hover:bg-yellow-400 transition-all"
            >
              Login
            </button>
            <button
              onClick={() => setCurrentPage('signup')}
              className="px-6 py-2 bg-transparent border-2 border-[#F1C40F] text-[#F1C40F] rounded-lg font-bold hover:bg-[#F1C40F] hover:text-[#111111] transition-all"
            >
              Sign Up
            </button>
          </div>
        </nav>

        {/* Hero Section */}
        <div className="relative z-10 min-h-[600px] flex flex-col items-center justify-center px-4 py-20 text-center">
          <div className="space-y-8 max-w-4xl">
            <div className="animate-bounce">
              <div className="text-9xl drop-shadow-2xl">🛍️</div>
            </div>

            <h1 className="text-6xl md:text-8xl font-black text-[#FFFFFF] drop-shadow-2xl leading-tight">
              CONNECT 360
            </h1>

            <p className="text-3xl md:text-4xl text-[#FFFFFF] font-bold drop-shadow-lg">
              Your Ultimate Student Marketplace
            </p>

            <p className="text-xl md:text-2xl text-gray-300 font-semibold drop-shadow-md">
              Shop Smart. Save Big. Support Local Stores.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col md:flex-row gap-6 justify-center pt-8">
              <button
                onClick={() => setCurrentPage('login')}
                className="group px-12 py-5 bg-[#F1C40F] text-[#111111] rounded-2xl font-black text-2xl shadow-2xl hover:shadow-3xl transition-all transform hover:scale-110 flex items-center justify-center gap-3 hover:gap-5"
              >
                <Zap size={32} />
                START SHOPPING
                <ChevronRight size={32} className="group-hover:translate-x-2 transition-transform" />
              </button>

              <button
                onClick={() => setCurrentPage('signup')}
                className="group px-12 py-5 bg-transparent border-4 border-[#F1C40F] text-[#F1C40F] rounded-2xl font-black text-2xl hover:bg-[#F1C40F] hover:text-[#111111] transition-all transform hover:scale-110 flex items-center justify-center gap-3"
              >
                <Users size={32} />
                CREATE ACCOUNT
              </button>
            </div>

            {/* Scroll Indicator */}
            <div className="animate-bounce text-[#F1C40F] text-3xl pt-8">↓</div>
          </div>
        </div>

        {/* Features Section */}
        <div className="relative z-10 py-20 px-4 bg-black/20">
          <div className="max-w-7xl mx-auto ">
            <h2 className="text-5xl font-black text-white text-center mb-16 drop-shadow-lg">Why Choose CONNECT 360?</h2>

            <div className="grid md:grid-cols-3 gap-8">
              {[

                {
                  icon: '💰',
                  title: 'Best Student Deals',
                  desc: 'Exclusive discounts up to 70% OFF for students'
                },
                {
                  icon: '🏪',
                  title: 'Local Store Support',
                  desc: 'Support your college town shops and businesses'
                },
                {
                  icon: '⚡',
                  title: 'Super Fast Delivery',
                  desc: 'Get orders delivered within 2 hours to your college'
                }
              ].map((feature, idx) => (
                <div
                  key={idx}
                  className="bg-[#1a1a1a] border-2 border-[#F1C40F] rounded-3xl p-8 shadow-2xl hover:shadow-yellow-500/20 transition-all transform hover:scale-105"
                >
                  <div className="text-7xl mb-4 ">{feature.icon}</div>
                  <h3 className="text-2xl font-black text-[#F1C40F] mb-3">{feature.title}</h3>
                  <p className="text-white font-semibold text-lg ">{feature.desc}</p>
                </div>
              ))}

            </div>
          </div>
        </div>

        {/* How It Works Section */}
        <div className="relative z-10 py-20 px-4">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-5xl font-black text-white text-center mb-16 drop-shadow-lg">How It Works</h2>

            <div className="grid md:grid-cols-5 gap-4 mb-12">
              {[

                { step: '1', label: 'Sign Up', icon: '📝', desc: 'Create your account' },
                { step: '', label: '', icon: '', desc: '' },
                { step: '2', label: 'Select Location', icon: '📍', desc: 'Choose college' },
                { step: '', label: '', icon: '', desc: '' },
                { step: '3', label: 'Browse & Shop', icon: '🛒', desc: 'Find products' },
                { step: '', label: '', icon: '', desc: '' },
                { step: '4', label: 'view', icon: '💳', desc: 'Pay securely' },
                { step: '', label: '', icon: '', desc: '' },
                { step: '5', label: 'maps and contact', icon: '🚚', desc: 'Get it fast' }
              ].map((item, idx) => (
                item.step === '' ? (
                  <div key={idx} className="flex items-center justify-center">
                    <div className="text-4xl text-[#F1C40F] font-bold">→</div>
                  </div>
                ) : (
                  <div
                    key={idx}
                    className="bg-[#1a1a1a] backdrop-blur-md rounded-2xl p-6 border-2 border-gray-700 hover:border-[#F1C40F] transition-all text-center"
                  >
                    <div className="text-5xl mb-3">{item.icon}</div>
                    <div className="text-lg font-black text-[#F1C40F]">{item.label}</div>
                    <p className="text-sm text-gray-300 mt-2">{item.desc}</p>
                  </div>
                )
              ))}

            </div>
          </div>
        </div>

        {/* Statistics Section */}
        <div className="relative z-10 py-20 px-4 bg-black/20">
          <div className="max-w-7xl mx-auto">
            <div className="grid md:grid-cols-4 gap-8">
              {[

                { number: '500+', label: 'Local Stores', icon: '🏪' },
                { number: '2000+', label: 'Products', icon: '📦' },
                { number: '50+', label: 'Cities', icon: '🌍' },
                { number: '4.8★', label: 'Rating', icon: '⭐' }
              ].map((stat, idx) => (
                <div
                  key={idx}
                  className="bg-[#1a1a1a] backdrop-blur-md rounded-2xl p-8 border-2 border-gray-700 text-center hover:border-[#F1C40F] transition-all transform hover:scale-105"
                >
                  <div className="text-6xl mb-3">{stat.icon}</div>
                  <div className="text-5xl font-black text-[#F1C40F] mb-2">{stat.number}</div>
                  <p className="text-xl font-bold text-white ">{stat.label}</p>
                </div>
              ))}

            </div>
          </div>
        </div>

       
        
        {/* Call to Action Footer */}
        <div className="relative z-10 py-20 px-4 text-center">
          <div className="bg-[#1a1a1a] backdrop-blur-md rounded-3xl p-12 border-2 border-gray-700 max-w-2xl mx-auto">
            <h2 className="text-4xl font-black text-white mb-6">Ready to Start Shopping?</h2>
            <p className="text-xl text-gray-300 mb-8">Join thousands of students already shopping smarter with CONNECT 360</p>
            <button
              onClick={() => setCurrentPage('signup')}
              className="px-12 py-5 bg-[#F1C40F] text-[#111111] rounded-2xl font-black text-xl hover:bg-yellow-400 transition-all transform hover:scale-110 shadow-2xl"
            >
              CREATE YOUR ACCOUNT NOW 🚀
            </button>
          </div>

          {/* Footer */}
          <div className="mt-20 text-white text-center space-y-4 ">
            <p className="text-lg drop-shadow-lg ">Made with ❤️ for College Students</p>
            <p className="text-sm text-gray-400">© 2025 CONNECT 360 - Ultimate Student Marketplace | Coimbatore Based</p>
            <div className="flex justify-center gap-6 text-2xl">
              <span>🏪</span>
              <span>🎓</span>
              <span>💰</span>
              <span>🚚</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // LOGIN PAGE
  if (currentPage === 'login' && !isLoggedIn) {
    return (
      <div className="min-h-screen bg-[#111111] flex items-center justify-center p-4">
        <div className="bg-[#FFFFFF] rounded-3xl shadow-2xl p-8 max-w-md w-full">
          <h1 className="text-4xl font-black text-center text-[#111111] mb-8">🔐 LOGIN</h1>
          <div className="space-y-4">
            <input
              type="email"
              placeholder="Email"
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[#F1C40F]"
              onChange={(e) => setUserDetails({ ...userDetails, email: e.target.value })}
            />
            <input
              type="password"
              placeholder="Password"
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[#F1C40F]"
              onChange={(e) => setUserDetails({ ...userDetails, password: e.target.value })}
            />
            <button
              onClick={async () => {
                console.log('Login button clicked');
                console.log('Email:', userDetails.email);
                console.log('Password exists:', !!userDetails.password);
                
                if (!userDetails.email || !userDetails.password) {
                  alert('⚠️ Please enter both email and password');
                  return;
                }
                
                try {
                  if (!auth) {
                    console.error('Firebase auth not initialized');
                    alert('❌ Firebase is not initialized. Please check your configuration.');
                    return;
                  }
                  
                  console.log('Attempting Firebase login...');
                  const result = await signInWithEmailAndPassword(auth, userDetails.email, userDetails.password);
                  console.log('Login successful:', result.user.uid);
                  
                  setFirebaseUser(result.user);
                  setIsLoggedIn(true);
                  
                  // Check if profile exists to determine next page
                  console.log('Loading user profile...');
                  const profileResult = await getUserProfile(result.user.uid);
                  
                  if (profileResult.success && profileResult.data && profileResult.data.college) {
                    console.log('Profile found, redirecting to home');
                    setCurrentPage('home');
                  } else {
                    console.log('Profile incomplete, redirecting to profile setup');
                    setCurrentPage('profile');
                  }
                } catch (error) {
                  console.error('Login error:', error);
                  console.error('Error code:', error.code);
                  console.error('Error message:', error.message);
                  setFirebaseError(error.message);
                  
                  // More user-friendly error messages
                  if (error.code === 'auth/user-not-found') {
                    alert('❌ No account found with this email. Please sign up first.');
                  } else if (error.code === 'auth/wrong-password') {
                    alert('❌ Incorrect password. Please try again.');
                  } else if (error.code === 'auth/invalid-email') {
                    alert('❌ Invalid email address format.');
                  } else if (error.code === 'auth/network-request-failed') {
                    alert('❌ Network error. Please check your internet connection.');
                  } else {
                    alert('❌ Login failed: ' + error.message);
                  }
                }
              }}
              className="w-full bg-[#111111] text-white py-3 rounded-lg font-black text-lg hover:bg-black transition-all"
            >
              LOGIN
            </button>
            <button
              onClick={() => setCurrentPage('signup')}
              className="w-full bg-[#F1C40F] text-[#111111] py-3 rounded-lg font-black text-lg hover:bg-yellow-400 transition-all"
            >
              CREATE ACCOUNT
            </button>
            <button
              onClick={() => setCurrentPage('landing')}
              className="w-full bg-gray-200 text-gray-700 py-3 rounded-lg font-black text-lg hover:bg-gray-300 transition-all"
            >
              ← BACK TO HOME
            </button>
          </div>
        </div>
      </div>
    );
  }

  // SIGNUP PAGE
  if (currentPage === 'signup' && !isLoggedIn) {
    return (
      <div className="min-h-screen bg-[#111111] flex items-center justify-center p-4">
        <div className="bg-[#FFFFFF] rounded-3xl shadow-2xl p-8 max-w-md w-full max-h-[90vh] overflow-y-auto">
          <h1 className="text-4xl font-black text-center text-[#111111] mb-8">📝 SIGN UP</h1>
          <div className="space-y-4">
            <input
              type="text"
              placeholder="Full Name"
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[#F1C40F]"
              onChange={(e) => setUserDetails({ ...userDetails, name: e.target.value })}
            />
            <input
              type="email"
              placeholder="Email"
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[#F1C40F]"
              onChange={(e) => setUserDetails({ ...userDetails, email: e.target.value })}
            />
            <input
              type="tel"
              placeholder="Phone"
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[#F1C40F]"
              onChange={(e) => setUserDetails({ ...userDetails, phone: e.target.value })}
            />
            <input
              type="password"
              placeholder="Password"
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[#F1C40F]"
              onChange={(e) => setUserDetails({ ...userDetails, password: e.target.value })}
            />
            <button
              onClick={async () => {
                if (userDetails.name && userDetails.email && userDetails.phone && userDetails.password) {
                  try {
                    if (!auth) {
                      alert('❌ Firebase is not initialized. Please check your environment variables.');
                      return;
                    }
                    // Create Firebase user
                    const result = await createUserWithEmailAndPassword(auth, userDetails.email, userDetails.password);
                    const newUser = result.user;
                    
                    // Create user profile in Firebase RTDB
                    await createUserProfile(newUser.uid, {
                      name: userDetails.name,
                      email: userDetails.email,
                      phone: userDetails.phone,
                      address: '',
                      city: '',
                      state: '',
                      course: '',
                      department: '',
                      year: '',
                      college: ''
                    });
                    
                    // Update state and navigate
                    setFirebaseUser(newUser);
                    setIsLoggedIn(true);
                    setCurrentPage('profile');
                  } catch (error) {
                    setFirebaseError(error.message);
                    alert('Signup failed: ' + error.message);
                  }
                } else {
                  alert('Please fill all required fields');
                }
              }}
              className="w-full bg-[#F1C40F] text-[#111111] py-3 rounded-lg font-black text-lg hover:bg-yellow-400 transition-all"
            >
              CREATE ACCOUNT
            </button>
            <button
              onClick={() => setCurrentPage('login')}
              className="w-full bg-[#111111] text-white py-3 rounded-lg font-black text-lg hover:bg-black transition-all"
            >
              ALREADY HAVE ACCOUNT?
            </button>
            <button
              onClick={() => setCurrentPage('landing')}
              className="w-full bg-gray-200 text-gray-700 py-3 rounded-lg font-black text-lg hover:bg-gray-300 transition-all"
            >
              ← BACK TO HOME
            </button>
          </div>
        </div>
      </div>
    );
  }

  // STUDENT PROFILE PAGE - ENHANCED WITH DETAILS
  if (currentPage === 'profile' && isLoggedIn) {
    return (
      <div className="min-h-screen bg-[#111111] p-4">
        <div className="max-w-4xl mx-auto bg-white rounded-3xl shadow-2xl p-8 mt-8">
          {/* Profile Header */}
          <div className="text-center mb-8">
            <div className="text-7xl mb-4">👤</div>
            <h1 className="text-4xl font-black text-[#111111] mb-2">STUDENT PROFILE</h1>
            <p className="text-gray-700 font-semibold">Complete your academic details</p>
          </div>

          {/* User Info Display */}
          {userDetails.name && (
            <div className="bg-yellow-50 rounded-2xl p-6 mb-8 border-2 border-[#F1C40F]">
              <h2 className="text-2xl font-black text-[#111111] mb-4">👋 Welcome, {userDetails.name}!</h2>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="bg-white rounded-lg p-4">
                  <p className="text-gray-700 font-semibold mb-1">📧 Email</p>
                  <p className="text-lg font-black text-[#111111]">{userDetails.email}</p>
                </div>
                <div className="bg-white rounded-lg p-4">
                  <p className="text-gray-700 font-semibold mb-1">📞 Phone</p>
                  <p className="text-lg font-black text-[#111111]">{userDetails.phone}</p>
                </div>
              </div>
            </div>
          )}

          {/* Academic Details Form */}
          <div className="space-y-6">
            <div>
              <label className="block text-[#111111] font-black text-lg mb-3">📚 Course</label>
              <input
                type="text"
                placeholder="e.g., Bachelor of Technology (B.Tech)"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[#F1C40F] font-semibold"
                value={userDetails.course}
                onChange={(e) => setUserDetails({ ...userDetails, course: e.target.value })}
              />
              <p className="text-gray-700 text-sm mt-1">Enter your course name </p>
            </div>

            <div>
              <label className="block text-[#111111] font-black text-lg mb-3">🏢 Department</label>
              <select
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[#F1C40F] font-semibold"
                value={userDetails.department}
                onChange={(e) => setUserDetails({ ...userDetails, department: e.target.value })}
              >
                <option value="">Select Department</option>
                <option value="Computer Science & Engineering">Computer Science & Engineering</option>
                <option value="Mechanical Engineering">Mechanical Engineering</option>
                <option value="Electrical Engineering">Electrical Engineering</option>
                <option value="Civil Engineering">Civil Engineering</option>
                <option value="Electronics Engineering">Electronics Engineering</option>
                <option value="Information Technology">Information Technology</option>
                <option value="Biotechnology">Biotechnology</option>
                <option value="Chemical Engineering">Chemical Engineering</option>
                <option value="Aeronautical Engineering">Aeronautical Engineering</option>
                <option value="Business Administration">Business Administration</option>
                <option value="Science">Science</option>
                <option value="Commerce">Commerce</option>
                <option value="Arts">Arts</option>
                <option value="Medicine">Medicine</option>
                <option value="Law">Law</option>
              </select>
              <p className="text-gray-700 text-sm mt-1">Choose your department or field of study</p>
            </div>

            <div>
              <label className="block text-[#111111] font-black text-lg mb-3">📅 Year of Study</label>
              <select
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[#F1C40F] font-semibold"
                value={userDetails.year}
                onChange={(e) => setUserDetails({ ...userDetails, year: e.target.value })}
              >
                <option value="">Select Year</option>
                <option value="1st Year">1st Year</option>
                <option value="2nd Year">2nd Year</option>
                <option value="3rd Year">3rd Year</option>
                <option value="4th Year">4th Year</option>
                <option value="5th Year">5th Year</option>
                <option value="Post Graduate">Post Graduate</option>
                <option value="Diploma">Diploma</option>
                <option value="Other">Other</option>
              </select>
              <p className="text-gray-700 text-sm mt-1">Select your current academic year</p>
            </div>

            {/* Student Details Summary */}
            {userDetails.course && userDetails.department && userDetails.year && (
              <div className="bg-yellow-50 rounded-2xl p-6 border-2 border-[#F1C40F] mt-8">
                <h3 className="text-2xl font-black text-[#111111] mb-4">✅ Your Academic Details</h3>
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="bg-white rounded-lg p-4">
                    <p className="text-gray-700 font-semibold mb-1">📚 Course</p>
                  </div>
                  <div className="bg-white rounded-lg p-4">
                    <p className="text-gray-700 font-semibold mb-1">🏢 Department</p>
                    <p className="text-lg font-black text-[#111111]">{userDetails.department}</p>
                  </div>
                  <div className="bg-white rounded-lg p-4">
                    <p className="text-gray-700 font-semibold mb-1">📅 Year of Study</p>
                    <p className="text-lg font-black text-[#111111]">{userDetails.year}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex flex-col gap-4 mt-8">
              {selectedCollege ? (
                <button
                  onClick={() => setCurrentPage('home')}
                  className="w-full bg-[#F1C40F] text-[#111111] py-4 rounded-lg font-black text-lg hover:bg-yellow-400 transition-all transform hover:scale-105 shadow-lg"
                >
                  🛍️ START SHOPPING NOW!
                </button>
              ) : (
                <button
                  onClick={() => setCurrentPage('location')}
                  className="w-full bg-[#111111] text-white py-4 rounded-lg font-black text-lg hover:bg-black transition-all transform hover:scale-105 shadow-lg"
                >
                  📍 SELECT YOUR LOCATION
                </button>
              )}

              <button
                onClick={() => { setIsLoggedIn(false); setCurrentPage('landing'); }}
                className="w-full bg-gray-200 text-gray-800 py-3 rounded-lg font-black text-lg hover:bg-gray-300 transition-all"
              >
                ← BACK TO PROFILE
              </button>


              <button
                className="w-full bg-gray-700 text-white py-3 rounded-lg font-black text-lg hover:bg-gray-800 transition-all"
              >
                LOGOUT
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // LOCATION SELECTION PAGE - FIX THE citiesData REFERENCE
  if (currentPage === 'location' && isLoggedIn) {
    const cities = citiesByState[selectedState] || [];
    const colleges = collegesByCity[selectedCity] || [];

    return (
      <div className="min-h-screen bg-[#111111] p-4">
        <div className="max-w-4xl mx-auto bg-white rounded-3xl shadow-2xl p-8 mt-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="text-7xl mb-4">📍</div>
            <h1 className="text-4xl font-black text-[#111111] mb-2">SELECT YOUR LOCATION</h1>
            <p className="text-gray-700 font-semibold">Choose State → City → College</p>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-gray-300 rounded-full h-2 mb-8">
            <div
              className="bg-[#F1C40F] h-2 rounded-full transition-all duration-300"
              style={{
                width: selectedState ? (selectedCity ? (selectedCollege ? '100%' : '66%') : '33%') : '0%'
              }}
            ></div>
          </div>

          <div className="space-y-6">
            {/* State Selection */}
            <div>
              <label className="block text-[#111111] font-black text-lg mb-3">🇮🇳 Select Your State</label>
              <select
                onChange={(e) => {
                  setSelectedState(e.target.value);
                  setSelectedCity('');
                  setSelectedCollege(null);
                }}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[#F1C40F] font-semibold text-lg"
              >
                <option value="">Choose a state...</option>
                {states.map((state) => (
                  <option key={state} value={state}>{state}</option>
                ))}
              </select>
              {selectedState && (
                <div className="mt-3 p-3 bg-yellow-50 rounded-lg border-l-4 border-[#F1C40F]">
                  <p className="text-[#111111] font-bold">✓ Selected: {selectedState}</p>
                </div>
              )}
            </div>

            {/* City Selection */}
            {selectedState && (
              <div>
                <label className="block text-[#111111] font-black text-lg mb-3">🏙️ Select Your City ({cities.length} Available)</label>
                <select
                  onChange={(e) => {
                    setSelectedCity(e.target.value);
                    setSelectedCollege(null);
                  }}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[#F1C40F] font-semibold text-lg"
                >
                  <option value="">Choose a city...</option>
                  {cities.map((city) => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>
                <p className="text-gray-600 text-sm mt-2">📌 {cities.length} cities available in {selectedState}</p>
                {selectedCity && (
                  <div className="mt-3 p-3 bg-yellow-50 rounded-lg border-l-4 border-[#F1C40F]">
                    <p className="text-[#111111] font-bold">✓ Selected: {selectedCity}</p>
                  </div>
                )}
              </div>
            )}

            {/* College Selection */}
            {selectedCity && (
              <div>
                <label className="block text-[#111111] font-black text-lg mb-3">🎓 Select Your College ({colleges.length} Available)</label>
                <div className="grid md:grid-cols-2 gap-3 max-h-96 overflow-y-auto p-2 border-2 border-gray-300 rounded-lg">
                  {colleges.map((college) => (
                    <button
                      key={college}
                      onClick={() => setSelectedCollege(college)}
                      className={`p-4 rounded-lg font-black text-left transition-all ${
                        selectedCollege === college
                          ? 'bg-[#F1C40F] text-[#111111] scale-105 shadow-lg'
                          : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{selectedCollege === college ? '✓' : '📚'}</span>
                        <span>{college}</span>
                      </div>
                    </button>
                  ))}
                </div>
                <p className="text-gray-600 text-sm mt-2">🎓 {colleges.length} colleges available in {selectedCity}</p>
                {selectedCollege && (
                  <div className="mt-3 p-3 bg-yellow-50 rounded-lg border-l-4 border-[#F1C40F]">
                    <p className="text-[#111111] font-bold">✓ Selected: {selectedCollege}</p>
                  </div>
                )}
              </div>
            )}

            {/* Complete Profile Summary */}
            {selectedCollege && (
              <div className="bg-yellow-50 rounded-2xl p-6 border-2 border-[#F1C40F] mt-8">
                <h3 className="text-2xl font-black text-[#111111] mb-4">📋 COMPLETE PROFILE SUMMARY</h3>
                <div className="grid md:grid-cols-2 gap-4 mb-6">
                  {/* Academic Details */}
                  <div className="space-y-3">
                    <h4 className="font-black text-lg text-[#111111] mb-3">📚 Academic Details</h4>
                    <div className="bg-white rounded-lg p-3">
                      <p className="text-gray-600 font-semibold text-sm">Course</p>
                      <p className="text-lg font-black text-[#111111]">{userDetails.course}</p>
                    </div>
                    <div className="bg-white rounded-lg p-3">
                      <p className="text-gray-600 font-semibold text-sm">Department</p>
                      <p className="text-lg font-black text-[#111111]">{userDetails.department}</p>
                    </div>
                    <div className="bg-white rounded-lg p-3">
                      <p className="text-gray-600 font-semibold text-sm">Year of Study</p>
                      <p className="text-lg font-black text-[#111111]">{userDetails.year}</p>
                    </div>
                  </div>

                  {/* Location Details */}
                  <div className="space-y-3">
                    <h4 className="font-black text-lg text-[#111111] mb-3">📍 Location Details</h4>
                    <div className="bg-white rounded-lg p-3">
                      <p className="text-gray-600 font-semibold text-sm">State</p>
                      <p className="text-lg font-black text-[#111111]">{selectedState}</p>
                    </div>
                    <div className="bg-white rounded-lg p-3">
                      <p className="text-gray-600 font-semibold text-sm">City</p>
                      <p className="text-lg font-black text-[#111111]">{selectedCity}</p>
                    </div>
                    <div className="bg-white rounded-lg p-3">
                      <p className="text-gray-600 font-semibold text-sm">College</p>
                      <p className="text-lg font-black text-[#111111]">{selectedCollege}</p>
                    </div>
                  </div>
                </div>

                {/* Personal Details */}
                <div className="bg-white rounded-lg p-4 mb-4">
                  <p className="text-gray-600 font-semibold text-sm mb-2">👤 Personal Info</p>
                  <p className="text-lg font-black text-[#111111] mb-1">{userDetails.name}</p>
                  <p className="text-gray-800 font-semibold mb-1">📧 {userDetails.email}</p>
                  <p className="text-gray-800 font-semibold">📞 {userDetails.phone}</p>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex flex-col gap-4 mt-8">
              {selectedCollege ? (
                <button
                  onClick={() => setCurrentPage('home')}
                  className="w-full bg-[#F1C40F] text-[#111111] py-4 rounded-lg font-black text-lg hover:bg-yellow-400 transition-all transform hover:scale-105 shadow-lg"
                >
                  🛍️ START SHOPPING NOW!
                </button>
              ) : (
                <button
                  onClick={() => setCurrentPage('location')}
                  className="w-full bg-[#111111] text-white py-4 rounded-lg font-black text-lg hover:bg-black transition-all transform hover:scale-105 shadow-lg"
                >
                  📍 SELECT YOUR LOCATION
                </button>
              )}

              <button
                onClick={() => { setIsLoggedIn(false); setCurrentPage('landing'); }}
                className="w-full bg-gray-200 text-gray-800 py-3 rounded-lg font-black text-lg hover:bg-gray-300 transition-all"
              >
                ← BACK TO PROFILE
              </button>


              <button
                className="w-full bg-gray-700 text-white py-3 rounded-lg font-black text-lg hover:bg-gray-800 transition-all"
              >
                LOGOUT
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // LOCATION SELECTION PAGE - FIX THE citiesData REFERENCE
  if (currentPage === 'location' && isLoggedIn) {
    const cities = citiesByState[selectedState] || [];
    const colleges = collegesByCity[selectedCity] || [];

    return (
      <div className="min-h-screen bg-[#111111] p-4">
        <div className="max-w-4xl mx-auto bg-white rounded-3xl shadow-2xl p-8 mt-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="text-7xl mb-4">📍</div>
            <h1 className="text-4xl font-black text-[#111111] mb-2">SELECT YOUR LOCATION</h1>
            <p className="text-gray-700 font-semibold">Choose State → City → College</p>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-gray-300 rounded-full h-2 mb-8">
            <div
              className="bg-[#F1C40F] h-2 rounded-full transition-all duration-300"
              style={{
                width: selectedState ? (selectedCity ? (selectedCollege ? '100%' : '66%') : '33%') : '0%'
              }}
            ></div>
          </div>

          <div className="space-y-6">
            {/* State Selection */}
            <div>
              <label className="block text-[#111111] font-black text-lg mb-3">🇮🇳 Select Your State</label>
              <select
                onChange={(e) => {
                  setSelectedState(e.target.value);
                  setSelectedCity('');
                  setSelectedCollege(null);
                }}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[#F1C40F] font-semibold text-lg"
              >
                <option value="">Choose a state...</option>
                {states.map((state) => (
                  <option key={state} value={state}>{state}</option>
                ))}
              </select>
              {selectedState && (
                <div className="mt-3 p-3 bg-yellow-50 rounded-lg border-l-4 border-[#F1C40F]">
                  <p className="text-[#111111] font-bold">✓ Selected: {selectedState}</p>
                </div>
              )}
            </div>

            {/* City Selection */}
            {selectedState && (
              <div>
                <label className="block text-[#111111] font-black text-lg mb-3">🏙️ Select Your City ({cities.length} Available)</label>
                <select
                  onChange={(e) => {
                    setSelectedCity(e.target.value);
                    setSelectedCollege(null);
                  }}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[#F1C40F] font-semibold text-lg"
                >
                  <option value="">Choose a city...</option>
                  {cities.map((city) => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>
                <p className="text-gray-600 text-sm mt-2">📌 {cities.length} cities available in {selectedState}</p>
                {selectedCity && (
                  <div className="mt-3 p-3 bg-yellow-50 rounded-lg border-l-4 border-[#F1C40F]">
                    <p className="text-[#111111] font-bold">✓ Selected: {selectedCity}</p>
                  </div>
                )}
              </div>
            )}

            {/* College Selection */}
            {selectedCity && (
              <div>
                <label className="block text-[#111111] font-black text-lg mb-3">🎓 Select Your College ({colleges.length} Available)</label>
                <div className="grid md:grid-cols-2 gap-3 max-h-96 overflow-y-auto p-2 border-2 border-gray-300 rounded-lg">
                  {colleges.map((college) => (
                    <button
                      key={college}
                      onClick={() => setSelectedCollege(college)}
                      className={`p-4 rounded-lg font-black text-left transition-all ${
                        selectedCollege === college
                          ? 'bg-[#F1C40F] text-[#111111] scale-105 shadow-lg'
                          : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{selectedCollege === college ? '✓' : '📚'}</span>
                        <span>{college}</span>
                      </div>
                    </button>
                  ))}
                </div>
                <p className="text-gray-600 text-sm mt-2">🎓 {colleges.length} colleges available in {selectedCity}</p>
                {selectedCollege && (
                  <div className="mt-3 p-3 bg-yellow-50 rounded-lg border-l-4 border-[#F1C40F]">
                    <p className="text-[#111111] font-bold">✓ Selected: {selectedCollege}</p>
                  </div>
                )}
              </div>
            )}

            {/* Complete Profile Summary */}
            {selectedCollege && (
              <div className="bg-yellow-50 rounded-2xl p-6 border-2 border-[#F1C40F] mt-8">
                <h3 className="text-2xl font-black text-[#111111] mb-4">📋 COMPLETE PROFILE SUMMARY</h3>
                <div className="grid md:grid-cols-2 gap-4 mb-6">
                  {/* Academic Details */}
                  <div className="space-y-3">
                    <h4 className="font-black text-lg text-[#111111] mb-3">📚 Academic Details</h4>
                    <div className="bg-white rounded-lg p-3">
                      <p className="text-gray-600 font-semibold text-sm">Course</p>
                      <p className="text-lg font-black text-[#111111]">{userDetails.course}</p>
                    </div>
                    <div className="bg-white rounded-lg p-3">
                      <p className="text-gray-600 font-semibold text-sm">Department</p>
                      <p className="text-lg font-black text-[#111111]">{userDetails.department}</p>
                    </div>
                    <div className="bg-white rounded-lg p-3">
                      <p className="text-gray-600 font-semibold text-sm">Year of Study</p>
                      <p className="text-lg font-black text-[#111111]">{userDetails.year}</p>
                    </div>
                  </div>

                  {/* Location Details */}
                  <div className="space-y-3">
                    <h4 className="font-black text-lg text-[#111111] mb-3">📍 Location Details</h4>
                    <div className="bg-white rounded-lg p-3">
                      <p className="text-gray-600 font-semibold text-sm">State</p>
                      <p className="text-lg font-black text-[#111111]">{selectedState}</p>
                    </div>
                    <div className="bg-white rounded-lg p-3">
                      <p className="text-gray-600 font-semibold text-sm">City</p>
                      <p className="text-lg font-black text-[#111111]">{selectedCity}</p>
                    </div>
                    <div className="bg-white rounded-lg p-3">
                      <p className="text-gray-600 font-semibold text-sm">College</p>
                      <p className="text-lg font-black text-[#111111]">{selectedCollege}</p>
                    </div>
                  </div>
                </div>

                {/* Personal Details */}
                <div className="bg-white rounded-lg p-4 mb-4">
                  <p className="text-gray-600 font-semibold text-sm mb-2">👤 Personal Info</p>
                  <p className="text-lg font-black text-[#111111] mb-1">{userDetails.name}</p>
                  <p className="text-gray-800 font-semibold mb-1">📧 {userDetails.email}</p>
                  <p className="text-gray-800 font-semibold">📞 {userDetails.phone}</p>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex flex-col gap-4 mt-8">
              {selectedCollege ? (
                <button
                  onClick={() => setCurrentPage('home')}
                  className="w-full bg-[#F1C40F] text-[#111111] py-4 rounded-lg font-black text-lg hover:bg-yellow-400 transition-all transform hover:scale-105 shadow-lg"
                >
                  🛍️ START SHOPPING NOW!
                </button>
              ) : (
                <button
                  onClick={() => setCurrentPage('location')}
                  className="w-full bg-[#111111] text-white py-4 rounded-lg font-black text-lg hover:bg-black transition-all transform hover:scale-105 shadow-lg"
                >
                  📍 SELECT YOUR LOCATION
                </button>
              )}

              <button
                onClick={() => { setIsLoggedIn(false); setCurrentPage('landing'); }}
                className="w-full bg-gray-200 text-gray-800 py-3 rounded-lg font-black text-lg hover:bg-gray-300 transition-all"
              >
                ← BACK TO PROFILE
              </button>


              <button
                className="w-full bg-gray-700 text-white py-3 rounded-lg font-black text-lg hover:bg-gray-800 transition-all"
              >
                LOGOUT
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // SHOPPING PAGE
  if (currentPage === 'home' && isLoggedIn) {
    const cityShops = shopsData[selectedCity] || [];

    return (
      <div className="min-h-screen bg-[#111111]">
        {/* --- CART MODAL (simple, persisted) --- */}
        {showCart && (
          <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl max-h-[80vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-2xl font-black">🛒 Your Cart ({cart.length} items)</h3>
                <button onClick={() => setShowCart(false)} className="text-gray-600 font-black text-2xl">✕</button>
              </div>
              
              {cart.length === 0 ? (
                <div className="text-center py-8 text-gray-600 font-semibold">Your cart is empty.</div>
              ) : (
                <div className="space-y-4">
                  {/* Group items by shop */}
                  {Array.from(new Set(cart.map(item => item.shopId))).map(shopId => {
                    const shopItems = cart.filter(item => item.shopId === shopId);
                    const shopName = shopItems[0]?.shopName || 'Unknown Shop';
                    const shopCategory = shopItems[0]?.shopCategory || 'General';

                    return (
                      <div key={shopId} className="border-2 border-gray-300 rounded-xl p-4">
                        {/* Shop Header */}
                        <div className="bg-linear-to-r from-[#F1C40F] to-yellow-300 rounded-lg p-3 mb-3">
                          <h4 className="text-lg font-black text-[#111111]">🏪 {shopName}</h4>
                          <p className="text-sm font-semibold text-gray-800">🏷️ {shopCategory}</p>
                        </div>

                        {/* Shop Items */}
                        <div className="space-y-2">
                          {shopItems.map((item, idx) => (
                            <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-all">
                              <div className="flex-1">
                                <div className="font-black text-gray-900">{item.name}</div>
                                <div className="text-sm text-gray-600">₹{item.price} × {item.quantity}</div>
                              </div>
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => updateCartQuantity(item.id, (item.quantity || 1) - 1)}
                                  className="bg-gray-200 px-2 py-1 rounded font-black hover:bg-gray-300"
                                >
                                  −
                                </button>
                                <span className="font-black w-8 text-center">{item.quantity || 1}</span>
                                <button
                                  onClick={() => updateCartQuantity(item.id, (item.quantity || 1) + 1)}
                                  className="bg-gray-200 px-2 py-1 rounded font-black hover:bg-gray-300"
                                >
                                  +
                                </button>
                                <button
                                  onClick={() => removeFromCart(item.id)}
                                  className="ml-2 text-sm bg-red-200 text-red-800 px-3 py-1 rounded-lg font-black hover:bg-red-300"
                                >
                                  ✕
                                </button>
                              </div>
                            </div>
                          ))}

                          {/* Shop Subtotal */}
                          <div className="mt-3 pt-3 border-t-2 border-gray-300">
                            <div className="flex justify-between items-center">
                              <span className="font-black text-gray-800">Shop Subtotal:</span>
                              <span className="font-black text-lg text-[#F1C40F]">
                                ₹{shopItems.reduce((sum, item) => sum + (item.price * (item.quantity || 1)), 0)}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {/* Cart Totals */}
                  <div className="pt-4 border-t-2 border-gray-400 mt-4">
                    {(() => {
                      const { subtotal, shipping, tax, total } = calculateTotals();
                      return (
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="font-semibold text-gray-800">Subtotal:</span>
                            <span className="font-black">₹{subtotal}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="font-semibold text-gray-800">Shipping:</span>
                            <span className="font-black text-green-600">{shipping === 0 ? 'FREE' : `₹${shipping}`}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="font-semibold text-gray-800">Tax (18% GST):</span>
                            <span className="font-black">₹{tax}</span>
                          </div>
                          <div className="flex justify-between items-center bg-[#F1C40F] p-3 rounded-lg">
                            <span className="font-black text-lg text-[#111111]">TOTAL:</span>
                            <span className="font-black text-2xl text-[#111111]">₹{total}</span>
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col gap-2 mt-4">
                    <button
                      onClick={startCheckout}
                      disabled={isProcessingOrder}
                      className="w-full bg-green-600 text-white py-3 rounded-lg font-black hover:bg-green-700 disabled:bg-gray-400"
                    >
                      {isProcessingOrder ? '⏳ PROCESSING...' : '✅ PROCEED TO CHECKOUT'}
                    </button>
                    <button
                      onClick={() => { setCart([]); localStorage.removeItem('cc_cart'); }}
                      className="w-full bg-red-500 text-white py-2 rounded-lg font-black hover:bg-red-600"
                    >
                      🗑️ CLEAR CART
                    </button>
                    <button
                      onClick={() => setShowCart(false)}
                      className="w-full bg-gray-200 text-gray-800 py-2 rounded-lg font-black hover:bg-gray-300"
                    >
                      ← CONTINUE SHOPPING
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Header */}
        <div className="bg-[#111111] text-white p-6 sticky top-0 z-40 shadow-lg border-b-2 border-[#F1C40F]">
          <div className="max-w-7xl mx-auto">
            <div className="flex justify-between items-center mb-4">
              <h1 className="text-3xl font-black text-[#F1C40F]">🛍️ CONNECT 360</h1>
              <div className="flex gap-4">
                <button
                  onClick={() => setStudentDetailsPage(true)}
                  className="bg-transparent border-2 border-[#F1C40F] text-[#F1C40F] px-4 py-2 rounded-lg font-black hover:bg-[#F1C40F] hover:text-[#111111] transition-all"
                >
                  👤 MY PROFILE
                </button>
                <button
                  onClick={() => {
                    setShowCart(true);
                  }}
                  className="relative bg-[#F1C40F] text-[#111111] px-4 py-2 rounded-lg font-black hover:bg-yellow-300 transition-all"
                >
                  🛒 CART ({cart.length})
                </button>
                <button
                  onClick={() => {
                    setIsLoggedIn(false);
                    setCurrentPage('landing');
                  }}
                  className="bg-gray-700 px-4 py-2 rounded-lg font-black hover:bg-gray-800 transition-all"
                >
                  LOGOUT
                </button>
              </div>
            </div>

            {/* Search Bar */}
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 px-4 py-2 rounded-lg text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#F1C40F]"
              />
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="bg-[#F1C40F] text-[#111111] px-4 py-2 rounded-lg font-black hover:bg-yellow-400 transition-all"
              >
                🔍 FILTER
              </button>
            </div>

            {/* Location Info */}
            <div className="text-sm font-semibold">
              📍 {selectedCity}, {selectedState} | 🎓 {selectedCollege}
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto p-6 text-white">
          {/* Filters */}
          {showFilters && (
            <div className="bg-[#1a1a1a] rounded-lg shadow-lg p-6 mb-6 border-2 border-gray-700">
              <h3 className="text-2xl font-black mb-4 text-[#F1C40F]">Filters</h3>
              <div className="grid md:grid-cols-4 gap-4">
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="px-4 py-2 border-2 border-gray-600 rounded-lg font-semibold bg-[#111111] text-white"
                >
                  <option value="">All Categories</option>
                  <option value="Electronics">⚡ Electronics</option>
                  <option value="Stationery & Books">📚 Stationery & Books</option>
                  <option value="Clothing & Accessories">👕 Clothing & Accessories</option>
                  <option value="Cafes & Restaurants">🍽️ Cafes & Restaurants</option>
                  <option value="Home & Living">🏠 Home & Living</option>
                  <option value="Entertainment">🎬 Entertainment</option>
                  <option value="Accommodation">🏨 Accommodation</option>
                  <option value="Groceries & Essentials">🛒 Groceries & Essentials</option>
                  <option value="Tourist Places">🎯 Tourist Places</option>
                  <option value="Temples">🕉️ Temples</option>
                  <option value="PG & Hostels">🏠 PG & Hostels</option>
                  <option value="Textiles & Fabrics">👗 Textiles & Fabrics</option>
                  <option value="Malls & Theaters">🎪 Malls & Theaters</option>
                  <option value="Hospitals">🏥 Hospitals</option>
                  <option value="Food & Beverages">🍔 Food & Beverages</option>
                </select>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-4 py-2 border-2 border-gray-600 rounded-lg font-semibold bg-[#111111] text-white"
                >
                  <option value="popularity">Popularity</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="rating">Highest Rated</option>
                </select>

                <select
                  value={priceFilter}
                  onChange={(e) => setPriceFilter(e.target.value)}
                  className="px-4 py-2 border-2 border-gray-600 rounded-lg font-semibold bg-[#111111] text-white"
                >
                  <option value="all">All Prices</option>
                  <option value="0-500">₹0 - ₹500</option>
                  <option value="500-2000">₹500 - ₹2000</option>
                  <option value="2000+">₹2000+</option>
                </select>

                <button
                  onClick={() => setShowFilters(false)}
                  className="bg-[#F1C40F] text-[#111111] px-4 py-2 rounded-lg font-black hover:bg-yellow-400 transition-all"
                >
                  APPLY
                </button>
              </div>
            </div>
          )}

          {/* Shops Section */}
          <div className="mb-12">
            <h2 className="text-4xl font-black text-white mb-6">🏪 Featured Shops Near You</h2>
            <div className="grid md:grid-cols-4 gap-6">
              {cityShops.length > 0 ? (
                cityShops
                  .filter(shop => {
                    // Filter by selected category
                    if (categoryFilter === '' || categoryFilter === 'all') return true;
                    return shop.category === categoryFilter;
                  })
                  .map((shop) => (
                    <div
                      key={shop.id}
                      className="bg-[#1a1a1a] rounded-2xl shadow-lg hover:shadow-yellow-500/20 transition-all overflow-hidden transform hover:scale-105 cursor-pointer border-2 border-gray-700 hover:border-[#F1C40F]"
                      onClick={() => setSelectedShop(shop)}
                    >
                      <div className="bg-black p-6 text-6xl text-center">
                        {shop.category === 'Electronics' ? '⚡' : 
                         shop.category === 'Stationery & Books' ? '📚' : 
                         shop.category === 'Clothing & Accessories' ? '👕' :
                         shop.category === 'Cafes & Restaurants' ? '🍽️' :
                         shop.category === 'Home & Living' ? '🏠' :
                         shop.category === 'Entertainment' ? '🎬' :
                         shop.category === 'Accommodation' ? '🏨' :
                         shop.category === 'Groceries & Essentials' ? '🛒' :
                         shop.category === 'Tourist Places' ? '🎯' :
                         shop.category === 'Temples' ? '🕉️' :
                         shop.category === 'PG & Hostels' ? '🏠' :
                         shop.category === 'Textiles & Fabrics' ? '👗' :
                         shop.category === 'Malls & Theaters' ? '🎪' :
                         shop.category === 'Hospitals' ? '🏥' :
                         shop.category === 'Food & Beverages' ? '🍔' : '🏪'}
                      </div>
                      <div className="p-6">
                        <h3 className="font-black text-xl text-white mb-2">{shop.name}</h3>
                        <p className="text-sm text-gray-400 mb-3">🏷️ {shop.category}</p>
                        <div className="flex justify-between items-center mb-4">
                          <div>
                            <p className="text-[#F1C40F] font-black">⭐ {shop.rating}</p>
                            <p className="text-xs text-gray-400">{shop.reviews} reviews</p>
                          </div>
                          <p className="text-gray-400 text-sm text-right">📍 {shop.distance}</p>
                        </div>
                        <button className="w-full bg-blue-600 text-white py-2 rounded-lg font-black hover:bg-blue-700 transition-all">
                          VIEW DETAILS
                        </button>
                      </div>
                    </div>
                  ))
              ) : (
                <div className="col-span-4 bg-yellow-50 rounded-lg p-8 text-center border-2 border-yellow-300">
                  <p className="text-2xl font-black text-[#111111]">🏪 No shops available in {selectedCity}</p>
                  <p className="text-gray-700 mt-2">Check back soon for shops in your area</p>
                </div>
              )}
            </div>
          </div>

          {/* Products Grid */}
          <div>
            <h2 className="text-4xl font-black text-white mb-6">🛍️ Featured Products</h2>
            <div className="grid md:grid-cols-4 gap-6">
              {products.map((product) => (
                <div
                  key={product.id}
                  className="bg-[#1a1a1a] rounded-xl shadow-lg hover:shadow-yellow-500/20 transition-all overflow-hidden transform hover:scale-105 cursor-pointer border-2 border-gray-700 hover:border-[#F1C40F]"
                >
                  <div className="bg-black p-4 text-6xl text-center">{product.image}</div>
                  <div className="p-4">
                    <h3 className="font-black text-lg text-white mb-2">{product.name}</h3>
                    <p className="text-sm text-gray-400 mb-2">Store: {product.store}</p>
                    <div className="flex justify-between items-center mb-3">
                      <div>
                        <p className="text-2xl font-black text-[#F1C40F]">₹{product.price}</p>
                        <p className="text-sm text-gray-400 line-through">₹{product.originalPrice}</p>
                      </div>
                      <div className="text-[#F1C40F]">⭐ {product.rating}</div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={async () => {
                          if (!favorites.find(f => f.id === product.id)) {
                            setFavorites([...favorites, product]);
                            
                            // Sync with Firebase if logged in
                            if (firebaseUser) {
                              try {
                                await addToFavorites(firebaseUser.uid, product);
                              } catch (error) {
                                console.error('Error adding to favorites in Firebase:', error);
                              }
                            }
                          } else {
                            // Remove from favorites
                            setFavorites(favorites.filter(f => f.id !== product.id));
                            
                            // Sync with Firebase if logged in
                            if (firebaseUser) {
                              try {
                                await removeFromFavorites(firebaseUser.uid, product.id);
                              } catch (error) {
                                console.error('Error removing from favorites in Firebase:', error);
                              }
                            }
                          }
                        }}
                        className="flex-1 bg-transparent border-2 border-pink-500 text-pink-500 py-2 rounded-lg font-black hover:bg-pink-500 hover:text-white transition-all"
                      >
                        ♥️
                      </button>
                      <button
                        onClick={() => addToCart(product, 1)}
                        className="flex-1 bg-[#F1C40F] text-[#111111] py-2 rounded-lg font-black hover:bg-yellow-400 transition-all"
                      >
                        🛒 ADD
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Shop Details Modal */}
        {selectedShop && (
          <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 backdrop-blur-sm overflow-y-auto">
            <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 my-auto shadow-2xl">
              {/* Close Button */}
              <button 
                onClick={() => setSelectedShop(null)} 
                className="float-right text-2xl font-black text-gray-600 hover:text-gray-800 mb-4"
              >
                ✕
              </button>

              {/* Shop Header */}
              <div className="mb-6 clear-both">
                <div className="text-5xl mb-3">
                  {selectedShop.category === 'Electronics' ? '⚡' : 
                   selectedShop.category === 'Stationery & Books' ? '📚' : 
                   selectedShop.category === 'Cafes & Restaurants' ? '🍽️' :
                   selectedShop.category === 'Home & Living' ? '🏠' : '👕'}
                </div>
                <h2 className="text-3xl font-black text-gray-900 mb-2">{selectedShop.name}</h2>
                <p className="text-gray-600 font-semibold mb-2">🏷️ {selectedShop.category}</p>
                <div className="flex gap-3 mb-4">
                  <span className="text-2xl font-black text-yellow-500">{selectedShop.rating}★</span>
                  <span className="text-gray-700 font-semibold">({selectedShop.reviews} reviews)</span>
                </div>
              </div>

              {/* Contact Information Grid */}
              <div className="grid md:grid-cols-2 gap-4 mb-6">
                {/* Address */}
                <div className="bg-blue-50 rounded-xl p-4 border-l-4 border-blue-600">
                  <p className="text-gray-600 font-semibold mb-2 text-xs">📍 LOCATION</p>
                  <p className="text-sm font-black text-gray-900 mb-3">{selectedShop.address}</p>
                  <a 
                    href={selectedShop.mapLink} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-block bg-blue-600 text-white px-3 py-2 rounded font-black hover:bg-blue-700 text-sm"
                  >
                    🗺️ OPEN MAPS
                  </a>
                </div>

                {/* Phone */}
                <div className="bg-green-50 rounded-xl p-4 border-l-4 border-green-600">
                  <p className="text-gray-600 font-semibold mb-2 text-xs">📞 PHONE</p>
                  <p className="text-lg font-black text-gray-900 mb-3">{selectedShop.phone}</p>
                  <a 
                    href={`tel:${selectedShop.phone}`}
                    className="inline-block bg-green-600 text-white px-3 py-2 rounded font-black hover:bg-green-700 text-sm"
                  >
                    ☎️ CALL
                  </a>
                </div>

                {/* Email */}
                <div className="bg-purple-50 rounded-xl p-4 border-l-4 border-purple-600">
                  <p className="text-gray-600 font-semibold mb-2 text-xs">📧 EMAIL</p>
                  <p className="text-xs font-black text-gray-900 mb-3 break-all">{selectedShop.email}</p>
                  <a 
                    href={`mailto:${selectedShop.email}`}
                    className="inline-block bg-purple-600 text-white px-3 py-2 rounded font-black hover:bg-purple-700 text-sm"
                  >
                    📧 EMAIL
                  </a>
                </div>

                {/* Hours */}
                <div className="bg-orange-50 rounded-xl p-4 border-l-4 border-orange-600">
                  <p className="text-gray-600 font-semibold mb-2 text-xs">⏰ HOURS</p>
                  <p className="text-sm font-black text-gray-900">{selectedShop.hours}</p>
                </div>

                {/* Products */}
                <div className="bg-indigo-50 rounded-xl p-4 border-l-4 border-indigo-600 md:col-span-2">
                  <p className="text-gray-600 font-semibold mb-2 text-xs">📦 PRODUCTS</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {selectedShop.products.split(',').map((prod, idx) => {
                      const productName = prod.trim();
                      return (
                        <div key={idx} className="flex justify-between items-center bg-white p-2 rounded-lg shadow-sm">
                          <span className="text-sm font-black text-gray-900">{productName}</span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              addToCart({
                                id: `${selectedShop.id}-${productName.replace(/\s+/g, '-')}`,
                                name: productName,
                                price: 999, // Placeholder price
                                originalPrice: 1299,
                                category: selectedShop.category,
                                store: selectedShop.name,
                                image: '🛍️',
                                rating: selectedShop.rating,
                                stock: 10
                              }, 1, selectedShop);
                            }}
                            className="bg-indigo-600 text-white px-3 py-1 rounded text-xs font-bold hover:bg-indigo-700 transition-colors"
                          >
                            ADD +
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Distance */}
                <div className="bg-red-50 rounded-xl p-4 border-l-4 border-red-600">
                  <p className="text-gray-600 font-semibold mb-2 text-xs">📏 DISTANCE</p>
                  <p className="text-sm font-black text-gray-900">{selectedShop.distance}</p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col gap-3">
                <a 
                  href={selectedShop.mapLink} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="w-full bg-blue-600 text-white py-3 rounded-lg font-black hover:bg-blue-700 transition-all text-center"
                >
                  🗺️ VIEW ON MAPS
                </a>
                <a 
                  href={`tel:${selectedShop.phone}`}
                  className="w-full bg-green-600 text-white py-3 rounded-lg font-black hover:bg-green-700 transition-all text-center"
                >
                  📞 CALL SHOP
                </a>
                <button 
                  onClick={() => setSelectedShop(null)}
                  className="w-full bg-gray-300 text-gray-800 py-3 rounded-lg font-black hover:bg-gray-400 transition-all"
                >
                  ✕ CLOSE
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Student Details Modal */}
        {studentDetailsPage && (
          <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-2 backdrop-blur-sm">
            <div className="bg-white rounded-xl max-w-4xl w-full p-3 shadow-2xl max-h-[98vh] overflow-y-auto">
              {/* Close Button */}
              <button 
                onClick={() => setStudentDetailsPage(false)} 
                className="float-right text-xl font-black text-gray-600 hover:text-gray-800"
              >
                ✕
              </button>

              {/* Header */}
              <div className="text-center mb-2 clear-both">
                <div className="text-3xl mb-1">👤</div>
                <h1 className="text-xl font-black text-gray-900">STUDENT PROFILE</h1>
              </div>

              {/* Personal & Academic in one row */}
              <div className="grid grid-cols-2 gap-2 mb-2">
                {/* Personal Information */}
                <div>
                  <h2 className="text-sm font-black text-gray-800 mb-1 pb-1 border-b-2 border-blue-600">📋 PERSONAL INFO</h2>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-blue-50 rounded p-2 border-l-2 border-blue-600">
                      <p className="text-gray-600 font-semibold text-xs">👤 Name</p>
                      <p className="text-xs font-bold text-gray-900 truncate">{userDetails.name || 'Not provided'}</p>
                    </div>
                    <div className="bg-blue-50 rounded p-2 border-l-2 border-blue-600">
                      <p className="text-gray-600 font-semibold text-xs">📞 Phone</p>
                      <p className="text-xs font-bold text-gray-900">{userDetails.phone || 'Not provided'}</p>
                    </div>
                    <div className="bg-blue-50 rounded p-2 border-l-2 border-blue-600 col-span-2">
                      <p className="text-gray-600 font-semibold text-xs">📧 Email</p>
                      <p className="text-xs font-bold text-gray-900 truncate">{userDetails.email || 'Not provided'}</p>
                    </div>
                  </div>
                </div>

                {/* Academic Information */}
                <div>
                  <h2 className="text-sm font-black text-gray-800 mb-1 pb-1 border-b-2 border-green-600">📚 ACADEMIC INFO</h2>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-green-50 rounded p-2 border-l-2 border-green-600">
                      <p className="text-gray-600 font-semibold text-xs">🎓 Course</p>
                      <p className="text-xs font-bold text-gray-900 truncate">{userDetails.course || 'Not provided'}</p>
                    </div>
                    <div className="bg-green-50 rounded p-2 border-l-2 border-green-600">
                      <p className="text-gray-600 font-semibold text-xs">📅 Year</p>
                      <p className="text-xs font-bold text-gray-900">{userDetails.year || 'Not provided'}</p>
                    </div>
                    <div className="bg-green-50 rounded p-2 border-l-2 border-green-600 col-span-2">
                      <p className="text-gray-600 font-semibold text-xs">🏢 Department</p>
                      <p className="text-xs font-bold text-gray-900 truncate">{userDetails.department || 'Not provided'}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Location Information */}
              <div className="mb-2">
                <h2 className="text-sm font-black text-gray-800 mb-1 pb-1 border-b-2 border-purple-600">📍 LOCATION INFO</h2>
                <div className="grid grid-cols-3 gap-2">
                  <div className="bg-purple-50 rounded p-2 border-l-2 border-purple-600">
                    <p className="text-gray-600 font-semibold text-xs">🇮🇳 State</p>
                    <p className="text-xs font-bold text-gray-900 truncate">{selectedState || 'Not selected'}</p>
                  </div>
                  <div className="bg-purple-50 rounded p-2 border-l-2 border-purple-600">
                    <p className="text-gray-600 font-semibold text-xs">🏙️ City</p>
                    <p className="text-xs font-bold text-gray-900 truncate">{selectedCity || 'Not selected'}</p>
                  </div>
                  <div className="bg-purple-50 rounded p-2 border-l-2 border-purple-600">
                    <p className="text-gray-600 font-semibold text-xs">🎓 College</p>
                    <p className="text-xs font-bold text-gray-900 truncate">{selectedCollege || 'Not selected'}</p>
                  </div>
                </div>
              </div>

              {/* Account Statistics */}
              <div className="mb-2">
                <h2 className="text-sm font-black text-gray-800 mb-1 pb-1 border-b-2 border-orange-600">📊 ACCOUNT STATISTICS</h2>
                <div className="grid grid-cols-4 gap-2">
                  <div className="bg-orange-50 rounded p-2 border-l-2 border-orange-600 text-center">
                    <p className="text-lg font-black text-orange-600">{cart.length}</p>
                    <p className="text-gray-600 font-semibold text-xs">🛒 Cart Items</p>
                  </div>
                  <div className="bg-orange-50 rounded p-2 border-l-2 border-orange-600 text-center">
                    <p className="text-lg font-black text-pink-600">{favorites.length}</p>
                    <p className="text-gray-600 font-semibold text-xs">❤️ Favorites</p>
                  </div>
                  <div className="bg-orange-50 rounded p-2 border-l-2 border-orange-600 text-center">
                    <p className="text-lg font-black text-green-600">₹{walletBalance}</p>
                    <p className="text-gray-600 font-semibold text-xs">💰 Wallet Balance</p>
                  </div>
                  <div className="bg-orange-50 rounded p-2 border-l-2 border-orange-600 text-center">
                    <p className="text-lg font-black text-purple-600">4.8★</p>
                    <p className="text-gray-600 font-semibold text-xs">⭐ Rating</p>
                  </div>
                </div>
              </div>

              {/* Membership & Benefits */}
              <div className="mb-2">
                <h2 className="text-sm font-black text-gray-800 mb-1 pb-1 border-b-2 border-yellow-600">🎁 MEMBERSHIP & BENEFITS</h2>
                <div className="grid grid-cols-3 gap-2">
                  <div className="bg-yellow-50 rounded p-2 border border-yellow-300 text-center">
                    <p className="text-xl mb-1">💳</p>
                    <h3 className="font-black text-xs text-gray-800">Student Member</h3>
                    <p className="text-gray-600 font-semibold text-xs">Exclusive discounts</p>
                  </div>
                  <div className="bg-yellow-50 rounded p-2 border border-yellow-300 text-center">
                    <p className="text-xl mb-1">🚚</p>
                    <h3 className="font-black text-xs text-gray-800">Free Delivery</h3>
                    <p className="text-gray-600 font-semibold text-xs">Orders above ₹500</p>
                  </div>
                  <div className="bg-yellow-50 rounded p-2 border border-yellow-300 text-center">
                    <p className="text-xl mb-1">🔄</p>
                    <h3 className="font-black text-xs text-gray-800">Easy Returns</h3>
                    <p className="text-gray-600 font-semibold text-xs">30-day guarantee</p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2">
                <button 
                  onClick={() => setStudentDetailsPage(false)}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-2 rounded-lg font-black text-xs hover:from-blue-700 hover:to-purple-700 transition-all"
                >
                  🔙 BACK TO SHOPPING
                </button>
                <button 
                  onClick={() => {
                    setIsLoggedIn(false);
                    setCurrentPage('landing');
                    setStudentDetailsPage(false);
                  }}
                  className="flex-1 bg-red-500 text-white py-2 rounded-lg font-black text-xs hover:bg-red-600 transition-all"
                >
                  LOGOUT
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return null;
};

export default BBPAdvancedEcommerce;