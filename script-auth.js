// عناصر DOM في نموذج المصادقة
const loginForm = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');
const authStatus = document.getElementById('authStatus');
const userProfile = document.getElementById('userProfile');
const tabBtns = document.querySelectorAll('.tab-btn');
const logoutBtn = document.getElementById('logoutBtn');

// بيانات المستخدم في حالة تسجيل الدخول
const profileName = document.getElementById('profileName');
const profileEmail = document.getElementById('profileEmail');
const profilePhone = document.getElementById('profilePhone');
const profileLocation = document.getElementById('profileLocation');

// تبديل بين علامات التبويب
tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const tab = btn.dataset.tab;
        
        // إزالة النشاط من جميع الأزرار
        tabBtns.forEach(b => b.classList.remove('active'));
        // إضافة النشاط للزر المحدد
        btn.classList.add('active');
        
        // إظهار النموذج المحدد وإخفاء الآخر
        if (tab === 'login') {
            loginForm.classList.add('active');
            signupForm.classList.remove('active');
        } else {
            loginForm.classList.remove('active');
            signupForm.classList.add('active');
        }
    });
});

// تسجيل الدخول
loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    signInWithEmailAndPassword(auth, email, password)
        .then((userCredential) => {
            // تم تسجيل الدخول بنجاح
            const user = userCredential.user;
            showUserProfile(user);
            authStatus.textContent = 'تم تسجيل الدخول بنجاح!';
            authStatus.className = 'auth-status success';
        })
        .catch((error) => {
            const errorMessage = error.message;
            authStatus.textContent = `خطأ في تسجيل الدخول: ${errorMessage}`;
            authStatus.className = 'auth-status error';
        });
});

// إنشاء حساب
signupForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const name = document.getElementById('signupName').value;
    const email = document.getElementById('signupEmail').value;
    const phone = document.getElementById('signupPhone').value;
    const location = document.getElementById('signupLocation').value;
    const password = document.getElementById('signupPassword').value;
    const confirmPassword = document.getElementById('signupConfirmPassword').value;
    
    // التحقق من تطابق كلمة المرور
    if (password !== confirmPassword) {
        authStatus.textContent = 'كلمة المرور غير متطابقة!';
        authStatus.className = 'auth-status error';
        return;
    }
    
    createUserWithEmailAndPassword(auth, email, password)
        .then((userCredential) => {
            // تم إنشاء الحساب بنجاح
            const user = userCredential.user;
            
            // حفظ بيانات المستخدم الإضافية في قاعدة البيانات
            const userData = {
                name: name,
                email: email,
                phone: phone,
                location: location,
                createdAt: serverTimestamp()
            };
            
            const userRef = ref(database, 'users/' + user.uid);
            set(userRef, userData)
                .then(() => {
                    showUserProfile(user, userData);
                    authStatus.textContent = 'تم إنشاء الحساب بنجاح!';
                    authStatus.className = 'auth-status success';
                })
                .catch((error) => {
                    authStatus.textContent = `خطأ في حفظ البيانات: ${error.message}`;
                    authStatus.className = 'auth-status error';
                });
        })
        .catch((error) => {
            const errorMessage = error.message;
            authStatus.textContent = `خطأ في إنشاء الحساب: ${errorMessage}`;
            authStatus.className = 'auth-status error';
        });
});

// تسجيل الخروج
logoutBtn.addEventListener('click', () => {
    signOut(auth)
        .then(() => {
            // إخفاء ملف التعريف وإظهار نماذج المصادقة
            userProfile.style.display = 'none';
            loginForm.style.display = 'block';
            signupForm.style.display = 'none';
            
            // إعادة تعيين النماذج
            loginForm.reset();
            signupForm.reset();
            
            // إعادة تعيين علامات التبويب
            tabBtns[0].classList.add('active');
            tabBtns[1].classList.remove('active');
            loginForm.classList.add('active');
            signupForm.classList.remove('active');
            
            authStatus.textContent = 'تم تسجيل الخروج بنجاح!';
            authStatus.className = 'auth-status success';
            
            // إغلاق النافذة بعد ثانيتين
            setTimeout(() => {
                document.getElementById('authModal').style.display = 'none';
            }, 2000);
        })
        .catch((error) => {
            authStatus.textContent = `خطأ في تسجيل الخروج: ${error.message}`;
            authStatus.className = 'auth-status error';
        });
});

// عرض بيانات المستخدم
function showUserProfile(user, userData = null) {
    // إخفاء نماذج المصادقة
    loginForm.style.display = 'none';
    signupForm.style.display = 'none';
    
    // إظهار ملف التعريف
    userProfile.style.display = 'block';
    
    // تعبئة بيانات المستخدم
    profileName.textContent = userData ? userData.name : user.displayName || 'مستخدم';
    profileEmail.textContent = user.email;
    
    if (userData) {
        profilePhone.textContent = userData.phone || 'غير محدد';
        
        // تحويل قيمة الموقع إلى اسم المحافظة
        const locationMap = {
            'taiz': 'تعز',
            'aden': 'عدن',
            'sanaa': 'صنعاء',
            'hodeidah': 'الحديدة',
            'mareb': 'مارب',
            'ibb': 'إب',
            'hadramout': 'حضرموت',
            'dhamar': 'ذمار'
        };
        
        profileLocation.textContent = locationMap[userData.location] || userData.location || 'غير محدد';
    } else {
        // إذا لم تكن بيانات المستخدم متوفرة، جلبها من قاعدة البيانات
        const userRef = ref(database, 'users/' + user.uid);
        onValue(userRef, (snapshot) => {
            if (snapshot.exists()) {
                const data = snapshot.val();
                profilePhone.textContent = data.phone || 'غير محدد';
                
                const locationMap = {
                    'taiz': 'تعز',
                    'aden': 'عدن',
                    'sanaa': 'صنعاء',
                    'hodeidah': 'الحديدة',
                    'mareb': 'مارب',
                    'ibb': 'إب',
                    'hadramout': 'حضرموت',
                    'dhamar': 'ذمار'
                };
                
                profileLocation.textContent = locationMap[data.location] || data.location || 'غير محدد';
            }
        });
    }
}

// التحقق من حالة المصادقة عند تحميل الصفحة
onAuthStateChanged(auth, (user) => {
    if (user) {
        // المستخدم مسجل الدخول، عرض بياناته
        showUserProfile(user);
    }
});