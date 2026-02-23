import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, FlatList, Switch, TextInput, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors } from '../constants/colors';
import { commonStyles } from '../styles/common';

const AttendanceScreen = ({ navigation }) => {
  const [students, setStudents] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toLocaleDateString('fa-IR'));
  const [clubDays, setClubDays] = useState([]);
  const [showSettings, setShowSettings] = useState(false);
  const [extraTimeEnabled, setExtraTimeEnabled] = useState(false);

  // تنظیمات باشگاه
  const [settings, setSettings] = useState({
    daysPerWeek: 3,
    daysPattern: 'even', // even, odd, custom
    customDays: [],
    extraTimeEnabled: false,
    extraTimeDays: [],
  });

  useEffect(() => {
    loadData();
    loadSettings();
  }, []);

  const loadData = async () => {
    try {
      const data = await AsyncStorage.getItem('students');
      if (data) setStudents(JSON.parse(data));

      const savedSettings = await AsyncStorage.getItem('clubSettings');
      if (savedSettings) setSettings(JSON.parse(savedSettings));
    } catch (error) {
      console.log('خطا در لود:', error);
    }
  };

  const loadSettings = () => {
    // محاسبه روزهای فعال بر اساس تنظیمات
    const today = new Date();
    const persianDate = today.toLocaleDateString('fa-IR');
    const dayOfMonth = parseInt(persianDate.split('/')[2]);

    let isOpen = false;
    if (settings.daysPattern === 'even') {
      isOpen = dayOfMonth % 2 === 0;
    } else if (settings.daysPattern === 'odd') {
      isOpen = dayOfMonth % 2 !== 0;
    }

    setClubDays([{ date: persianDate, isOpen, hasExtra: extraTimeEnabled }]);
  };

  const toggleAttendance = async (studentId) => {
    const updated = students.map(s => {
      if (s.id === studentId) {
        const attendance = s.attendance || [];
        const existing = attendance.find(a => a.date === selectedDate);

        if (existing) {
          existing.present = !existing.present;
        } else {
          attendance.push({ date: selectedDate, present: true });
        }

        return { ...s, attendance };
      }
      return s;
    });

    setStudents(updated);
    await AsyncStorage.setItem('students', JSON.stringify(updated));
  };

  const saveSettings = async () => {
    await AsyncStorage.setItem('clubSettings', JSON.stringify(settings));
    setShowSettings(false);
    loadSettings();
  };

  const DaySelector = () => (
    <View style={[commonStyles.card, { marginHorizontal: 0, marginBottom: 16 }]}>
      <Text style={commonStyles.title}>📅 تنظیمات روزهای باشگاه</Text>

      <Text style={commonStyles.label}>تعداد روز در هفته</Text>
      <View style={{ flexDirection: 'row', justifyContent: 'center', marginBottom: 16 }}>
        {[1, 2, 3, 4, 5, 6, 7].map(num => (
          <TouchableOpacity
            key={num}
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: settings.daysPerWeek === num ? colors.primary : '#f0f0f0',
              justifyContent: 'center',
              alignItems: 'center',
              margin: 4
            }}
            onPress={() => setSettings({...settings, daysPerWeek: num})}
          >
            <Text style={{ color: settings.daysPerWeek === num ? 'white' : colors.text }}>
              {num}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={commonStyles.label}>الگوی روزها</Text>
      <View style={{ flexDirection: 'row', justifyContent: 'space-around', marginBottom: 16 }}>
        {['even', 'odd', 'custom'].map(pattern => (
          <TouchableOpacity
            key={pattern}
            style={{
              padding: 10,
              borderRadius: 20,
              backgroundColor: settings.daysPattern === pattern ? colors.primary : '#f0f0f0',
              minWidth: 80,
              alignItems: 'center'
            }}
            onPress={() => setSettings({...settings, daysPattern: pattern})}
          >
            <Text style={{ color: settings.daysPattern === pattern ? 'white' : colors.text }}>
              {pattern === 'even' ? 'روزهای زوج' : pattern === 'odd' ? 'روزهای فرد' : 'دلخواه'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Text>تایم فوق‌العاده</Text>
        <Switch
          value={settings.extraTimeEnabled}
          onValueChange={(value) => setSettings({...settings, extraTimeEnabled: value})}
        />
      </View>

      <TouchableOpacity
        style={[commonStyles.button, commonStyles.buttonPrimary]}
        onPress={saveSettings}
      >
        <Text style={commonStyles.buttonText}>ذخیره تنظیمات</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={commonStyles.container}>
      {/* هدر با تاریخ و تنظیمات */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <TouchableOpacity onPress={() => setShowSettings(!showSettings)}>
          <Text style={{ fontSize: 24 }}>⚙️</Text>
        </TouchableOpacity>
        <Text style={{ fontSize: 18, fontWeight: 'bold' }}>{selectedDate}</Text>
        <TouchableOpacity>
          <Text style={{ fontSize: 24 }}>📅</Text>
        </TouchableOpacity>
      </View>

      {/* تنظیمات (اگر فعال باشه) */}
      {showSettings && <DaySelector />}

      {/* وضعیت امروز باشگاه */}
      {clubDays.map((day, index) => (
        <View key={index} style={[commonStyles.card, { marginHorizontal: 0, backgroundColor: day.isOpen ? colors.success + '20' : colors.danger + '20' }]}>
          <Text style={{ fontSize: 16, textAlign: 'center' }}>
            باشگاه امروز {day.isOpen ? 'باز است' : 'تعطیل است'}
          </Text>
          {day.hasExtra && (
            <Text style={{ fontSize: 14, textAlign: 'center', color: colors.accent, marginTop: 4 }}>
              ⏰ تایم فوق‌العاده: ۱۸-۲۰
            </Text>
          )}
        </View>
      ))}

      {/* لیست شاگردان برای حضور و غیاب */}
      <FlatList
        data={students}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          const attendance = item.attendance || [];
          const isPresent = attendance.find(a => a.date === selectedDate)?.present;

          return (
            <View style={[commonStyles.card, { marginHorizontal: 0, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}>
              <View>
                <Text style={{ fontSize: 16, fontWeight: 'bold' }}>{item.name}</Text>
                <Text style={{ color: 'gray' }}>{item.phone}</Text>
              </View>

              <TouchableOpacity
                style={{
                  padding: 10,
                  borderRadius: 8,
                  backgroundColor: isPresent ? colors.success : colors.danger,
                  minWidth: 80,
                  alignItems: 'center'
                }}
                onPress={() => toggleAttendance(item.id)}
              >
                <Text style={{ color: 'white' }}>
                  {isPresent ? 'حاضر' : 'غایب'}
                </Text>
              </TouchableOpacity>
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={{ padding: 32, alignItems: 'center' }}>
            <Text>هیچ شاگردی یافت نشد</Text>
          </View>
        }
      />
    </View>
  );
};

export default AttendanceScreen;
