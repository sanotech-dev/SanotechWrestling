import React, { useEffect } from 'react';
import { View, Text, Modal, TouchableOpacity } from 'react-native';
import { colors } from '../constants/colors';

const CustomAlert = ({ visible, message, type = 'success', onClose }) => {
  useEffect(() => {
    if (visible) {
      const timer = setTimeout(() => {
        onClose();
      }, 1500); // 1.5 ثانیه بعد خودکار بسته میشه

      return () => clearTimeout(timer);
    }
  }, [visible]);

  const getColor = () => {
    switch(type) {
      case 'success': return colors.success;
      case 'error': return colors.danger;
      case 'warning': return colors.warning;
      default: return colors.success;
    }
  };

  return (
    <Modal
      transparent={true}
      visible={visible}
      animationType="fade"
    >
      <View style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.5)'
      }}>
        <View style={{
          backgroundColor: 'white',
          padding: 20,
          borderRadius: 10,
          width: '80%',
          alignItems: 'center',
          borderTopWidth: 5,
          borderTopColor: getColor()
        }}>
          <Text style={{ fontSize: 18, marginBottom: 10 }}>{message}</Text>
        </View>
      </View>
    </Modal>
  );
};

export default CustomAlert;
