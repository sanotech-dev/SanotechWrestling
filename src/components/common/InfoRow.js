import React from 'react';
import { View, Text } from 'react-native';

const InfoRow = ({ label, value }) => (
  <View style={{ flexDirection: 'row', justifyContent: 'space-between', padding: 12, borderBottomWidth: 1, borderBottomColor: '#eee' }}>
    <Text style={{ color: 'gray' }}>{value || '---'}</Text>
    <Text style={{ fontWeight: '500' }}>{label}</Text>
  </View>
);

export default InfoRow;
