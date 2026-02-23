export const wrestlingLevels = [
  { id: 'beginner', title: 'مبتدی', color: '#4CAF50' },
  { id: 'intermediate', title: 'متوسط', color: '#2196F3' },
  { id: 'advanced', title: 'پیشرفته', color: '#FF9800' },
  { id: 'senior', title: 'ارشد', color: '#9C27B0' },
  { id: 'pro', title: 'حرفه‌ای', color: '#F44336' },
];

export const getAgeFromBirthDate = (birthDate) => {
  if (!birthDate) return null;
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
};

export const calculateUWWCategory = (birthDate) => {
  const age = getAgeFromBirthDate(birthDate);
  if (age <= 14) return 'نونهالان';
  if (age <= 16) return 'نوجوانان';
  if (age <= 19) return 'جوانان';
  if (age <= 22) return 'امیدها';
  return 'بزرگسالان';
};
