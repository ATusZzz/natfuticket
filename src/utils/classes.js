export function replaceClasses(original, remove = [], add = []) {
  const classes = new Set(original.split(/\s+/).filter(Boolean));
  remove.forEach((name) => classes.delete(name));
  add.forEach((name) => classes.add(name));
  return [...classes].join(' ');
}

export function formatVND(amount) {
  return amount.toLocaleString('vi-VN') + 'đ';
}
