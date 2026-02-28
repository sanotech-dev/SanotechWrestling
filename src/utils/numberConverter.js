// تبدیل اعداد انگلیسی به فارسی
export const toPersianNumber = (num) => {
  if (num === null || num === undefined || num === '') return '';
  const persianDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return num.toString().replace(/\d/g, (d) => persianDigits[parseInt(d)]);
};

// تبدیل اعداد فارسی به انگلیسی
export const toEnglishNumber = (str) => {
  if (!str) return '';
  const persianDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  let result = str.toString();
  persianDigits.forEach((p, i) => {
    result = result.replace(new RegExp(p, 'g'), i.toString());
  });
  return result;
};
