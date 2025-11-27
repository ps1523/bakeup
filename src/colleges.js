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