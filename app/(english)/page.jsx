import Home from '../home';
import { BranchStructuredData, pageMetadata } from '../search';

export const metadata = pageMetadata('en');

export default function EnglishHome() {
  return <><BranchStructuredData locale="en"/><Home locale="en"/></>;
}
