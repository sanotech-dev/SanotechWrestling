import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors } from '../constants/colors';
import { commonStyles } from '../styles/common';

const StudentsListScreen = ({ navigation }) => {
  const [students, setStudents] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [activeTab, setActiveTab] = useState('list');

  useEffect(() => {
    loadStudents();
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadStudents();
    });
    return unsubscribe;
  }, [navigation]);

  const loadStudents = async () => {
    try {
      const data = await AsyncStorage.getItem('students');
      if (data) setStudents(JSON.parse(data));
    } catch (error) {
      console.log('خطا در لود:', error);
    }
  };

  const filteredStudents = students.filter(s =>
    s.name?.includes(searchText) || s.phone?.includes(searchText)
  );

  return (
    <View style={[commonStyles.container, { padding: 0 }]}>
      {/* نوار جستجو */}
      <View style={{ padding: 16, backgroundColor: colors.primary }}>
        <TextInput
          style={[commonStyles.input, { marginBottom: 0, backgroundColor: 'white' }]}
          placeholder="🔍 جستجوی شاگرد..."
          value={searchText}
          onChangeText={setSearchText}
        />
      </View>

      {/* تب‌ها */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-around', padding: 8, backgroundColor: '#f5f5f5' }}>
        <TouchableOpacity
          style={[styles.tabButton, { backgroundColor: activeTab === 'list' ? colors.primary : '#fff' }]}
          onPress={() => setActiveTab('list')}
        >
          <Text style={{ color: activeTab === 'list' ? '#fff' : colors.text }}>
            📋 لیست شاگردان
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabButton, { backgroundColor: activeTab === 'attendance' ? colors.primary : '#fff' }]}
          onPress={() => setActiveTab('attendance')}
        >
          <Text style={{ color: activeTab === 'attendance' ? '#fff' : colors.text }}>
            📅 حضور و غیاب
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabButton, { backgroundColor: activeTab === 'age' ? colors.primary : '#fff' }]}
          onPress={() => setActiveTab('age')}
        >
          <Text style={{ color: activeTab === 'age' ? '#fff' : colors.text }}>
            ⚙️ رده‌بندی سنی
          </Text>
        </TouchableOpacity>
      </View>

      {/* محتوای بر اساس تب فعال */}
      {activeTab === 'list' && (
        <FlatList
          data={filteredStudents}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={commonStyles.card}
              onPress={() => navigation.navigate('StudentProfile', { student: item })}
            >
              <Text style={{ fontSize: 18, fontWeight: 'bold', textAlign: 'right' }}>
                {item.name} {item.isSenior ? '⭐' : ''}
              </Text>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
                <Text style={{ color: 'gray' }}>📞 {item.phone || 'ندارد'}</Text>
                <Text style={{ color: colors.primary }}>⚖️ {item.weight || '?'} kg</Text>
              </View>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <View style={{ padding: 32, alignItems: 'center' }}>
              <Text>هیچ شاگردی یافت نشد</Text>
            </View>
          }
        />
      )}

      {activeTab === 'attendance' && (
        <View style={{ padding: 16, alignItems: 'center' }}>
          <Text>صفحه حضور و غیاب (در حال ساخت)</Text>
        </View>
      )}

      {activeTab === 'age' && (
        <View style={{ padding: 16, alignItems: 'center' }}>
          <Text>صفحه رده‌بندی سنی (در حال ساخت)</Text>
        </View>
      )}

      {/* دکمه افزودن شاگرد (کوچک) */}
      <TouchableOpacity
        style={{
          position: 'absolute',
          bottom: 20,
          left: 20,
          backgroundColor: colors.secondary,
          paddingVertical: 12,
          paddingHorizontal: 20,
          borderRadius: 30,
          alignItems: 'center',
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.3,
          shadowRadius: 4,
          elevation: 5,
        }}
        onPress={() => navigation.navigate('AddStudent')}
      >
        <Text style={{ color: 'white', fontSize: 16, fontWeight: 'bold' }}>
          + افزودن شاگرد
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = {
  tabButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginHorizontal: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  }
};

export default StudentsListScreen;
