const year = new Date().getFullYear()

export default function ProfileFooter() {
  return (
    <footer className="border-t border-home-outline bg-white py-6">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 text-sm text-home-secondary-text sm:flex-row sm:px-6 lg:px-8">
        <p>© {year} Readora</p>
        <div className="flex items-center gap-6">
          <a href="/help" className="hover:text-home-dark-text">
            Help
          </a>
          <a href="/privacy" className="hover:text-home-dark-text">
            Privacy
          </a>
          <a href="/terms" className="hover:text-home-dark-text">
            Terms
          </a>
        </div>
      </div>
    </footer>
  )
}
