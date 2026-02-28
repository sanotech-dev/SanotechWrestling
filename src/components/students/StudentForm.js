import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Modal } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors } from '../../constants/colors';
import { commonStyles } from '../../styles/common';

// توابع تبدیل اعداد
const toPersianNumber = (num) => {
  if (num === null || num === undefined || num === '') return '';
  const persianDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return num.toString().replace(/\d/g, (d) => persianDigits[parseInt(d)]);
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

const EditStudentScreen = ({ route, navigation }) => {
  const { student } = route.params;

  const [firstName, setFirstName] = useState(student.firstName || '');
  const [lastName, setLastName] = useState(student.lastName || '');
  const [fatherName, setFatherName] = useState(student.fatherName || '');
  const [nationalCode, setNationalCode] = useState(student.nationalCode || '');
  const [phone, setPhone] = useState(student.phone || '');
  const [address, setAddress] = useState(student.address || '');
  const [weight, setWeight] = useState(student.weight?.toString() || '');
  const [insuranceExpiry, setInsuranceExpiry] = useState(student.insuranceExpiry || '');

  // تاریخ تولد
  const [birthYear, setBirthYear] = useState('');
  const [birthMonth, setBirthMonth] = useState('');
  const [birthDay, setBirthDay] = useState('');

  // تجزیه تاریخ تولد
  React.useEffect(() => {
    if (student.birthDate) {
      const parts = student.birthDate.split('/');
      if (parts.length === 3) {
        setBirthYear(toEnglishNumber(parts[0]));
        setBirthMonth(toEnglishNumber(parts[1]));
        setBirthDay(toEnglishNumber(parts[2]));
      }
    }
  }, []);

  // سال‌ها و ماه‌ها و روزها
  const years = Array.from({ length: 36 }, (_, i) => (1370 + i).toString());
  const months = [
    { num: '01', name: 'فروردین' },
    { num: '02', name: 'اردیبهشت' },
    { num: '03', name: 'خرداد' },
    { num: '04', name: 'تیر' },
    { num: '05', name: 'مرداد' },
    { num: '06', name: 'شهریور' },
    { num: '07', name: 'مهر' },
    { num: '08', name: 'آبان' },
    { num: '09', name: 'آذر' },
    { num: '10', name: 'دی' },
    { num: '11', name: 'بهمن' },
    { num: '12', name: 'اسفند' },
  ];
  const days = Array.from({ length: 31 }, (_, i) => (i + 1).toString().padStart(2, '0'));

  // کامپوننت Picker
  const CustomPicker = ({ label, value, items, onSelect }) => {
    const [showModal, setShowModal] = useState(false);

    return (
      <View style={{ flex: 1, marginHorizontal: 2 }}>
        <Text style={[commonStyles.label, { fontSize: 11, marginBottom: 2 }]}>{label}</Text>
        <TouchableOpacity
          style={[commonStyles.input, { padding: 8, marginBottom: 8, justifyContent: 'center' }]}
          onPress={() => setShowModal(true)}
        >
          <Text style={{ textAlign: 'center', color: value ? colors.text : '#999' }}>
            {value ? (label === 'ماه'
              ? months.find(m => m.num === value)?.name || toPersianNumber(value)
              : toPersianNumber(value))
              : 'انتخاب'}
          </Text>
        </TouchableOpacity>

        <Modal visible={showModal} transparent animationType="slide">
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>انتخاب {label}</Text>
              <ScrollView style={{ maxHeight: 300 }}>
                {items.map((item) => (
                  <TouchableOpacity
                    key={typeof item === 'string' ? item : item.num}
                    style={styles.pickerItem}
                    onPress={() => {
                      onSelect(typeof item === 'string' ? item : item.num);
                      setShowModal(false);
                    }}
                  >
                    <Text style={styles.pickerItemText}>
                      {typeof item === 'string'
                        ? toPersianNumber(item)
                        : `${item.name} (${toPersianNumber(item.num)})`}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              <TouchableOpacity
                style={[commonStyles.button, { backgroundColor: colors.danger, marginTop: 10 }]}
                onPress={() => setShowModal(false)}
              >
                <Text style={commonStyles.buttonText}>بستن</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </View>
    );
  };

  const saveChanges = async () => {
    try {
      const data = await AsyncStorage.getItem('students');
      const students = JSON.parse(data);

      const birthDate = `${toPersianNumber(birthYear)}/${toPersianNumber(birthMonth)}/${toPersianNumber(birthDay)}`;

      const updated = students.map(s =>
        s.id === student.id
          ? {
              ...s,
              firstName,
              lastName,
              fullName: `${firstName} ${lastName}`,
              fatherName,
              nationalCode,
              phone,
              address,
              weight: weight ? parseFloat(weight) : null,
              insuranceExpiry,
              birthDate,
            }
          : s
      );

      await AsyncStorage.setItem('students', JSON.stringify(updated));
      navigation.navigate('StudentProfile', { student: { ...student, ...updated.find(s => s.id === student.id) } });
    } catch (error) {
      alert('خطا در ویرایش');
    }
  };

  return (
    <ScrollView style={commonStyles.container}>
      <Text style={commonStyles.label}>نام</Text>
      <TextInput
        style={commonStyles.input}
        value={firstName}
        onChangeText={setFirstName}
        placeholder="مثال: علی"
      />

      <Text style={commonStyles.label}>نام خانوادگی</Text>
      <TextInput
        style={commonStyles.input}
        value={lastName}
        onChangeText={setLastName}
        placeholder="مثال: رضایی"
      />

      <Text style={commonStyles.label}>نام پدر</Text>
      <TextInput
        style={commonStyles.input}
        value={fatherName}
        onChangeText={setFatherName}
        placeholder="مثال: محمد"
      />

      <Text style={commonStyles.label}>کد ملی</Text>
      <TextInput
        style={commonStyles.input}
        value={nationalCode}
        onChangeText={(text) => setNationalCode(toEnglishNumber(text).replace(/[^0-9]/g, ''))}
        keyboardType="numeric"
        maxLength={10}
      />

      <Text style={[commonStyles.label, { marginTop: 8 }]}>تاریخ تولد</Text>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <CustomPicker
          label="روز"
          value={birthDay}
          items={days}
          onSelect={setBirthDay}
        />
        <CustomPicker
          label="ماه"
          value={birthMonth}
          items={months}
          onSelect={setBirthMonth}
        />
        <CustomPicker
          label="سال"
          value={birthYear}
          items={years}
          onSelect={setBirthYear}
        />
      </View>

      <Text style={commonStyles.label}>شماره تماس</Text>
      <TextInput
        style={commonStyles.input}
        value={phone}
        onChangeText={setPhone}
        placeholder="۰۹۱۲XXX"
        keyboardType="phone-pad"
      />

      <Text style={commonStyles.label}>آدرس</Text>
      <TextInput
        style={[commonStyles.input, { height: 80, textAlignVertical: 'top' }]}
        value={address}
        onChangeText={setAddress}
        placeholder="آدرس محل سکونت"
        multiline
        numberOfLines={3}
      />

      <Text style={commonStyles.label}>وزن (کیلوگرم)</Text>
      <TextInput
        style={commonStyles.input}
        value={weight}
        onChangeText={setWeight}
        placeholder="مثال: ۶۵"
        keyboardType="numeric"
      />

      <Text style={commonStyles.label}>اعتبار بیمه</Text>
      <TextInput
        style={commonStyles.input}
        value={insuranceExpiry}
        onChangeText={setInsuranceExpiry}
        placeholder="۱۴۰۴/۰۶/۳۰"
      />

      <TouchableOpacity
        style={[commonStyles.button, commonStyles.buttonPrimary, { marginTop: 20, marginBottom: 30 }]}
        onPress={saveChanges}
      >
        <Text style={commonStyles.buttonText}>💾 ذخیره تغییرات</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = {
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    backgroundColor: 'white',
    margin: 20,
    borderRadius: 12,
    padding: 16,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 16,
    color: colors.primary,
  },
  pickerItem: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  pickerItemText: {
    fontSize: 16,
    textAlign: 'center',
    color: colors.text,
  },
};

export default EditStudentScreen;
