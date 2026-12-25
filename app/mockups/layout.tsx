import { Shell } from '../../components/mockups/kit';

export const metadata = { title: 'Homepage mockups', robots: { index: false } };

export default function MockupLayout({ children }: {children: React.ReactNode}) {
  return <Shell>{children}</Shell>;
}
