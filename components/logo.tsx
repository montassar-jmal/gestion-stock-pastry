"use client"

import Link from "next/link"
import Image from "next/image"

interface LogoProps {
  className?: string
  size?: "sm" | "md" | "lg"
  showText?: boolean
  href?: string
  imagePath?: string
}

export default function Logo({ className = "", size = "md", showText = false, href = "/", imagePath = "/logo.png" }: LogoProps) {
  const sizeClasses = {
    sm: "w-24 h-24",
    md: "w-32 h-32",
    lg: "w-40 h-40",
  }

  const textSizes = {
    sm: { title: "text-lg", subtitle: "text-xs", year: "text-[10px]" },
    md: { title: "text-xl", subtitle: "text-sm", year: "text-xs" },
    lg: { title: "text-2xl", subtitle: "text-base", year: "text-sm" },
  }

  const logoContent = (
    <div className={`flex items-center gap-3 ${className}`}>
      {/* Logo Image */}
      <div className={`${sizeClasses[size]} flex-shrink-0 relative`}>
        <Image
          src={imagePath}
          alt="Madame Daoud Logo"
          fill
          className="object-contain"
          priority
          sizes={`${size === "sm" ? "96px" : size === "md" ? "128px" : "160px"}`}
        />
      </div>

      {/* Texte à côté du logo (optionnel) */}
      {showText && (
        <div className="flex flex-col">
          <h1 className={`${textSizes[size].title} font-bold text-stone-800`}>
            Madame Daoud
          </h1>
          <p className={`${textSizes[size].subtitle} text-stone-600 font-medium`}>
            Pâtisserie Artisanale
          </p>
          <p className={`${textSizes[size].year} text-stone-500`}>
            Depuis 1996
          </p>
        </div>
      )}
    </div>
  )

  if (href) {
    return (
      <Link href={href} className="hover:opacity-80 transition-opacity">
        {logoContent}
      </Link>
    )
  }

  return logoContent
}

