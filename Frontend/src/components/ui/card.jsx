import * as React from "react"

export function Card({ children, className = "" }) {
  return (
    <div className={`rounded-2xl border bg-white shadow-md p-4 ${className}`}>
      {children}
    </div>
  )
}

export function CardHeader({ children, className = "" }) {
  return (
    <div className={`mb-2 font-semibold text-lg ${className}`}>
      {children}
    </div>
  )
}

export function CardTitle({ children, className = "" }) {
  return (
    <h2 className={`text-xl font-bold ${className}`}>
      {children}
    </h2>
  )
}

export function CardContent({ children, className = "" }) {
  return (
    <div className={`text-gray-700 ${className}`}>
      {children}
    </div>
  )
}

export function CardFooter({ children, className = "" }) {
  return (
    <div className={`mt-3 border-t pt-2 text-sm text-gray-500 ${className}`}>
      {children}
    </div>
  )
}
