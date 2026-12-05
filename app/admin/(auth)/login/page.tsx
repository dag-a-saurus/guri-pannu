import { LoginForm } from "./LoginForm";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; expired?: string }> }) {
  const sp = await searchParams;
  return (
    <>
      <h1 className="text-2xl font-bold">Admin Login</h1>
      <p className="mb-6 mt-1 text-sm text-slate-600">Sign in to manage products, stock and settings.</p>
      <LoginForm next={sp.next ?? "/admin"} expired={sp.expired === "1"} />
    </>
  );
}
