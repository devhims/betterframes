import LiquidPage from '../../components/mockups/liquid/liquid-page';
import Login from './login';

export const metadata = {
  title:'Sign in',
  description:'Sign in to Better Frames. Pro components launch soon.',
  robots:{index:false},
};

export default function LoginPage() {
  return <LiquidPage homepage staticGlass><Login/></LiquidPage>;
}
