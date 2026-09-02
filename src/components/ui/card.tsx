
function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>{children}</div>
  )
}

function CardHeader({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>{children}</div>
  )
}

function CardContent({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>{children}</div>
  )
}

function CardTitle({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <h2 className={className}>{children}</h2>
  )
}

function CardDescription({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={className}>{children}</p>
  )
}

export { Card,CardHeader, CardContent, CardTitle, CardDescription }