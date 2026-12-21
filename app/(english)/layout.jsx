import Document from '../document';

export default function EnglishLayout({ children }) {
  return <Document locale="en">{children}</Document>;
}
