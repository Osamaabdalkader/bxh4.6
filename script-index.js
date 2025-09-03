import { initializeApp } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-analytics.js";
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  onAuthStateChanged, 
  signOut 
} from "https://www.gstatic.com/firebasejs/9.22.1/firebase-auth.js";
import { 
  getDatabase, 
  ref, 
  set, 
  push, 
  onValue, 
  serverTimestamp, 
  update, 
  remove, 
  query, 
  orderByChild, 
  equalTo 
} from "https://www.gstatic.com/firebasejs/9.22.1/firebase-database.js";
import { 
  getStorage, 
  ref as storageRef, 
  uploadBytesResumable, 
  getDownloadURL 
} from "https://www.gstatic.com/firebasejs/9.22.1/firebase-storage.js";

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAzYZMxqNmnLMGYnCyiJYPg2MbxZMt0co0",
  authDomain: "osama-91b95.firebaseapp.com",
  databaseURL: "https://osama-91b95-default-rtdb.firebaseio.com",
  projectId: "osama-91b95",
  storageBucket: "osama-91b95.appspot.com",
  messagingSenderId: "118875905722",
  appId: "1:118875905722:web:200bff1bd99db2c1caac83",
  measurementId: "G-LEM5PVPJZC"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const auth = getAuth(app);
const database = getDatabase(app);
const storage = getStorage(app);

// عناصر DOM
const productsGrid = document.getElementById('productsGrid');
const authModal = document.getElementById('authModal');
const authContent = document.getElementById('authContent');
const userAccountIcon = document.getElementById('userAccount');
const closeModal = document.querySelector('.close');

// تحميل منتجات عشوائية للعرض (بيانات تجريبية)
function loadSampleProducts() {
  const sampleProducts = [
    {
      title: "هاتف Samsung Galaxy S21",
      price: "1,200,000 ريال",
      location: "صنعاء",
      category: "إلكترونيات",
      description: "هاتف ذكي بحالة ممتازة، مع كامل ملحقاته وضمان لمدة سنة.",
      image: "https://via.placeholder.com/300x200?text=Samsung+Galaxy",
      time: "منذ ساعتين"
    },
    {
      title: "لابتوب Dell XPS 15",
      price: "2,500,000 ريال",
      location: "عدن",
      category: "إلكترونيات",
      description: "لابتوب gaming بمواصفات عالية، مناسب للألعاب والتطبيقات الثقيلة.",
      image: "https://via.placeholder.com/300x200?text=Dell+XPS",
      time: "منذ 5 ساعات"
    },
    {
      title: "سيارة Toyota Camry 2020",
      price: "15,000,000 ريال",
      location: "تعز",
      category: "مركبات",
      description: "سيارة بحالة الوكالة، موديل 2020، اللون أبيض، فل كامل.",
      image: "https://via.placeholder.com/300x200?text=Toyota+Camry",
      time: "منذ يوم"
    },
    {
      title: "شقة للبيع",
      price: "35,000,000 ريال",
      location: "الحديدة",
      category: "عقارات",
      description: "شقة فاخرة في حي راقي، مساحة 180م، 3 غرف نوم، 3 حمامات.",
      image: "https://via.placeholder.com/300x200?text=Apartment",
      time: "منذ يومين"
    },
    {
      title: "وظيفة مبرمج ويب",
      price: "400,000 ريال",
      location: "صنعاء",
      category: "وظائف",
      description: "مطلوب مبرمج ويب بخبرة لا تقل عن سنتين في React وNode.js.",
      image: "https://via.placeholder.com/300x200?text=Web+Developer",
      time: "منذ 3 أيام"
    },
    {
      title: "ساعة Rolex",
      price: "3,800,000 ريال",
      location: "عدن",
      category: "إلكترونيات",
      description: "ساعة رولكس أصلية، موديل 2019، بحالة ممتازة جداً.",
      image: "https://via.placeholder.com/300x200?text=Rolex+Watch",
      time: "منذ أسبوع"
    }
  ];

  productsGrid.innerHTML = '';
  
  sampleProducts.forEach(product => {
    const productCard = document.createElement('div');
    productCard.className = 'product-card';
    productCard.innerHTML = `
      <img src="${product.image}" alt="${product.title}" class="product-image">
      <div class="product-info">
        <h3 class="product-title">${product.title}</h3>
        <div class="product-price">${product.price}</div>
        <div class="product-location"><i class="fas fa-map-marker-alt"></i> ${product.location}</div>
        <div class="product-category"><i class="fas fa-tag"></i> ${product.category}</div>
        <p class="product-description">${product.description}</p>
        <div class="product-time">${product.time}</div>
      </div>
    `;
    productsGrid.appendChild(productCard);
  });
}

// عرض نافذة المصادقة
function showAuthModal() {
  authModal.style.display = 'flex';
  
  // تحميل محتوى المصادقة
  fetch('auth.html')
    .then(response => response.text())
    .then(html => {
      authContent.innerHTML = html;
      // تحميل سكريبت المصادقة بعد تحميل المحتوى
      const script = document.createElement('script');
      script.type = 'module';
      script.src = 'script-auth.js';
      authContent.appendChild(script);
    })
    .catch(error => {
      console.error('Error loading auth content:', error);
      authContent.innerHTML = '<p>حدث خطأ في تحميل صفحة المصادقة. يرجى المحاولة لاحقاً.</p>';
    });
}

// إغلاق نافذة المصادقة
function closeAuthModal() {
  authModal.style.display = 'none';
}

// التحقق من حالة المستخدم
onAuthStateChanged(auth, (user) => {
  if (user) {
    // المستخدم مسجل الدخول
    userAccountIcon.innerHTML = '<i class="fas fa-user-check"></i>';
    userAccountIcon.title = 'حسابي';
  } else {
    // المستخدم غير مسجل الدخول
    userAccountIcon.innerHTML = '<i class="fas fa-user"></i>';
    userAccountIcon.title = 'تسجيل الدخول';
  }
});

// أحداث النقر
userAccountIcon.addEventListener('click', showAuthModal);
closeModal.addEventListener('click', closeAuthModal);
authModal.addEventListener('click', (e) => {
  if (e.target === authModal) closeAuthModal();
});

// تحميل المنتجات عند بدء التشغيل
document.addEventListener('DOMContentLoaded', () => {
  loadSampleProducts();
  
  // محاولة تحميل المنتجات من Firebase
  try {
    const productsRef = ref(database, 'products/');
    const recentProductsQuery = query(productsRef, orderByChild('timestamp'), limitToLast(10));
    
    onValue(recentProductsQuery, (snapshot) => {
      if (snapshot.exists()) {
        productsGrid.innerHTML = '';
        const products = snapshot.val();
        
        Object.keys(products).reverse().forEach(key => {
          const product = products[key];
          const productCard = document.createElement('div');
          productCard.className = 'product-card';
          productCard.innerHTML = `
            <img src="${product.imageUrl || 'https://via.placeholder.com/300x200?text=Product'}" alt="${product.title}" class="product-image">
            <div class="product-info">
              <h3 class="product-title">${product.title}</h3>
              <div class="product-price">${product.price} ريال</div>
              <div class="product-location"><i class="fas fa-map-marker-alt"></i> ${product.location}</div>
              <div class="product-category"><i class="fas fa-tag"></i> ${product.category}</div>
              <p class="product-description">${product.description}</p>
              <div class="product-time">${formatTime(product.timestamp)}</div>
            </div>
          `;
          productsGrid.appendChild(productCard);
        });
      }
    });
  } catch (error) {
    console.log("Using sample products due to error:", error);
  }
});

// دالة مساعدة لتنسيق الوقت
function formatTime(timestamp) {
  if (!timestamp) return '';
  
  const now = new Date();
  const postTime = new Date(timestamp);
  const diffInSeconds = Math.floor((now - postTime) / 1000);
  
  if (diffInSeconds < 60) {
    return `الآن`;
  } else if (diffInSeconds < 3600) {
    return `منذ ${Math.floor(diffInSeconds / 60)} دقيقة`;
  } else if (diffInSeconds < 86400) {
    return `منذ ${Math.floor(diffInSeconds / 3600)} ساعة`;
  } else {
    return `منذ ${Math.floor(diffInSeconds / 86400)} يوم`;
  }
}