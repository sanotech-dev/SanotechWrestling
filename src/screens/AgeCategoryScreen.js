import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors } from '../constants/colors';
import { commonStyles } from '../styles/common';

const AgeCategoryScreen = ({ navigation }) => {
  const [categories, setCategories] = useState([
    { id: '1', name: 'خردسالان', startDate: '۱۳۹۵/۰۱/۰۱', endDate: '۱۳۹۸/۱۲/۲۹' },
    { id: '2', name: 'نونهالان', startDate: '۱۳۹۲/۰۱/۰۱', endDate: '۱۳۹۴/۱۲/۲۹' },
    { id: '3', name: 'نوجوانان', startDate: '۱۳۸۹/۰۱/۰۱', endDate: '۱۳۹۱/۱۲/۲۹' },
    { id: '4', name: 'جوانان', startDate: '۱۳۸۶/۰۱/۰۱', endDate: '۱۳۸۸/۱۲/۲۹' },
    { id: '5', name: 'امیدها', startDate: '۱۳۸۳/۰۱/۰۱', endDate: '۱۳۸۵/۱۲/۲۹' },
    { id: '6', name: 'بزرگسالان', startDate: '۱۳۸۰/۰۱/۰۱', endDate: '۱۳۸۲/۱۲/۲۹' },
  ]);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const data = await AsyncStorage.getItem('ageCategories');
      if (data) setCategories(JSON.parse(data));
    } catch (error) {
      console.log('خطا در لود:', error);
    }
  };

  const saveCategories = async () => {
    try {
      await AsyncStorage.setItem('ageCategories', JSON.stringify(categories));
      Alert.alert('موفق', 'تنظیمات ذخیره شد');
    } catch (error) {
      Alert.alert('خطا', 'مشکل در ذخیره');
    }
  };

  const updateCategory = (id, field, value) => {
    setCategories(prev => prev.map(cat =>
      cat.id === id ? { ...cat, [field]: value } : cat
    ));
  };

  const CategoryItem = ({ category }) => (
    <View style={styles.categoryCard}>
      <Text style={styles.categoryName}>🔹 {category.name}</Text>

      <View style={styles.dateRow}>
        <Text style={styles.dateLabel}>از تاریخ:</Text>
        <TextInput
          style={styles.dateInput}
          value={category.startDate}
          onChangeText={(text) => updateCategory(category.id, 'startDate', text)}
          maxLength={10}
        />
        <Text style={styles.toText}>الی</Text>
        <TextInput
          style={styles.dateInput}
          value={category.endDate}
          onChangeText={(text) => updateCategory(category.id, 'endDate', text)}
          maxLength={10}
        />
      </View>
    </View>
  );

  return (
    <ScrollView style={commonStyles.container}>
      <Text style={[commonStyles.title, { marginBottom: 16 }]}>
        ⚙️ تنظیمات رده‌بندی سنی
      </Text>

      <Text style={styles.description}>
        با تغییر این تاریخ‌ها، رده سنی شاگردان به صورت خودکار محاسبه می‌شود.
      </Text>

      {categories.map(cat => (
        <CategoryItem key={cat.id} category={cat} />
      ))}

      <TouchableOpacity
        style={[commonStyles.button, commonStyles.buttonPrimary, { marginTop: 20 }]}
        onPress={saveCategories}
      >
        <Text style={commonStyles.buttonText}>💾 ذخیره تنظیمات</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = {
  description: {
    textAlign: 'center',
    color: 'gray',
    marginBottom: 20,
    fontSize: 12,
  },
  categoryCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 12,
    textAlign: 'right',
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dateLabel: {
    fontSize: 14,
    color: 'gray',
    marginRight: 8,
  },
  dateInput: {
    backgroundColor: '#f5f5f5',
    padding: 8,
    borderRadius: 8,
    width: 100,
    textAlign: 'center',
    fontSize: 12,
  },
  toText: {
    marginHorizontal: 8,
    fontSize: 14,
    color: colors.primary,
  },
};

export default AgeCategoryScreen;
