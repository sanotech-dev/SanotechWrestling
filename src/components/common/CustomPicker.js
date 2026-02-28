import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal, ScrollView } from 'react-native';
import { colors } from '../../constants/colors';
import { commonStyles } from '../../styles/common';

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
          {value ? value : 'انتخاب'}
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
                    {typeof item === 'string' ? item : `${item.name} (${item.num})`}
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

export default CustomPicker;
