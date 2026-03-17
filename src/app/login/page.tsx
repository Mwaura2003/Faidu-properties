import Link from 'next/link'
import { login } from '../actions/auth'

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ message: string }>
}) {
  const { message } = await searchParams

  return (
    <div className="min-h-screen flex items-center justify-center bg-brand-bg px-4 py-12">
      <div className="w-full max-w-md glass-card rounded-2xl p-8 shadow-soft">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-heading font-bold text-brand-green">Welcome Back</h2>
          <p className="text-brand-text-light mt-2">Sign in to your Faidu account</p>
        </div>

        <form className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-brand-text mb-2" htmlFor="email">
              Email Address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              placeholder="you@example.com"
              className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-gold focus:border-transparent transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-brand-text mb-2" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-gold focus:border-transparent transition-all"
            />
          </div>

          {message && (
            <div className="p-4 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm text-center">
              {message}
            </div>
          )}

          <button
            formAction={login}
            className="w-full py-3 px-4 bg-brand-green text-white rounded-lg font-medium hover:bg-brand-green/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-green transition-all shadow-hover"
          >
            Sign In
          </button>
          
          <p className="text-[10px] text-center text-brand-text-light/70 px-4">
             By signing in, you agree to our <Link href="#" className="underline hover:text-brand-green">Terms of Service</Link> and <a href="https://docs.google.com/document/d/1Cm0Aw9ZDl8U3QXa0xWbvKw4P1Zkxq86s4UDM9TRcvi8/edit?usp=sharing" target="_blank" rel="noopener noreferrer" className="underline hover:text-brand-green">Privacy Policy</a>.
          </p>
        </form>

        <p className="mt-8 text-center text-sm text-brand-text-light">
          Don't have an account?{' '}
          <Link href="/signup" className="text-brand-gold hover:text-brand-green font-medium transition-colors">
            Sign up now
          </Link>
        </p>
      </div>
    </div>
  )
}
