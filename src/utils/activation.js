import AsyncStorage from '@react-native-async-storage/async-storage';

// کلیدهای معتبر (شما می‌تونی اضافه کنی)
const VALID_KEYS = [
  'WRESTLING2024',
  'COACH2024',
  'SANOTECH001',
  'TESTMODE' // برای تست خودت
];

// بررسی فعال بودن اپ
export const isAppActivated = async () => {
  try {
    const status = await AsyncStorage.getItem('app_activated');
    return status === 'true';
  } catch (error) {
    return false;
  }
};

// فعال‌سازی با کلید
export const activateApp = async (key) => {
  if (VALID_KEYS.includes(key)) {
    await AsyncStorage.setItem('app_activated', 'true');
    await AsyncStorage.setItem('activation_key', key);
    return true;
  }
  return false;
};

// گرفتن تعداد شاگردان
export const getStudentCount = async () => {
  try {
    const data = await AsyncStorage.getItem('students');
    return data ? JSON.parse(data).length : 0;
  } catch (error) {
    return 0;
  }
};

// بررسی محدودیت قبل از اضافه کردن شاگرد جدید
export const canAddStudent = async () => {
  const isActivated = await isAppActivated();
  if (isActivated) return true;

  const count = await getStudentCount();
  return count < 10;
};

// سطح‌بندی دقیق کشتی
export const wrestlingLevels = [
  { id: 'beginner', name: 'مبتدی', color: '#4CAF50', minAge: 0, maxAge: 12 },
  { id: 'intermediate', name: 'متوسط', color: '#2196F3', minAge: 13, maxAge: 15 },
  { id: 'advanced', name: 'پیشرفته', color: '#FF9800', minAge: 16, maxAge: 18 },
  { id: 'senior', name: 'ارشد', color: '#9C27B0', minAge: 19, maxAge: 99 },
];

// محاسبه سطح بر اساس سن
export const calculateLevelByAge = (age) => {
  if (age <= 12) return 'مبتدی';
  if (age <= 15) return 'متوسط';
  if (age <= 18) return 'پیشرفته';
  return 'ارشد';
};

// رده‌های سنی UWW
export const uwwCategories = [
  { name: 'نونهالان (U15)', minAge: 13, maxAge: 14, weightClasses: ['38kg', '41kg', '44kg', '48kg', '52kg', '57kg', '62kg', '68kg', '75kg', '85kg'] },
  { name: 'نوجوانان (U17)', minAge: 15, maxAge: 16, weightClasses: ['41kg', '44kg', '48kg', '52kg', '57kg', '62kg', '68kg', '75kg', '85kg', '100kg'] },
  { name: 'جوانان (U20)', minAge: 17, maxAge: 19, weightClasses: ['48kg', '52kg', '57kg', '62kg', '68kg', '75kg', '82kg', '90kg', '100kg', '115kg'] },
  { name: 'بزرگسالان', minAge: 20, maxAge: 99, weightClasses: ['50kg', '55kg', '60kg', '63kg', '67kg', '72kg', '77kg', '82kg', '87kg', '97kg', '125kg'] },
];

// تبدیل اعداد انگلیسی به فارسی
export const toPersianNumber = (num) => {
  if (num === null || num === undefined || num === '') return '';
  const persianDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return num.toString().replace(/\d/g, (d) => persianDigits[parseInt(d)]);
};

// تبدیل اعداد فارسی به انگلیسی
export const toEnglishNumber = (str) => {
  if (!str) return '';
  const persianDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  let result = str.toString();
  persianDigits.forEach((p, i) => {
    result = result.replace(new RegExp(p, 'g'), i.toString());
  });
  return result;
};
