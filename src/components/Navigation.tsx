import { useState } from "react";
import { NavLink } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge, CheckCircle, Copy, Menu, Shield, Wallet, X } from "lucide-react";
import { useAppKit, useAppKitAccount } from "@reown/appkit/react";

export function Navigation() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isConnected, address, status } = useAppKitAccount();
  const { open } = useAppKit();

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    setMobileMenuOpen(false);
  };

  return (
    <nav className="relative z-50 border-b border-border/30 bg-background/95 backdrop-blur-sm">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <NavLink 
            to="/" 
            className="flex items-center gap-2 hover:opacity-80 transition-opacity"
          >
            <div className="w-46 flex items-center justify-center">
              <img src="/credify-logo.png" alt="Credify Logo" />
            </div>
          </NavLink>
          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            <button 
              onClick={() => scrollToSection('features')} 
              className="text-sm hover:text-primary transition-colors font-medium"
            >
              Features
            </button>
            <button 
              onClick={() => scrollToSection('how-it-works')} 
              className="text-sm hover:text-primary transition-colors font-medium"
            >
              How It Works
            </button>
            <NavLink 
              to="/marketplace" 
              className={({ isActive }) => 
                `text-sm hover:text-primary transition-colors font-medium ${isActive ? 'text-primary' : ''}`
              }
            >
              Marketplace
            </NavLink>
            <NavLink 
              to="/vendor-login" 
              className={({ isActive }) => 
                `text-sm hover:text-primary transition-colors font-medium ${isActive ? 'text-primary' : ''}`
              }
            >
              Vendor Login
            </NavLink>
            <div className="py-2">
            <div className="flex flex-col gap-2">
        { isConnected ? (
          <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 glass px-3 py-1.5 rounded-lg">
                <Shield className="h-4 w-4 text-green-500" />
                <span className="text-sm font-mono">{address?.slice(0, 4) + "...." + address?.slice(-4)}</span>
                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={async () => await navigator.clipboard.writeText(address?.toString() || '')}>
                  <Copy className="h-3 w-3" />
                </Button>
              </div>
            <Badge  className="gradient-trust text-white">
              <CheckCircle className="w-3 h-3 mr-1" />
              Connected
            </Badge>
            <Button variant="ghost" size="sm" onClick={() => open()}>
              Disconnect
            </Button>
          </div>
        ) : (
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.preventDefault();
                open();
              }}
              disabled={status === "connecting"}
              className={status === "connecting" ? "animate-pulse" : ""}
            >
              <Wallet className="h-4 w-4 mr-2" />
              {status === "connecting" ? "Connecting..." : "Connect Wallet"}
            </Button>
          </>
        )}
      </div>
              </div>
          </div>
          
          {/* Mobile Navigation */}
          <div className="md:hidden">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>
        
        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-border/30 mt-4 pt-4 pb-4 space-y-4">
            <div className="flex flex-col space-y-3">
              <button 
                onClick={() => scrollToSection('features')} 
                className="text-sm hover:text-primary transition-colors py-2 text-left font-medium"
              >
                Features
              </button>
              <button 
                onClick={() => scrollToSection('how-it-works')} 
                className="text-sm hover:text-primary transition-colors py-2 text-left font-medium"
              >
                How It Works
              </button>
              <NavLink 
                to="/marketplace" 
                className={({ isActive }) => 
                  `text-sm hover:text-primary transition-colors py-2 text-left font-medium ${isActive ? 'text-primary' : ''}`
                }
                onClick={() => setMobileMenuOpen(false)}
              >
                Marketplace
              </NavLink>
              <NavLink 
                to="/vendor-login" 
                className={({ isActive }) => 
                  `text-sm hover:text-primary transition-colors py-2 text-left font-medium ${isActive ? 'text-primary' : ''}`
                }
                onClick={() => setMobileMenuOpen(false)}
              >
                Vendor Login
              </NavLink>
              <div className="py-2">
                <div className="flex flex-col gap-2">
        { isConnected ? (
          <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 glass px-3 py-1.5 rounded-lg">
                <Shield className="h-4 w-4 text-green-500" />
                <span className="text-sm font-mono">{address?.slice(0, 4) + "...." + address?.slice(-4)}</span>
                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={async () => await navigator.clipboard.writeText(address?.toString() || '')}>
                  <Copy className="h-3 w-3" />
                </Button>
              </div>
            <Badge  className="gradient-trust text-white">
              <CheckCircle className="w-3 h-3 mr-1" />
              Connected
            </Badge>
            <Button variant="ghost" size="sm" onClick={() => open()}>
              Disconnect
            </Button>
          </div>
        ) : (
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.preventDefault();
                open();
              }}
              disabled={status === "connecting"}
              className={status === "connecting" ? "animate-pulse" : ""}
            >
              <Wallet className="h-4 w-4 mr-2" />
              {status === "connecting" ? "Connecting..." : "Connect Wallet"}
            </Button>
          </>
        )}
      </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}