import { DatabaseIcon, Sparkles } from "lucide-react";

export function Header() {
  return (
    <header className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-purple-600 to-blue-600 dark:from-blue-900 dark:via-purple-900 dark:to-blue-900 text-white shadow-2xl bg-gradient-animate">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-white/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-white/10 rounded-full blur-3xl animate-pulse" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="flex items-start gap-4 sm:gap-6">
          <div className="flex-shrink-0 animate-float">
            <div className="flex items-center justify-center h-14 w-14 rounded-2xl bg-gradient-to-br from-white/20 to-white/10 backdrop-blur-sm border border-white/20 shadow-lg">
              <DatabaseIcon className="h-7 w-7 text-white" />
            </div>
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
                CHARUSAT University Result Scraper
              </h1>
              <Sparkles className="h-6 w-6 text-yellow-300 animate-bounce" />
            </div>
            <p className="mt-3 text-base sm:text-lg text-blue-100/90 font-medium">
              Automated Result Extraction Tool
            </p>
          </div>
        </div>
      </div>

      {/* Bottom border accent */}
      <div className="relative h-1 bg-gradient-to-r from-white/0 via-white/50 to-white/0" />
    </header>
  );
}
