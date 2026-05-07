import { Navbar } from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import DashboardClient from '@/components/DashboardClient';

export default async function Page({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white selection:bg-blue-500/30">
      {/* 1. Navbar */}
      <Navbar username={username} />

      <div className="max-w-[1400px] mx-auto flex gap-6 px-4">
        {/* 2. Sidebar */}
        <Sidebar />

        {/* 3. Main Content Area */}
        <main className="flex-1 pt-28 lg:ml-64">
          <DashboardClient username={username} />
        </main>
      </div>
    </div>
  );
}