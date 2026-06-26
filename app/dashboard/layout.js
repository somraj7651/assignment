import { redirect } from 'next/navigation';
import { getSessionFromCookies } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import Sidebar from '@/components/Sidebar';

export default async function DashboardLayout({ children }) {
  const session = await getSessionFromCookies();
  if (!session) redirect('/login');

  await dbConnect();
  const user = await User.findById(session.sub).select('-passwordHash').lean();
  if (!user) redirect('/login');

  const safeUser = {
    id: user._id.toString(),
    name: user.name,
    role: user.role,
    registryId: user.registryId,
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar user={safeUser} />
      <main className="flex-1 p-8 lg:p-10 max-w-6xl">{children}</main>
    </div>
  );
}
