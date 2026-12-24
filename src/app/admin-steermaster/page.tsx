import type { Metadata } from 'next';
import { Suspense } from 'react';
import { getAdminCatalogProducts, getCatalogTaxonomy } from '../../lib/catalog';
import { isCmsAuthenticated } from '../../lib/cmsAuth';
import { loginCms } from './actions';
import AdminDashboard from './AdminDashboard';
import LoginForm from './LoginForm';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Steermaster CMS',
  robots: {
    index: false,
    follow: false,
  },
};

function LoginError({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  if (!searchParams.error) return null;

  const message =
    searchParams.error === 'session'
      ? 'Please log in again.'
      : 'Invalid admin email or password.';

  return (
    <div className="mb-4 rounded-2xl border border-steer-red/20 bg-steer-red/5 px-4 py-3 text-sm font-medium text-steer-red">
      {message}
    </div>
  );
}

export default async function AdminSteermasterPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const authenticated = await isCmsAuthenticated();

  if (!authenticated) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f8f4ed] px-6 text-zinc-950">
        <div className="w-full max-w-sm">
          <LoginError searchParams={params} />
          <LoginForm action={loginCms} />
        </div>
      </main>
    );
  }

  const products = await getAdminCatalogProducts();
  const taxonomy = await getCatalogTaxonomy(products);
  return (
    <Suspense fallback={null}>
      <AdminDashboard products={products} taxonomy={taxonomy} />
    </Suspense>
  );
}
