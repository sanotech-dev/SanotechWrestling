import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors } from '../constants/colors';
import { commonStyles } from '../styles/common';
import { wrestlingLevels } from '../utils/activation';

const EditStudentScreen = ({ route, navigation }) => {
  const { student } = route.params;

  const [name, setName] = useState(student.name || '');
  const [phone, setPhone] = useState(student.phone || '');
  const [birthDate, setBirthDate] = useState(student.birthDate || '');
  const [weight, setWeight] = useState(student.weight?.toString() || '');
  const [level, setLevel] = useState(student.level || 'مبتدی');

  const saveChanges = async () => {
    try {
      const data = await AsyncStorage.getItem('students');
      const students = JSON.parse(data);
      const updated = students.map(s =>
        s.id === student.id
          ? { ...s, name, phone, birthDate, weight: weight ? parseFloat(weight) : null, level }
          : s
      );
      await AsyncStorage.setItem('students', JSON.stringify(updated));
      navigation.navigate('StudentProfile', { student: { ...student, name, phone, birthDate, weight, level } });
    } catch (error) {
      alert('خطا در ویرایش');
    }
  };

  return (
    <ScrollView style={commonStyles.container}>
      <Text style={commonStyles.label}>نام و نام خانوادگی</Text>
      <TextInput style={commonStyles.input} value={name} onChangeText={setName} />

      <Text style={commonStyles.label}>شماره تماس</Text>
      <TextInput style={commonStyles.input} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />

      <Text style={commonStyles.label}>تاریخ تولد</Text>
      <TextInput style={commonStyles.input} value={birthDate} onChangeText={setBirthDate} placeholder="۱۳۸۵/۰۶/۱۵" />

      <Text style={commonStyles.label}>وزن (کیلوگرم)</Text>
      <TextInput style={commonStyles.input} value={weight} onChangeText={setWeight} keyboardType="numeric" />

      <Text style={commonStyles.label}>سطح</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', marginBottom: 20 }}>
        {wrestlingLevels.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={{
              backgroundColor: level === item.name ? item.color : '#f0f0f0',
              padding: 10,
              margin: 5,
              borderRadius: 20,
              minWidth: 70,
              alignItems: 'center'
            }}
            onPress={() => setLevel(item.name)}
          >
            <Text style={{ color: level === item.name ? 'white' : colors.text }}>
              {item.name}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={[commonStyles.button, commonStyles.buttonPrimary]} onPress={saveChanges}>
        <Text style={commonStyles.buttonText}>💾 ذخیره تغییرات</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

export default EditStudentScreen;
