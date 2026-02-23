import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Modal, FlatList } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors } from '../constants/colors';
import { wrestlingLevels, calculateUWWCategory } from '../utils/studentHelpers';
import CustomAlert from '../components/CustomAlert';
import { canAddStudent } from '../utils/activation';

const AddStudentScreen = ({ navigation }) => {
  const [name, setName] = useState('');
  const [fatherName, setFatherName] = useState('');
  const [nationalCode, setNationalCode] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [phone, setPhone] = useState('');
  const [weight, setWeight] = useState('');
  const [targetWeight, setTargetWeight] = useState('');
  const [level, setLevel] = useState(wrestlingLevels[0]);
  const [showLevelPicker, setShowLevelPicker] = useState(false);

  // نقاط قوت/ضعف
  const [strengths, setStrengths] = useState([]);
  const [weaknesses, setWeaknesses] = useState([]);
  const [newStrength, setNewStrength] = useState('');
  const [newWeakness, setNewWeakness] = useState('');

  // آلرت
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [alertType, setAlertType] = useState('success');

  const addStrength = () => {
    if (newStrength.trim()) {
      setStrengths([...strengths, newStrength.trim()]);
      setNewStrength('');
    }
  };

  const addWeakness = () => {
    if (newWeakness.trim()) {
      setWeaknesses([...weaknesses, newWeakness.trim()]);
      setNewWeakness('');
    }
  };

  const removeStrength = (index) => {
    setStrengths(strengths.filter((_, i) => i !== index));
  };

  const removeWeakness = (index) => {
    setWeaknesses(weaknesses.filter((_, i) => i !== index));
  };

  const saveStudent = async () => {
    if (!name.trim()) {
      setAlertMessage('لطفاً نام شاگرد را وارد کنید');
      setAlertType('warning');
      setAlertVisible(true);
      setTimeout(() => setAlertVisible(false), 1500);
      return;
    }

    // بررسی محدودیت تعداد
    const allowed = await canAddStudent();
    if (!allowed) {
      setAlertMessage('⚠️ به حداکثر تعداد شاگردان رسیده‌اید\nبرای افزودن بیشتر، اپ رو فعال کنید');
      setAlertType('warning');
      setAlertVisible(true);
      setTimeout(() => {
        setAlertVisible(false);
        navigation.navigate('Activation');
      }, 2000);
      return;
    }

    try {
      const existing = await AsyncStorage.getItem('students');
      const students = existing ? JSON.parse(existing) : [];

      const newStudent = {
        id: Date.now().toString(),
        name,
        fatherName,
        nationalCode,
        birthDate,
        phone,
        weight: weight ? parseFloat(weight) : null,
        targetWeight: targetWeight ? parseFloat(targetWeight) : null,
        level: level.id,
        levelTitle: level.title,
        strengths,
        weaknesses,
        uwwCategory: birthDate ? calculateUWWCategory(birthDate) : 'تعیین نشده',
        joinDate: new Date().toLocaleDateString('fa-IR'),
        isSenior: level.id === 'senior',
        payments: [], // برای مدیریت مالی
        attendance: [], // برای حضور و غیاب
        profileImage: null, // برای عکس
      };

      students.push(newStudent);
      await AsyncStorage.setItem('students', JSON.stringify(students));

      setAlertMessage('✓ شاگرد با موفقیت اضافه شد');
      setAlertType('success');
      setAlertVisible(true);

      setTimeout(() => {
        setAlertVisible(false);
        navigation.navigate('Home');
      }, 1500);

    } catch (error) {
      setAlertMessage('خطا در ذخیره‌سازی');
      setAlertType('error');
      setAlertVisible(true);
      setTimeout(() => setAlertVisible(false), 1500);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background, padding: 16 }}>
      {/* اطلاعات پایه */}
      <View style={{ backgroundColor: 'white', borderRadius: 12, padding: 16, marginBottom: 16 }}>
        <Text style={{ fontSize: 18, fontWeight: 'bold', textAlign: 'right', marginBottom: 12 }}>📋 اطلاعات شخصی</Text>

        <Text style={{ textAlign: 'right', marginBottom: 4 }}>نام و نام خانوادگی *</Text>
        <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="مثال: علی رضایی" />

        <Text style={{ textAlign: 'right', marginBottom: 4 }}>نام پدر</Text>
        <TextInput style={styles.input} value={fatherName} onChangeText={setFatherName} placeholder="مثال: محمد" />

        <Text style={{ textAlign: 'right', marginBottom: 4 }}>کد ملی</Text>
        <TextInput style={styles.input} value={nationalCode} onChangeText={setNationalCode} placeholder="۱۰ رقمی" keyboardType="numeric" />

        <Text style={{ textAlign: 'right', marginBottom: 4 }}>تاریخ تولد</Text>
        <TextInput style={styles.input} value={birthDate} onChangeText={setBirthDate} placeholder="۱۳۸۵/۰۵/۱۵" />

        <Text style={{ textAlign: 'right', marginBottom: 4 }}>شماره تماس</Text>
        <TextInput style={styles.input} value={phone} onChangeText={setPhone} placeholder="۰۹۱۲XXX" keyboardType="phone-pad" />
      </View>

      {/* اطلاعات ورزشی */}
      <View style={{ backgroundColor: 'white', borderRadius: 12, padding: 16, marginBottom: 16 }}>
        <Text style={{ fontSize: 18, fontWeight: 'bold', textAlign: 'right', marginBottom: 12 }}>🥋 اطلاعات ورزشی</Text>

        <Text style={{ textAlign: 'right', marginBottom: 4 }}>وزن فعلی (کیلوگرم)</Text>
        <TextInput style={styles.input} value={weight} onChangeText={setWeight} placeholder="مثال: ۶۸" keyboardType="numeric" />

        <Text style={{ textAlign: 'right', marginBottom: 4 }}>وزن هدف</Text>
        <TextInput style={styles.input} value={targetWeight} onChangeText={setTargetWeight} placeholder="مثال: ۶۵" keyboardType="numeric" />

        <Text style={{ textAlign: 'right', marginBottom: 4 }}>سطح</Text>
        <TouchableOpacity style={styles.input} onPress={() => setShowLevelPicker(true)}>
          <Text style={{ textAlign: 'right' }}>{level.title}</Text>
        </TouchableOpacity>
      </View>

      {/* نقاط قوت */}
      <View style={{ backgroundColor: 'white', borderRadius: 12, padding: 16, marginBottom: 16 }}>
        <Text style={{ fontSize: 18, fontWeight: 'bold', textAlign: 'right', marginBottom: 12 }}>✅ نقاط قوت</Text>

        <View style={{ flexDirection: 'row', marginBottom: 8 }}>
          <TextInput
            style={[styles.input, { flex: 1, marginBottom: 0, marginLeft: 8 }]}
            value={newStrength}
            onChangeText={setNewStrength}
            placeholder="مثال: ران قوی"
          />
          <TouchableOpacity onPress={addStrength} style={{ backgroundColor: colors.success, padding: 12, borderRadius: 8, justifyContent: 'center' }}>
            <Text style={{ color: 'white' }}>➕</Text>
          </TouchableOpacity>
        </View>

        {strengths.map((item, index) => (
          <View key={index} style={{ flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#f0f0f0', padding: 8, borderRadius: 4, marginBottom: 4 }}>
            <Text>{item}</Text>
            <TouchableOpacity onPress={() => removeStrength(index)}>
              <Text style={{ color: colors.danger }}>❌</Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>

      {/* نقاط ضعف */}
      <View style={{ backgroundColor: 'white', borderRadius: 12, padding: 16, marginBottom: 16 }}>
        <Text style={{ fontSize: 18, fontWeight: 'bold', textAlign: 'right', marginBottom: 12 }}>❌ نقاط ضعف</Text>

        <View style={{ flexDirection: 'row', marginBottom: 8 }}>
          <TextInput
            style={[styles.input, { flex: 1, marginBottom: 0, marginLeft: 8 }]}
            value={newWeakness}
            onChangeText={setNewWeakness}
            placeholder="مثال: استقامت پایین"
          />
          <TouchableOpacity onPress={addWeakness} style={{ backgroundColor: colors.warning, padding: 12, borderRadius: 8, justifyContent: 'center' }}>
            <Text style={{ color: 'white' }}>➕</Text>
          </TouchableOpacity>
        </View>

        {weaknesses.map((item, index) => (
          <View key={index} style={{ flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#f0f0f0', padding: 8, borderRadius: 4, marginBottom: 4 }}>
            <Text>{item}</Text>
            <TouchableOpacity onPress={() => removeWeakness(index)}>
              <Text style={{ color: colors.danger }}>❌</Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>

      {/* دکمه ذخیره */}
      <TouchableOpacity style={[styles.button, { backgroundColor: colors.primary, marginBottom: 30 }]} onPress={saveStudent}>
        <Text style={{ color: 'white', fontSize: 18, fontWeight: 'bold' }}>💾 ذخیره شاگرد</Text>
      </TouchableOpacity>

      {/* Modal انتخاب سطح */}
      <Modal visible={showLevelPicker} transparent animationType="slide">
        <View style={{ flex: 1, justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <View style={{ backgroundColor: 'white', margin: 20, borderRadius: 12, padding: 16 }}>
            <Text style={{ fontSize: 18, fontWeight: 'bold', textAlign: 'center', marginBottom: 16 }}>انتخاب سطح</Text>
            <FlatList
              data={wrestlingLevels}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={{
                    padding: 16,
                    borderBottomWidth: 1,
                    borderBottomColor: '#eee',
                    backgroundColor: level.id === item.id ? item.color + '20' : 'white'
                  }}
                  onPress={() => {
                    setLevel(item);
                    setShowLevelPicker(false);
                  }}
                >
                  <Text style={{ textAlign: 'center', color: item.color, fontWeight: 'bold' }}>{item.title}</Text>
                </TouchableOpacity>
              )}
            />
            <TouchableOpacity style={{ marginTop: 16, padding: 12, backgroundColor: colors.danger, borderRadius: 8 }} onPress={() => setShowLevelPicker(false)}>
              <Text style={{ color: 'white', textAlign: 'center' }}>بستن</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <CustomAlert visible={alertVisible} message={alertMessage} type={alertType} onClose={() => setAlertVisible(false)} />
    </ScrollView>
  );
};

const styles = {
  input: {
    backgroundColor: '#f5f5f5',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    textAlign: 'right',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  button: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
};

export default AddStudentScreen;
