import { AdminProvider } from '@/components/admin/AdminProvider';
import { EditorFrame } from '@/components/admin/EditorFrame';

/** Every editor page needs the GitHub key; without one, the sign-in screen shows instead. */
export default function EditorLayout({ children }: LayoutProps<'/admin'>) {
  return (
    <AdminProvider>
      <EditorFrame>{children}</EditorFrame>
    </AdminProvider>
  );
}
