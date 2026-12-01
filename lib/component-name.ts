const digits = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];

// The React name an installed component exports, e.g. 3d-laptop-product-reveal -> ThreeDLaptopProductReveal.
// A leading digit is spelled out because an identifier cannot start with one.
export function componentName(id: string): string {
  const name = id.split('-').map(word => word[0].toUpperCase() + word.slice(1)).join('');
  const spelled = name.replace(/^(\d)(.?)/, (_, digit, next) => digits[Number(digit)] + next.toUpperCase());
  if (!/^[A-Z][A-Za-z0-9]*$/.test(spelled)) throw Error('Cannot make a component name from id: ' + id);
  return spelled;
}
