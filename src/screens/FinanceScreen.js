import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, FlatList, ScrollView, TextInput, Modal, Alert, Image } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { colors } from '../constants/colors';
import { commonStyles } from '../styles/common';

// توابع تبدیل اعداد فارسی و انگلیسی
const toPersianNumber = (num) => {
  if (num === null || num === undefined || num === '') return '';
  try {
    const numStr = num.toString();
    if (numStr === '') return '';
    const persianDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
    return numStr.replace(/\d/g, (d) => persianDigits[parseInt(d)]);
  } catch (error) {
    return '';
  }
};

const toEnglishNumber = (str) => {
  if (!str) return '';
  const persianDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  let result = str.toString();
  persianDigits.forEach((p, i) => {
    result = result.replace(new RegExp(p, 'g'), i.toString());
  });
  return result;
};

const FinanceScreen = ({ navigation }) => {
  const [students, setStudents] = useState([]);
  const [selectedYear, setSelectedYear] = useState(1403);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [showYearModal, setShowYearModal] = useState(false);
  const [newYear, setNewYear] = useState('۱۴۰۳');
  const [showYearOptionsModal, setShowYearOptionsModal] = useState(false);
  const [yearToEdit, setYearToEdit] = useState(null);
  const [editYearValue, setEditYearValue] = useState('');

  // لیست سال‌های مالی
  const [financialYears, setFinancialYears] = useState([1403, 1402, 1401, 1400]);

  // تنظیمات مالی
  const [defaultTuition, setDefaultTuition] = useState(200000);
  const [expenses, setExpenses] = useState([]);
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);

  // فرم هزینه
  const [expenseTitle, setExpenseTitle] = useState('');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expenseCategory, setExpenseCategory] = useState('');
  const [expenseSubCategory, setExpenseSubCategory] = useState('');
  const [expenseImage, setExpenseImage] = useState(null);

  // برای مودال پرداخت هیئت (داخل هر هزینه)
  const [showHeyatModal, setShowHeyatModal] = useState(false);
  const [selectedExpenseForHeyat, setSelectedExpenseForHeyat] = useState(null);
  const [heyatAmount, setHeyatAmount] = useState('');
  const [heyatDate, setHeyatDate] = useState('');

  // دسته‌بندی هزینه‌ها با زیرمجموعه
  const [expenseCategories, setExpenseCategories] = useState([
    {
      id: '1',
      name: 'اجاره و قبض',
      subCategories: ['اجاره سالن', 'آب', 'برق', 'گاز', 'تلفن و اینترنت']
    },
    {
      id: '2',
      name: 'حقوق و دستمزد',
      subCategories: ['حقوق مربی اصلی', 'حقوق کمک مربی', 'حقوق نگهبان', 'حقوق نظافتچی', 'حقوق منشی']
    },
    {
      id: '3',
      name: 'تجهیزات',
      subCategories: ['تشک کشتی', 'تعمیرات تشک', 'دمبل و هالتر', 'طناب و کش', 'لباس و مایو', 'کلاه کشتی']
    },
    {
      id: '4',
      name: 'مسابقات',
      subCategories: ['ورودی مسابقات', 'ایاب و ذهاب', 'اسکان', 'پذیرایی']
    },
    {
      id: '5',
      name: 'بیمه',
      subCategories: ['بیمه باشگاه', 'بیمه ورزشکاران']
    },
    {
      id: '6',
      name: 'تبلیغات',
      subCategories: ['بنر', 'اینستاگرام', 'تراکت', 'برگزاری رویداد']
    },
    {
      id: '7',
      name: 'متفرقه',
      subCategories: ['آب معدنی', 'مواد ضدعفونی', 'کمک‌های موردی', 'سایر']
    }
  ]);

  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [newCategory, setNewCategory] = useState('');
  const [newSubCategory, setNewSubCategory] = useState('');
  const [selectedCategoryForSub, setSelectedCategoryForSub] = useState(null);

  const months = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];

  useEffect(() => {
    loadData();
    loadExpenses();
    loadSettings();
    loadFinancialYears();
  }, [selectedYear]);

  const loadData = async () => {
    try {
      const data = await AsyncStorage.getItem('students');
      if (data) setStudents(JSON.parse(data));
    } catch (error) {
      Alert.alert('خطا', 'مشکل در بارگذاری اطلاعات');
    }
  };

  const loadExpenses = async () => {
    try {
      const data = await AsyncStorage.getItem(`expenses_${selectedYear}`);
      if (data) {
        setExpenses(JSON.parse(data));
      } else {
        setExpenses([]);
      }
    } catch (error) {
      Alert.alert('خطا', 'مشکل در بارگذاری هزینه‌ها');
    }
  };

  const loadSettings = async () => {
    try {
      const data = await AsyncStorage.getItem('financeSettings');
      if (data) {
        const settings = JSON.parse(data);
        setDefaultTuition(settings.defaultTuition || 200000);
      }
    } catch (error) {
      Alert.alert('خطا', 'مشکل در بارگذاری تنظیمات');
    }
  };

  const loadFinancialYears = async () => {
    try {
      const data = await AsyncStorage.getItem('financialYears');
      if (data) setFinancialYears(JSON.parse(data));
    } catch (error) {
      Alert.alert('خطا', 'مشکل در بارگذاری سال‌ها');
    }
  };

  const saveSettings = async () => {
    await AsyncStorage.setItem('financeSettings', JSON.stringify({
      defaultTuition
    }));
  };

  // انتخاب تصویر از گالری
  const pickImage = async (setImage) => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('نیاز به دسترسی', 'لطفاً دسترسی به گالری را فعال کنید');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.7,
      base64: true,
    });

    if (!result.canceled) {
      setImage(result.assets[0].base64);
    }
  };

  // عکس با دوربین
  const takePhoto = async (setImage) => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('نیاز به دسترسی', 'لطفاً دسترسی به دوربین را فعال کنید');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 0.7,
      base64: true,
    });

    if (!result.canceled) {
      setImage(result.assets[0].base64);
    }
  };

  // افزودن سال مالی جدید با ورودی دستی
  const addFinancialYear = async (year) => {
    if (!financialYears.includes(year)) {
      const newYears = [...financialYears, year].sort((a, b) => b - a);
      setFinancialYears(newYears);
      await AsyncStorage.setItem('financialYears', JSON.stringify(newYears));
      setSelectedYear(year);
    }
  };

  // ویرایش سال مالی
  const editFinancialYear = async (oldYear, newYear) => {
    const newYears = financialYears.map(y => y === oldYear ? newYear : y).sort((a, b) => b - a);
    setFinancialYears(newYears);
    await AsyncStorage.setItem('financialYears', JSON.stringify(newYears));
    if (selectedYear === oldYear) {
      setSelectedYear(newYear);
    }
    setShowYearOptionsModal(false);
  };

  // حذف سال مالی
  const deleteFinancialYear = (year) => {
    Alert.alert(
      'حذف سال مالی',
      `آیا از حذف سال ${toPersianNumber(year)} اطمینان دارید؟`,
      [
        { text: 'انصراف', style: 'cancel' },
        {
          text: 'حذف',
          style: 'destructive',
          onPress: async () => {
            try {
              const newYears = financialYears.filter(y => y !== year);
              setFinancialYears(newYears);
              await AsyncStorage.setItem('financialYears', JSON.stringify(newYears));
              if (selectedYear === year) {
                setSelectedYear(newYears[0] || 1400);
              }
              setShowYearOptionsModal(false);
              Alert.alert('موفق', 'سال مالی با موفقیت حذف شد');
            } catch (error) {
              Alert.alert('خطا', 'مشکل در حذف سال');
            }
          }
        }
      ]
    );
  };

  // فرمت عدد با ویرگول (برای نمایش) - خروجی فارسی
  const formatNumber = (num) => {
    if (num === null || num === undefined) return '۰';
    try {
      return toPersianNumber(num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","));
    } catch (error) {
      return '۰';
    }
  };

  // فرمت عدد با ویرگول (برای تایپ) - ورودی می‌گیره و با ویرگول برمی‌گردونه
  const formatNumberInput = (text) => {
    const englishText = toEnglishNumber(text);
    const numericValue = englishText.replace(/[^0-9]/g, '');
    if (numericValue === '') return '';
    const withComma = parseInt(numericValue).toLocaleString();
    return toPersianNumber(withComma);
  };

  const parseNumber = (formattedText) => {
    const englishText = toEnglishNumber(formattedText);
    return parseInt(englishText.replace(/,/g, '')) || 0;
  };

  // محاسبه کل دریافتی شهریه
  const calculateTotalTuition = () => {
    let total = 0;
    students.forEach(student => {
      const payment = student.payments?.find(p =>
        p.year === selectedYear && p.month === selectedMonth
      );
      if (payment?.paid) {
        total += student.tuition || defaultTuition;
      }
    });
    return total;
  };

  // محاسبه کل هزینه‌های ماه
  const calculateTotalExpenses = () => {
    return expenses
      .filter(e => e.year === selectedYear && e.month === selectedMonth)
      .reduce((sum, e) => sum + e.amount, 0);
  };

  // افزودن هزینه جدید
  const addExpense = async () => {
    if (!expenseTitle || !expenseAmount) {
      Alert.alert('خطا', 'لطفاً عنوان و مبلغ را وارد کنید');
      return;
    }

    const newExpense = {
      id: editingExpense?.id || Date.now().toString(),
      title: expenseTitle,
      amount: parseNumber(expenseAmount),
      category: expenseCategory || 'متفرقه',
      subCategory: expenseSubCategory,
      year: selectedYear,
      month: selectedMonth,
      date: new Date().toLocaleDateString('fa-IR'),
      image: expenseImage,
      heyatPayments: []
    };

    let updatedExpenses;
    if (editingExpense) {
      updatedExpenses = expenses.map(e => e.id === editingExpense.id ? newExpense : e);
    } else {
      updatedExpenses = [...expenses, newExpense];
    }

    setExpenses(updatedExpenses);
    await AsyncStorage.setItem(`expenses_${selectedYear}`, JSON.stringify(updatedExpenses));

    setExpenseTitle('');
    setExpenseAmount('');
    setExpenseCategory('');
    setExpenseSubCategory('');
    setExpenseImage(null);
    setEditingExpense(null);
    setShowExpenseModal(false);

    Alert.alert('موفق', editingExpense ? 'هزینه ویرایش شد' : 'هزینه با موفقیت ثبت شد');
  };

  // ویرایش هزینه
  const editExpense = (item) => {
    setEditingExpense(item);
    setExpenseTitle(item.title);
    setExpenseAmount(formatNumber(item.amount));
    setExpenseCategory(item.category);
    setExpenseSubCategory(item.subCategory || '');
    setExpenseImage(item.image || null);
    setShowExpenseModal(true);
  };

  // حذف هزینه
const deleteExpense = (id) => {
  Alert.alert(
    'حذف هزینه',
    'آیا از حذف این هزینه اطمینان دارید؟',
    [
      { text: 'انصراف', style: 'cancel' },
      {
        text: 'حذف',
        style: 'destructive',
        onPress: async () => {
          try {
            // فیلتر کردن هزینه‌ها بر اساس id
            const filtered = expenses.filter(e => e.id !== id);
            setExpenses(filtered);
            // ذخیره در AsyncStorage
            await AsyncStorage.setItem(`expenses_${selectedYear}`, JSON.stringify(filtered));
            Alert.alert('موفق', 'هزینه با موفقیت حذف شد');
          } catch (error) {
            Alert.alert('خطا', 'مشکل در حذف هزینه');
          }
        }
      }
    ]
  );
};

  // ثبت پرداخت هیئت برای یک هزینه خاص
  const addHeyatPayment = async () => {
    if (!selectedExpenseForHeyat || !heyatAmount) {
      Alert.alert('خطا', 'لطفاً مبلغ را وارد کنید');
      return;
    }

    const updatedExpenses = expenses.map(exp => {
      if (exp.id === selectedExpenseForHeyat.id) {
        const newPayment = {
          id: Date.now().toString(),
          amount: parseNumber(heyatAmount),
          date: heyatDate || new Date().toLocaleDateString('fa-IR'),
        };
        return {
          ...exp,
          heyatPayments: [...(exp.heyatPayments || []), newPayment]
        };
      }
      return exp;
    });

    setExpenses(updatedExpenses);
    await AsyncStorage.setItem(`expenses_${selectedYear}`, JSON.stringify(updatedExpenses));
    setShowHeyatModal(false);
    setHeyatAmount('');
    setHeyatDate('');
    setSelectedExpenseForHeyat(null);
    Alert.alert('موفق', 'پرداخت هیئت با موفقیت ثبت شد');
  };

  // حذف یک پرداخت هیئت
  const deleteHeyatPayment = (expenseId, paymentId) => {
    Alert.alert(
      'حذف پرداخت',
      'آیا از حذف این پرداخت اطمینان دارید؟',
      [
        { text: 'انصراف', style: 'cancel' },
        {
          text: 'حذف',
          style: 'destructive',
          onPress: async () => {
            try {
              const updatedExpenses = expenses.map(exp => {
                if (exp.id === expenseId) {
                  return {
                    ...exp,
                    heyatPayments: (exp.heyatPayments || []).filter(p => p.id !== paymentId)
                  };
                }
                return exp;
              });
              setExpenses(updatedExpenses);
              await AsyncStorage.setItem(`expenses_${selectedYear}`, JSON.stringify(updatedExpenses));
              Alert.alert('موفق', 'پرداخت با موفقیت حذف شد');
            } catch (error) {
              Alert.alert('خطا', 'مشکل در حذف پرداخت');
            }
          }
        }
      ]
    );
  };

  // افزودن دسته‌بندی جدید
  const addCategory = () => {
    if (!newCategory.trim()) return;
    const newCat = {
      id: Date.now().toString(),
      name: newCategory,
      subCategories: []
    };
    setExpenseCategories([...expenseCategories, newCat]);
    setNewCategory('');
  };

  // افزودن زیرمجموعه
  const addSubCategory = () => {
    if (!selectedCategoryForSub || !newSubCategory.trim()) return;
    const updated = expenseCategories.map(cat => {
      if (cat.id === selectedCategoryForSub.id) {
        return { ...cat, subCategories: [...cat.subCategories, newSubCategory] };
      }
      return cat;
    });
    setExpenseCategories(updated);
    setNewSubCategory('');
  };

  return (
    <View style={commonStyles.container}>
      {/* بخش سال‌های مالی */}
      <View style={{ marginBottom: 16 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <Text style={styles.sectionTitle}>📅 سال‌های مالی</Text>
          <TouchableOpacity
            style={{
              backgroundColor: colors.success,
              paddingHorizontal: 6,
              paddingVertical: 3,
              borderRadius: 10,
              flexDirection: 'row',
              alignItems: 'center'
            }}
            onPress={() => {
              const maxYear = financialYears.length > 0 ? Math.max(...financialYears) : 1400;
              setNewYear(toPersianNumber((maxYear + 1).toString()));
              setShowYearModal(true);
            }}
          >
            <Text style={{ color: 'white', marginRight: 2, fontSize: 10 }}>+</Text>
            <Text style={{ color: 'white', fontSize: 9 }}>افزودن سال</Text>
          </TouchableOpacity>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {financialYears.map((year) => (
            <View key={year} style={{ marginHorizontal: 2 }}>
              <TouchableOpacity
                style={{
                  paddingVertical: 4,
                  paddingHorizontal: 10,
                  borderRadius: 14,
                  backgroundColor: selectedYear === year ? colors.primary : '#f0f0f0',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minWidth: 45,
                  position: 'relative',
                }}
                onPress={() => setSelectedYear(year)}
                onLongPress={() => {
                  setYearToEdit(year);
                  setEditYearValue(toPersianNumber(year.toString()));
                  setShowYearOptionsModal(true);
                }}
                delayLongPress={500}
              >
                <Text style={{
                  color: selectedYear === year ? 'white' : colors.text,
                  fontSize: 11,
                  includeFontPadding: false,
                }}>
                  {toPersianNumber(year.toString())}
                </Text>
                {selectedYear === year && (
                  <Text style={{
                    color: 'white',
                    fontSize: 7,
                    position: 'absolute',
                    bottom: -2,
                    alignSelf: 'center',
                  }}>▼</Text>
                )}
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>
      </View>

      {/* انتخاب ماه */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
        {months.map((month, index) => (
          <TouchableOpacity
            key={index}
            style={{
              paddingVertical: 6,
              paddingHorizontal: 12,
              marginHorizontal: 2,
              borderRadius: 16,
              backgroundColor: selectedMonth === index ? colors.primary : '#f0f0f0',
              alignItems: 'center',
              justifyContent: 'center',
              minWidth: 50,
              height: 36,
            }}
            onPress={() => setSelectedMonth(index)}
          >
            <Text style={{
              color: selectedMonth === index ? 'white' : colors.text,
              fontSize: 11,
              includeFontPadding: false,
            }}>
              {month}
            </Text>
            {selectedMonth === index && (
              <View style={{
                position: 'absolute',
                bottom: -6,
                alignSelf: 'center',
                width: 0,
                height: 0,
                borderLeftWidth: 4,
                borderRightWidth: 4,
                borderTopWidth: 4,
                borderLeftColor: 'transparent',
                borderRightColor: 'transparent',
                borderTopColor: colors.primary,
              }} />
            )}
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* کارت خلاصه مالی */}
      <View style={[commonStyles.card, { marginHorizontal: 0, padding: 12 }]}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
          <View style={{ alignItems: 'center', flex: 1 }}>
            <Text style={{ color: 'gray', fontSize: 10 }}>دریافتی شهریه</Text>
            <Text style={{ fontSize: 13, fontWeight: 'bold', color: 'black' }}>
              {formatNumber(calculateTotalTuition())}
            </Text>
          </View>
          <View style={{ alignItems: 'center', flex: 1 }}>
            <Text style={{ color: 'gray', fontSize: 10 }}>هزینه ماه</Text>
            <Text style={{ fontSize: 13, fontWeight: 'bold', color: 'black' }}>
              {formatNumber(calculateTotalExpenses())}
            </Text>
          </View>
        </View>
      </View>

      {/* شهریه پیشفرض ماه جاری */}
      <View style={[commonStyles.card, { marginHorizontal: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 8, marginTop: 8 }]}>
        <Text style={{ fontSize: 11 }}>شهریه پیشفرض {months[selectedMonth]}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TextInput
            style={[commonStyles.input, { width: 90, marginBottom: 0, textAlign: 'center', padding: 4, fontSize: 11 }]}
            value={formatNumber(defaultTuition)}
            onChangeText={(text) => {
              const numericValue = parseNumber(text);
              setDefaultTuition(numericValue);
            }}
            keyboardType="numeric"
            onBlur={saveSettings}
          />
          <Text style={{ marginLeft: 2, fontSize: 10 }}>تومان</Text>
        </View>
      </View>

      {/* دکمه افزودن هزینه */}
      <TouchableOpacity
        style={{
          position: 'absolute',
          bottom: 15,
          left: 15,
          backgroundColor: colors.accent,
          paddingVertical: 5,
          paddingHorizontal: 10,
          borderRadius: 18,
          alignItems: 'center',
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.15,
          shadowRadius: 2,
          elevation: 2,
          zIndex: 1000
        }}
        onPress={() => {
          setEditingExpense(null);
          setExpenseTitle('');
          setExpenseAmount('');
          setExpenseCategory('');
          setExpenseSubCategory('');
          setExpenseImage(null);
          setShowExpenseModal(true);
        }}
      >
        <Text style={{ color: 'white', fontSize: 10 }}>+ هزینه جدید</Text>
      </TouchableOpacity>

      {/* لیست هزینه‌ها */}
      <Text style={[styles.sectionTitle, { marginTop: 16, fontSize: 13 }]}>📋 لیست هزینه‌ها</Text>

      <FlatList
        data={expenses.filter(e => e.year === selectedYear && e.month === selectedMonth)}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={[commonStyles.card, { marginHorizontal: 0, padding: 8 }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ fontWeight: 'bold', fontSize: 12 }}>{item.title}</Text>
              <Text style={{ color: 'black', fontWeight: 'bold', fontSize: 11 }}>
                {formatNumber(item.amount)} تومان
              </Text>
            </View>

            <Text style={{ color: 'gray', fontSize: 10 }}>{item.category} {item.subCategory}</Text>

            {item.heyatPayments?.map((payment) => (
              <View key={payment.id} style={{
                backgroundColor: colors.primary + '20',
                padding: 4,
                borderRadius: 4,
                marginTop: 4,
                flexDirection: 'row',
                justifyContent: 'space-between'
              }}>
                <Text style={{ fontSize: 9, color: colors.primary }}>
                  🏛️ {formatNumber(payment.amount)} تومان - {payment.date}
                </Text>
                <TouchableOpacity onPress={() => deleteHeyatPayment(item.id, payment.id)}>
                  <Text style={{ color: colors.danger, fontSize: 10 }}>🗑️</Text>
                </TouchableOpacity>
              </View>
            ))}

            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
              <View style={{ flexDirection: 'row' }}>
                <TouchableOpacity
                  style={{ marginRight: 12 }}
                  onPress={() => {
                    setSelectedExpenseForHeyat(item);
                    setHeyatAmount('');
                    setHeyatDate('');
                    setShowHeyatModal(true);
                  }}
                >
                  <Text style={{ color: colors.primary, fontSize: 14 }}>🏛️</Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={() => editExpense(item)} style={{ marginRight: 8 }}>
                  <Text style={{ color: colors.primary, fontSize: 14 }}>✏️</Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={() => deleteExpense(item.id)}>
                  <Text style={{ color: colors.danger, fontSize: 14 }}>🗑️</Text>
                </TouchableOpacity>
              </View>

              {item.image && (
                <TouchableOpacity onPress={() => Alert.alert('تصویر فاکتور')}>
                  <Text style={{ color: colors.primary, fontSize: 14 }}>🖼️</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View style={{ padding: 20, alignItems: 'center' }}>
            <Text style={{ fontSize: 11 }}>هزینه‌ای ثبت نشده</Text>
          </View>
        }
      />

      {/* مودال گزینه‌های سال */}
      <Modal visible={showYearOptionsModal} transparent animationType="fade">
        <View style={{ flex: 1, justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <View style={{ backgroundColor: 'white', margin: 20, borderRadius: 12, padding: 16 }}>
            <TouchableOpacity
              style={{ position: 'absolute', top: 8, left: 8, zIndex: 10 }}
              onPress={() => setShowYearOptionsModal(false)}
            >
              <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: colors.danger, justifyContent: 'center', alignItems: 'center' }}>
                <Text style={{ color: 'white', fontSize: 12 }}>✕</Text>
              </View>
            </TouchableOpacity>

            <Text style={[commonStyles.title, { marginTop: 16, fontSize: 14 }]}>مدیریت سال {yearToEdit}</Text>

            <Text style={[commonStyles.label, { fontSize: 12 }]}>ویرایش سال:</Text>
            <TextInput
              style={[commonStyles.input, { textAlign: 'center', padding: 8, fontSize: 14 }]}
              value={editYearValue}
              onChangeText={setEditYearValue}
              keyboardType="numeric"
              maxLength={4}
            />

            <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 8 }}>
              <TouchableOpacity
                style={{
                  backgroundColor: colors.primary,
                  paddingVertical: 4,
                  paddingHorizontal: 12,
                  borderRadius: 6,
                  alignSelf: 'center',
                  marginHorizontal: 4,
                }}
                onPress={() => editFinancialYear(yearToEdit, parseInt(toEnglishNumber(editYearValue)))}
              >
                <Text style={{ color: 'white', fontSize: 11 }}>ویرایش</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={{
                  backgroundColor: colors.danger,
                  paddingVertical: 4,
                  paddingHorizontal: 12,
                  borderRadius: 6,
                  alignSelf: 'center',
                  marginHorizontal: 4,
                }}
                onPress={() => deleteFinancialYear(yearToEdit)}
              >
                <Text style={{ color: 'white', fontSize: 11 }}>حذف</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* مودال افزودن سال */}
      <Modal visible={showYearModal} transparent animationType="slide">
        <View style={{ flex: 1, justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <View style={{ backgroundColor: 'white', margin: 20, borderRadius: 12, padding: 16 }}>
            <TouchableOpacity
              style={{ position: 'absolute', top: 8, left: 8, zIndex: 10 }}
              onPress={() => setShowYearModal(false)}
            >
              <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: colors.danger, justifyContent: 'center', alignItems: 'center' }}>
                <Text style={{ color: 'white', fontSize: 12 }}>✕</Text>
              </View>
            </TouchableOpacity>

            <Text style={[commonStyles.title, { marginTop: 16, fontSize: 14 }]}>➕ افزودن سال مالی جدید</Text>

            <Text style={[commonStyles.label, { fontSize: 12 }]}>سال را وارد کنید:</Text>
            <TextInput
              style={[commonStyles.input, { textAlign: 'center', fontSize: 18, padding: 8 }]}
              value={newYear}
              onChangeText={setNewYear}
              keyboardType="numeric"
              maxLength={4}
              placeholder="۱۴۰۳"
            />

            <TouchableOpacity
              style={{
                backgroundColor: colors.success,
                paddingHorizontal: 8,
                paddingVertical: 4,
                borderRadius: 10,
                flexDirection: 'row',
                alignItems: 'center',
                alignSelf: 'center',
                marginTop: 8,
              }}
              onPress={() => {
                const yearNum = parseInt(toEnglishNumber(newYear));
                if (!financialYears.includes(yearNum)) {
                  addFinancialYear(yearNum);
                }
                setShowYearModal(false);
              }}
            >
              <Text style={{ color: 'white', marginRight: 2, fontSize: 11 }}>+</Text>
              <Text style={{ color: 'white', fontSize: 10 }}>افزودن سال</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* مودال افزودن/ویرایش هزینه */}
      <Modal visible={showExpenseModal} transparent animationType="slide">
        <View style={{ flex: 1, justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <View style={{ backgroundColor: 'white', margin: 20, borderRadius: 12, padding: 16, maxHeight: '80%' }}>
            <TouchableOpacity
              style={{ position: 'absolute', top: 8, left: 8, zIndex: 10 }}
              onPress={() => {
                setShowExpenseModal(false);
                setEditingExpense(null);
                setExpenseTitle('');
                setExpenseAmount('');
                setExpenseCategory('');
                setExpenseSubCategory('');
                setExpenseImage(null);
              }}
            >
              <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: colors.danger, justifyContent: 'center', alignItems: 'center' }}>
                <Text style={{ color: 'white', fontSize: 12 }}>✕</Text>
              </View>
            </TouchableOpacity>

            <Text style={[commonStyles.title, { marginTop: 16, fontSize: 14 }]}>
              {editingExpense ? '✏️ ویرایش هزینه' : '➕ افزودن هزینه جدید'}
            </Text>

            <Text style={[commonStyles.label, { fontSize: 11 }]}>دسته‌بندی</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 6 }}>
              {expenseCategories.map((cat) => (
                <TouchableOpacity
                  key={cat.id}
                  style={{
                    paddingVertical: 4,
                    paddingHorizontal: 10,
                    marginHorizontal: 2,
                    borderRadius: 16,
                    backgroundColor: expenseCategory === cat.name ? colors.primary : '#f0f0f0',
                    alignItems: 'center'
                  }}
                  onPress={() => {
                    setExpenseCategory(cat.name);
                    setExpenseSubCategory('');
                  }}
                >
                  <Text style={{ color: expenseCategory === cat.name ? 'white' : colors.text, fontSize: 11 }}>
                    {cat.name}
                  </Text>
                  {expenseCategory === cat.name && (
                    <Text style={{ color: 'white', fontSize: 9, marginTop: -1 }}>▼</Text>
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>

            {expenseCategory && (
              <>
                <Text style={[commonStyles.label, { fontSize: 11 }]}>زیرمجموعه</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 6 }}>
                  {expenseCategories
                    .find(c => c.name === expenseCategory)
                    ?.subCategories.map((sub, index) => (
                      <TouchableOpacity
                        key={index}
                        style={{
                          paddingVertical: 4,
                          paddingHorizontal: 8,
                          marginHorizontal: 2,
                          borderRadius: 14,
                          backgroundColor: expenseSubCategory === sub ? colors.primary : '#f0f0f0',
                          alignItems: 'center'
                        }}
                        onPress={() => setExpenseSubCategory(sub)}
                      >
                        <Text style={{ color: expenseSubCategory === sub ? 'white' : colors.text, fontSize: 10 }}>
                          {sub}
                        </Text>
                        {expenseSubCategory === sub && (
                          <Text style={{ color: 'white', fontSize: 8, marginTop: -1 }}>▼</Text>
                        )}
                      </TouchableOpacity>
                    ))}
                </ScrollView>
              </>
            )}

            <Text style={[commonStyles.label, { fontSize: 11 }]}>عنوان هزینه</Text>
            <TextInput
              style={[commonStyles.input, { padding: 8, fontSize: 11 }]}
              value={expenseTitle}
              onChangeText={setExpenseTitle}
              placeholder="مثال: اجاره سالن"
            />

            <Text style={[commonStyles.label, { fontSize: 11 }]}>مبلغ (تومان)</Text>
            <TextInput
              style={[commonStyles.input, { padding: 8, fontSize: 11 }]}
              value={expenseAmount}
              onChangeText={(text) => setExpenseAmount(formatNumberInput(text))}
              keyboardType="numeric"
              placeholder="۲۰۰,۰۰۰"
            />

            <View style={{ flexDirection: 'row', justifyContent: 'space-around', marginVertical: 8 }}>
              <TouchableOpacity
                style={{ flexDirection: 'row', alignItems: 'center' }}
                onPress={() => takePhoto(setExpenseImage)}
              >
                <Text style={{ fontSize: 16, marginRight: 4 }}>📸</Text>
                <Text style={{ fontSize: 10 }}>دوربین</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={{ flexDirection: 'row', alignItems: 'center' }}
                onPress={() => pickImage(setExpenseImage)}
              >
                <Text style={{ fontSize: 16, marginRight: 4 }}>🖼️</Text>
                <Text style={{ fontSize: 10 }}>گالری</Text>
              </TouchableOpacity>
            </View>

            {expenseImage && (
              <View style={{ alignItems: 'center', marginBottom: 8 }}>
                <Text style={{ fontSize: 10, color: colors.success }}>✅ تصویر انتخاب شد</Text>
              </View>
            )}

            <TouchableOpacity
              style={[commonStyles.button, commonStyles.buttonPrimary, { marginTop: 8, paddingVertical: 8 }]}
              onPress={addExpense}
            >
              <Text style={[commonStyles.buttonText, { fontSize: 12 }]}>
                {editingExpense ? 'ویرایش هزینه' : 'افزودن هزینه'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* مودال مدیریت دسته‌بندی‌ها */}
      <Modal visible={showCategoryModal} transparent animationType="slide">
        <View style={{ flex: 1, justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <View style={{ backgroundColor: 'white', margin: 20, borderRadius: 12, padding: 16 }}>
            <TouchableOpacity
              style={{ position: 'absolute', top: 8, left: 8, zIndex: 10 }}
              onPress={() => setShowCategoryModal(false)}
            >
              <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: colors.danger, justifyContent: 'center', alignItems: 'center' }}>
                <Text style={{ color: 'white', fontSize: 12 }}>✕</Text>
              </View>
            </TouchableOpacity>

            <Text style={[commonStyles.title, { marginTop: 16, fontSize: 14 }]}>مدیریت دسته‌بندی‌ها</Text>

            <Text style={[commonStyles.label, { fontSize: 11 }]}>دسته‌بندی جدید</Text>
            <TextInput
              style={[commonStyles.input, { marginBottom: 6, padding: 8, fontSize: 11 }]}
              value={newCategory}
              onChangeText={setNewCategory}
              placeholder="نام دسته‌بندی"
            />
            <TouchableOpacity
              style={[commonStyles.button, commonStyles.buttonPrimary, { marginBottom: 12, paddingVertical: 6 }]}
              onPress={addCategory}
            >
              <Text style={[commonStyles.buttonText, { fontSize: 11 }]}>➕ افزودن دسته‌بندی</Text>
            </TouchableOpacity>

            <Text style={[commonStyles.label, { fontSize: 11 }]}>افزودن زیرمجموعه</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 6 }}>
              {expenseCategories.map((cat) => (
                <TouchableOpacity
                  key={cat.id}
                  style={{
                    padding: 6,
                    margin: 2,
                    borderRadius: 12,
                    backgroundColor: selectedCategoryForSub?.id === cat.id ? colors.primary : '#f0f0f0',
                  }}
                  onPress={() => setSelectedCategoryForSub(cat)}
                >
                  <Text style={{ color: selectedCategoryForSub?.id === cat.id ? 'white' : colors.text, fontSize: 10 }}>
                    {cat.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {selectedCategoryForSub && (
              <>
                <TextInput
                  style={[commonStyles.input, { marginBottom: 6, padding: 8, fontSize: 11 }]}
                  value={newSubCategory}
                  onChangeText={setNewSubCategory}
                  placeholder="نام زیرمجموعه"
                />
                <TouchableOpacity
                  style={[commonStyles.button, commonStyles.buttonPrimary, { marginBottom: 12, paddingVertical: 6 }]}
                  onPress={addSubCategory}
                >
                  <Text style={[commonStyles.buttonText, { fontSize: 11 }]}>➕ افزودن زیرمجموعه</Text>
                </TouchableOpacity>
              </>
            )}

            <TouchableOpacity
              style={[commonStyles.button, { backgroundColor: colors.danger, paddingVertical: 8 }]}
              onPress={() => setShowCategoryModal(false)}
            >
              <Text style={[commonStyles.buttonText, { fontSize: 11 }]}>بستن</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* مودال ثبت پرداخت هیئت */}
      <Modal visible={showHeyatModal} transparent animationType="fade">
        <View style={{ flex: 1, justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <View style={{ backgroundColor: 'white', margin: 20, borderRadius: 12, padding: 16 }}>
            <TouchableOpacity
              style={{ position: 'absolute', top: 8, left: 8, zIndex: 10 }}
              onPress={() => setShowHeyatModal(false)}
            >
              <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: colors.danger, justifyContent: 'center', alignItems: 'center' }}>
                <Text style={{ color: 'white', fontSize: 12 }}>✕</Text>
              </View>
            </TouchableOpacity>

            <Text style={[commonStyles.title, { marginTop: 16, fontSize: 14 }]}>🏛️ ثبت پرداخت هیئت</Text>

            <Text style={[commonStyles.label, { fontSize: 11 }]}>مبلغ (تومان)</Text>
            <TextInput
              style={[commonStyles.input, { padding: 8, fontSize: 11 }]}
              value={heyatAmount}
              onChangeText={(text) => setHeyatAmount(formatNumberInput(text))}
              keyboardType="numeric"
              placeholder="مثال: ۵۰۰,۰۰۰"
            />

            <Text style={[commonStyles.label, { fontSize: 11 }]}>تاریخ</Text>
            <TextInput
              style={[commonStyles.input, { padding: 8, fontSize: 11 }]}
              value={heyatDate}
              onChangeText={setHeyatDate}
              placeholder="۱۴۰۲/۱۲/۰۱"
            />

            <TouchableOpacity
              style={[commonStyles.button, commonStyles.buttonPrimary, { marginTop: 8, paddingVertical: 8 }]}
              onPress={addHeyatPayment}
            >
              <Text style={[commonStyles.buttonText, { fontSize: 12 }]}>ثبت پرداخت</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = {
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'right',
    marginBottom: 6,
    color: colors.primary,
  },
};

export default FinanceScreen;
