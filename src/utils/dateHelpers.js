import { toEnglishNumber, toPersianNumber } from './numberConverter';

export const calculateAge = (birthDate) => {
  if (!birthDate || birthDate.length < 10) return 'نامشخص';
  try {
    const parts = birthDate.split('/');
    if (parts.length !== 3) return 'نامشخص';

    const year = parseInt(toEnglishNumber(parts[0]));
    const month = parseInt(toEnglishNumber(parts[1]));
    const day = parseInt(toEnglishNumber(parts[2]));

    const today = new Date();
    const persianYear = today.getFullYear() - 621;
    let age = persianYear - year;

    if (month > (today.getMonth() + 1)) age--;

    return age > 0 ? toPersianNumber(age) + ' سال' : 'نامشخص';
  } catch (error) {
    return 'نامشخص';
  }
};

export const getUWWCategory = (birthDate) => {
  const ageStr = calculateAge(birthDate);
  const age = parseInt(toEnglishNumber(ageStr));

  if (isNaN(age)) return 'نامشخص';
  if (age <= 14) return 'نونهالان';
  if (age <= 16) return 'نوجوانان';
  if (age <= 19) return 'جوانان';
  if (age <= 22) return 'امیدها';
  return 'بزرگسالان';
};
