import type { ReactNode } from "react"
import { useAuth } from "../../hooks/useAuth"
import { NavigationMenu } from "./NavigationMenu"


interface LayoutProps {
  children: ReactNode
}

export const Layout = ({ children }: LayoutProps) => {
  const { user } = useAuth()

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b sticky top-0 bg-background z-10">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="text-xl font-bold text-primary">{import.meta.env.VITE_APP_NAME}</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">{user?.nom} {user?.prenom}</span>
          </div>
        </div>
      </header>
      <div className="flex-1 flex">
        <aside className="w-64 border-r hidden md:block p-4">
          <NavigationMenu />
        </aside>
        <main className="flex-1 p-4 md:p-6 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  )
}