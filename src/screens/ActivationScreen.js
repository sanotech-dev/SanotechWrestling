import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert } from 'react-native';
import { colors } from '../constants/colors';
import { activateApp } from '../utils/activation';
import CustomAlert from '../components/CustomAlert';

const ActivationScreen = ({ navigation }) => {
  const [licenseKey, setLicenseKey] = useState('');
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [alertType, setAlertType] = useState('success');

  const handleActivate = async () => {
    if (!licenseKey.trim()) {
      setAlertMessage('لطفاً کد فعال‌سازی را وارد کنید');
      setAlertType('warning');
      setAlertVisible(true);
      return;
    }

    const success = await activateApp(licenseKey.trim());

    if (success) {
      setAlertMessage('✅ اپ با موفقیت فعال شد!');
      setAlertType('success');
      setAlertVisible(true);

      setTimeout(() => {
        navigation.replace('Home'); // برو به صفحه اصلی
      }, 1500);
    } else {
      setAlertMessage('❌ کد فعال‌سازی نامعتبر است');
      setAlertType('error');
      setAlertVisible(true);
      setTimeout(() => setAlertVisible(false), 1500);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, padding: 20, justifyContent: 'center' }}>
      {/* لوگو یا عنوان */}
      <View style={{ alignItems: 'center', marginBottom: 40 }}>
        <View style={{
          width: 100,
          height: 100,
          borderRadius: 50,
          backgroundColor: colors.primary,
          justifyContent: 'center',
          alignItems: 'center',
          marginBottom: 20
        }}>
          <Text style={{ fontSize: 50, color: 'white' }}>🏆</Text>
        </View>
        <Text style={{ fontSize: 24, fontWeight: 'bold', color: colors.primary }}>Sanotech Wrestling</Text>
        <Text style={{ fontSize: 16, color: 'gray', marginTop: 10, textAlign: 'center' }}>
          نسخه رایگان: ۱۰ شاگرد{'\n'}
          برای تعداد بیشتر، اپ رو فعال کن
        </Text>
      </View>

      {/* ورود کد */}
      <View style={{ backgroundColor: 'white', padding: 20, borderRadius: 16, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 10, elevation: 5 }}>
        <Text style={{ fontSize: 16, textAlign: 'right', marginBottom: 8 }}>کد فعال‌سازی:</Text>
        <TextInput
          style={{
            backgroundColor: '#f5f5f5',
            padding: 15,
            borderRadius: 10,
            textAlign: 'right',
            fontSize: 16,
            borderWidth: 1,
            borderColor: '#ddd'
          }}
          value={licenseKey}
          onChangeText={setLicenseKey}
          placeholder="کد فعال سازی را اینجا وارد کنید"
          autoCapitalize="characters"
        />

        <TouchableOpacity
          style={{
            backgroundColor: colors.secondary,
            padding: 16,
            borderRadius: 10,
            alignItems: 'center',
            marginTop: 20
          }}
          onPress={handleActivate}
        >
          <Text style={{ color: 'white', fontSize: 18, fontWeight: 'bold' }}>فعال‌سازی</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={{ marginTop: 15, alignItems: 'center' }}
          onPress={() => navigation.navigate('Home')}
        >
          <Text style={{ color: colors.primary }}>فعلاً بعداً</Text>
        </TouchableOpacity>
      </View>

      <CustomAlert
        visible={alertVisible}
        message={alertMessage}
        type={alertType}
        onClose={() => setAlertVisible(false)}
      />
    </View>
  );
};

export default ActivationScreen;
