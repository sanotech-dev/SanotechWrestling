import AsyncStorage from '@react-native-async-storage/async-storage';

// کلیدهای معتبر (شما می‌تونی اضافه کنی)
const VALID_KEYS = [
  'WRESTLING2024',
  'COACH2024',
  'SANOTECH001',
  'حسین باقری',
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
  if (isActivated) return true; // اگه فعال شده، هر تعداد می‌تونه اضافه کنه

  const count = await getStudentCount();
  return count < 10; // حداکثر ۱۰ تا برای نسخه رایگان
};
