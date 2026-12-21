import Home from '../../home';
import { BranchStructuredData, pageMetadata } from '../../search';

export const metadata = pageMetadata('ar');

export default function ArabicHome() {
  return <><BranchStructuredData locale="ar"/><Home locale="ar"/></>;
}
