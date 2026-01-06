import { Button } from "@/components/ui/button";
import { Wallet, User, LogOut, LayoutDashboard, UserCircle, Shield, Smartphone, CreditCard, HelpCircle, Download, Gift, Bell, Store } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { useAdminRole } from "@/hooks/useAdminRole";
import { useIsBotAdmin } from "@/hooks/useIsBotAdmin";
import { NavLink } from "@/components/NavLink";
import { useNotifications } from "@/hooks/useNotifications";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useState } from "react";

export const Header = () => {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const { isAdmin } = useAdminRole();
  const { isBotAdmin, managedBots } = useIsBotAdmin();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const handleNotificationClick = (notification: any) => {
    markAsRead(notification.id);
    setNotificationsOpen(false);
    if (notification.activation_id) {
      navigate(`/activation/${notification.activation_id}`);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/auth");
  };

  return (
    <header className="h-16 bg-card/80 backdrop-blur-md sticky top-0 z-50 transition-all duration-300">
      <div className="container mx-auto px-4 h-full">
        <div className="flex items-center justify-between h-full gap-2 md:gap-8">
          <div 
            className="cursor-pointer relative scale-90 animate-header-fade-in"
            onClick={() => navigate("/")}
          >
            <div className="flex items-center gap-3 relative">
              {/* Glow effect - CSS animation */}
              <div className="absolute inset-0 bg-gradient-to-r from-primary/20 via-accent/20 to-primary/20 blur-xl animate-header-glow" />
              
              <span 
                className="text-xl md:text-3xl font-extrabold bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent relative z-10 animate-gradient-text"
                style={{ 
                  textShadow: "0 0 30px hsl(var(--primary) / 0.3)",
                }}
              >
                CHIP FÁCIL
              </span>
              
              <span 
                className="text-xl md:text-3xl font-extrabold text-white relative z-10 tracking-wider animate-header-bot-pulse"
                style={{
                  filter: "drop-shadow(0 0 8px hsl(var(--primary) / 0.6))",
                }}
              >
                BOT
              </span>
            </div>
          </div>

          {/* Navigation Menu - Only show when user is logged in */}
          {user && (
            <nav className="hidden md:flex items-center gap-1">
              <NavLink
                to="/services"
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors"
                activeClassName="text-primary bg-primary/10"
              >
                <Smartphone className="h-4 w-4" />
                Serviços
              </NavLink>
              <NavLink
                to="/recharge"
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors"
                activeClassName="text-primary bg-primary/10"
              >
                <CreditCard className="h-4 w-4" />
                Recarga
              </NavLink>
              <NavLink
                to="/dashboard"
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors"
                activeClassName="text-primary bg-primary/10"
              >
                <LayoutDashboard className="h-4 w-4" />
                Painel
              </NavLink>
              <NavLink
                to="/support"
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors"
                activeClassName="text-primary bg-primary/10"
              >
                <HelpCircle className="h-4 w-4" />
                Ajuda
              </NavLink>
              <NavLink
                to="/vender"
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors"
                activeClassName="text-primary bg-primary/10"
              >
                <Store className="h-4 w-4" />
                Vender
              </NavLink>
            </nav>
          )}
          
          <div className="flex items-center gap-2 md:gap-4">
            {/* Botão de Suporte - Apenas para usuários não logados */}
            {!user && (
              <Button 
                variant="outline" 
                size="sm"
                className="gap-2 border-muted-foreground/50 hover:border-muted-foreground flex" 
                onClick={() => navigate("/support")}
              >
                <HelpCircle className="h-4 w-4" />
                <span className="hidden md:inline">Ajuda</span>
              </Button>
            )}

            {user && profile ? (
              <>
                <div className="animate-referral-pulse">
                  <Button
                    onClick={() => navigate("/referrals")}
                    className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-bold shadow-lg hover:shadow-green-500/50 transition-all gap-1.5 h-8 px-3 md:h-10 md:px-4 hover-scale-button"
                  >
                    <Gift className="h-3.5 w-3.5 md:h-4 md:w-4" />
                    <span className="hidden sm:inline text-xs md:text-sm">Ganhe R$</span>
                  </Button>
                </div>

                <div 
                  onClick={() => navigate("/recharge")}
                  className="flex items-center gap-1.5 px-2 py-1.5 md:px-4 md:py-2 bg-gradient-to-r from-primary/10 to-primary/5 rounded-lg border border-primary/20 cursor-pointer transition-all hover:border-primary/40 hover:shadow-lg hover-scale-button"
                >
                  <div className="animate-wallet-wiggle">
                    <Wallet className="h-3.5 w-3.5 md:h-4 md:w-4 text-primary" />
                  </div>
                  <span className="font-semibold text-foreground text-xs md:text-sm">
                    R$ {parseFloat(String(profile.balance)).toFixed(2)}
                  </span>
                </div>
                
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="icon" className="h-8 w-8 md:h-10 md:w-10 hover-scale-button">
                      <User className="h-3.5 w-3.5 md:h-4 md:w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuLabel>
                      {profile.full_name || profile.email}
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <Sheet open={notificationsOpen} onOpenChange={setNotificationsOpen}>
                      <SheetTrigger asChild>
                        <DropdownMenuItem onSelect={(e) => {
                          e.preventDefault();
                          setNotificationsOpen(true);
                        }}>
                          <div className="flex items-center justify-between w-full">
                            <div className="flex items-center">
                              <Bell className="mr-2 h-4 w-4" />
                              Notificações
                            </div>
                            {unreadCount > 0 && (
                              <Badge variant="destructive" className="ml-2 h-5 w-5 flex items-center justify-center p-0 text-xs">
                                {unreadCount > 9 ? "9+" : unreadCount}
                              </Badge>
                            )}
                          </div>
                        </DropdownMenuItem>
                      </SheetTrigger>
                      <SheetContent>
                        <SheetHeader>
                          <SheetTitle className="flex items-center justify-between">
                            <span>Notificações</span>
                            {unreadCount > 0 && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={markAllAsRead}
                                className="text-xs"
                              >
                                Marcar todas como lidas
                              </Button>
                            )}
                          </SheetTitle>
                        </SheetHeader>
                        <ScrollArea className="h-[calc(100vh-100px)] mt-4">
                          {notifications.length === 0 ? (
                            <div className="p-8 text-center text-muted-foreground">
                              Nenhuma notificação
                            </div>
                          ) : (
                            <div className="divide-y">
                              {notifications.map((notification) => (
                                <button
                                  key={notification.id}
                                  onClick={() => handleNotificationClick(notification)}
                                  className={`w-full text-left p-4 hover:bg-accent transition-colors rounded-lg ${
                                    !notification.read ? "bg-accent/50" : ""
                                  }`}
                                >
                                  <div className="flex items-start justify-between gap-2">
                                    <div className="flex-1">
                                      <p className="font-semibold text-sm">{notification.title}</p>
                                      <p className="text-sm text-muted-foreground mt-1">
                                        {notification.message}
                                      </p>
                                      <p className="text-xs text-muted-foreground mt-2">
                                        {formatDistanceToNow(new Date(notification.created_at), {
                                          addSuffix: true,
                                          locale: ptBR,
                                        })}
                                      </p>
                                    </div>
                                    {!notification.read && (
                                      <div className="h-2 w-2 rounded-full bg-primary flex-shrink-0 mt-1" />
                                    )}
                                  </div>
                                </button>
                              ))}
                            </div>
                          )}
                      </ScrollArea>
                    </SheetContent>
                  </Sheet>
                  <DropdownMenuItem onClick={() => navigate("/dashboard")}>
                    <LayoutDashboard className="mr-2 h-4 w-4" />
                    Dashboard
                  </DropdownMenuItem>
                  {isBotAdmin && (
                    <DropdownMenuItem onClick={() => {
                      if (managedBots.length === 1) {
                        navigate(`/bot/${managedBots[0].id}/admin`);
                      } else {
                        navigate(`/bot/${managedBots[0].id}/admin`);
                      }
                    }}>
                      <Store className="mr-2 h-4 w-4" />
                      Revendedor
                    </DropdownMenuItem>
                  )}
                  {isAdmin && (
                    <DropdownMenuItem onClick={() => navigate("/admin/dashboard")}>
                      <Shield className="mr-2 h-4 w-4" />
                      Painel Admin
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem onClick={() => navigate("/profile")}>
                      <UserCircle className="mr-2 h-4 w-4" />
                      Perfil
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handleSignOut}>
                      <LogOut className="mr-2 h-4 w-4" />
                      Sair
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <Button onClick={() => navigate("/auth")} className="hover-scale-button">
                Entrar
              </Button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
