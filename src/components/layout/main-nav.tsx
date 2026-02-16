'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuthStore } from '@/store/auth'
import {
  BookOpen,
  GraduationCap,
  Home,
  LayoutDashboard,
  LogOut,
  Settings,
  User,
  Users,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { ThemeToggle } from '@/components/layout/theme-toggle'

export function MainNav() {
  const pathname = usePathname()
  const { user, logout } = useAuthStore()

  const navigation = [
    { name: 'Home', href: '/', icon: Home, roles: ['learner', 'instructor', 'admin'] },
    {
      name: 'My Courses',
      href: '/dashboard',
      icon: BookOpen,
      roles: ['learner', 'instructor', 'admin'],
    },
    { name: 'Browse', href: '/courses', icon: GraduationCap, roles: ['learner', 'instructor', 'admin'] },
    {
      name: 'Teach',
      href: '/instructor',
      icon: LayoutDashboard,
      roles: ['instructor', 'admin'],
    },
    { name: 'Admin', href: '/admin', icon: Users, roles: ['admin'] },
  ]

  const filteredNav = navigation.filter((item) => !item.roles || item.roles.includes(user?.role || 'learner'))

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        <div className="mr-8 flex items-center space-x-2">
          <GraduationCap className="h-6 w-6" />
          <Link href="/" className="text-xl font-bold">
            Sinau 2.0
          </Link>
        </div>

        <nav className="flex flex-1 items-center space-x-6 text-sm font-medium">
          {filteredNav.map((item) => {
            const Icon = item.icon
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center space-x-2 transition-colors hover:text-foreground/80',
                  pathname === item.href ? 'text-foreground' : 'text-foreground/60'
                )}
              >
                <Icon className="h-4 w-4" />
                <span>{item.name}</span>
              </Link>
            )
          })}
        </nav>

        <div className="flex items-center space-x-4">
          <ThemeToggle />
          {user ? (
            <>
              <Link href="/profile">
                <Button variant="ghost" size="icon">
                  <User className="h-5 w-5" />
                </Button>
              </Link>
              <Link href="/settings">
                <Button variant="ghost" size="icon">
                  <Settings className="h-5 w-5" />
                </Button>
              </Link>
              <Button variant="ghost" size="sm" onClick={logout}>
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </Button>
            </>
          ) : (
            <>
              <Link href="/auth/login">
                <Button variant="ghost" size="sm">
                  Login
                </Button>
              </Link>
              <Link href="/auth/register">
                <Button size="sm">Sign Up</Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
