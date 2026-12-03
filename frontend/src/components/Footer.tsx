import { Link } from "react-router-dom";

const year = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="mx-4 mb-4 border-t border-divider">
      <div className="flex flex-col items-center justify-between gap-3 px-4 pt-3 text-xs text-muted sm:flex-row sm:px-6">
        <span>© {year} AutoWallet</span>

        <nav className="flex items-center gap-6 font-medium">
          <Link to="/privacy" className="transition-colors hover:text-forest">
            Privacy Policy
          </Link>
          <Link to="/terms" className="transition-colors hover:text-forest">
            Terms of Service
          </Link>
        </nav>
      </div>
    </footer>
  );
}
