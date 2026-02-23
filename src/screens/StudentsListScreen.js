import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors } from '../constants/colors';
import { commonStyles } from '../styles/common';

const StudentsListScreen = ({ navigation }) => {
  const [students, setStudents] = useState([]);
  const [searchText, setSearchText] = useState('');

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

      {/* لیست شاگردان */}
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

export default StudentsListScreen;
