import logo from "../assets/logo.png";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  ChevronDown,
  LogOutIcon,
  SquareMenu,
  X,
} from "lucide-react";
import { useEffect, useState, useRef } from "react";
import { getMe } from "../api/auth";
import { appLayoutStyles as s } from "../assets/dummyStyles";

const navItems = [
  { to: "/", label: "Dashboard" },
  { to: "/profile", label: "Profile" },
  { to: "/services", label: "Services" },
  { to: "/availability", label: "Availability" },
  { to: "/bookings", label: "Bookings" },
  { to: "/payments", label: "Payments" },
];

export default function AppLayout({ children }) {
  const navigate = useNavigate();
  const hasToken = Boolean(localStorage.getItem("token"));
  const [user, setUser] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickoutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickoutside);
    return () => document.removeEventListener("mousedown", handleClickoutside);
  }, []);

  useEffect(() => {
    if (hasToken) {
      getMe()
        .then(({ data }) => setUser(data?.user))
        .catch(() => {});
    }
  }, [hasToken]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const displayName = user?.businessName || user?.name || "My Business ";
  const avatarInitial = displayName.slice(0, 1).toUpperCase();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className={s.container}>
      <header className={s.header}>
        <div className={s.headerInner}>
          <Link to="/" className={s.logoLink}>
            <img src={logo} className={s.logoImg} />
            <span className={s.logoText}>BookOps</span>
          </Link>

          {/*  Desktop Navigation */}

          <nav className={s.navDesktop}>
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  isActive ? s.navLinkActive : s.navLinkInactive
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Right Section */}

          <div className={s.rightSection}>
            {hasToken ? (
              <div className={s.accountMenu} ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className={s.avatarButton}
                >
                  <div className={s.avatarCircle}>{avatarInitial}</div>
                  <span className={s.displayName}>{displayName}</span>
                  <ChevronDown
                    className={
                      dropdownOpen ? `${s.chevron} ${s.chevronOpen}` : s.chevron
                    }
                  />
                </button>

                {dropdownOpen && (
                  <div className={s.dropdown}>
                    <button
                      onClick={() => {
                        setDropdownOpen(false);
                        handleLogout();
                      }}
                      className={s.logoutButton}
                    >
                      <LogOutIcon className={s.logoutIcon} />
                      Log out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className={s.loginLink}>
                Log in
              </Link>
            )}

            {/* Mobile Menu Button */}

            <button
              type="button"
              className={s.mobileMenuButton}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              <span className={s.srOnly}> Open main menu</span>
              {mobileMenuOpen ? (
                <X className={s.mobileMenuIcon} aria-hidden="true" />
              ) : (
                <SquareMenu className={s.mobileMenuIcon} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/*  Mobile navigation Menu */}

        {mobileMenuOpen && (
          <div className={s.mobileNav}>
            <div className={s.mobileNavInner}>
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    isActive ? s.mobileNavLinkActive : s.mobileNavLinkInactive
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </div>
          </div>
        )}
      </header>

      <main className={s.main}>{children}</main>

      <footer className={s.footerBrandSection}>
        <div className={s.footerCard}>
          <div className={s.footerCardTop}>
            <div className={s.footerBrandMark}>
              <img src={logo} className={s.footerMiniLogo} />
              <span className={s.footerBrandName}>BookOps</span>
            </div>
          </div>
          <div className={s.footerRule} />
          <div>
            <div>
              <span className={s.footerCopyright}>
                &copy; 2026 BookOps. All right are reserved.
              </span>
              <div className={s.footerLinks}>
                <Link to="/privacy" className={s.footerLink}>
                  Privacy Policy
                </Link>
                <span className={s.footerSeparator}>.</span>
                <Link to="/terms" className={s.footerLink}>
                  {" "}
                  Terms of Service
                </Link>
              </div>
            </div>
          </div>

          {/* Apan barai ka rahal chai */}
          {/*  <div className={s.footerCreditWrapper}>
              <a href="" target="_blank" rel="noreferrrer">
                <img></img>
              </a>
            </div> */}
        </div>
        <div className={s.footerWatermarkWrapper}>
          <div className={s.footerLogoWatermark}>BookOps</div>
        </div>
      </footer>
    </div>
  );
}
