import { Button } from "@/components/ui/button";
import { Wallet, User, LogOut, LayoutDashboard, UserCircle, HelpCircle, Bell } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { NavLink } from "@/components/NavLink";
import { useNotifications } from "@/hooks/useNotifications";
import { useResellerBotContext } from "@/hooks/useResellerBot";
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

export const ResellerHeader = () => {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const { botConfig } = useResellerBotContext();
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const theme = botConfig?.theme;
  const brandName = theme?.brand_name || botConfig?.bot_name || "Números Virtuais";
  const logoUrl = theme?.logo_url;
  const primaryColor = theme?.primary_color || "#10B981";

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
    <header 
      className="h-16 backdrop-blur-md sticky top-0 z-50 transition-all duration-300 border-b"
      style={{ 
        backgroundColor: `${primaryColor}15`,
        borderColor: `${primaryColor}30`
      }}
    >
      <div className="container mx-auto px-4 h-full">
        <div className="flex items-center justify-between h-full gap-2 md:gap-8">
          {/* Brand Logo/Name */}
          <div 
            className="cursor-pointer flex items-center gap-3"
            onClick={() => navigate("/")}
          >
            {logoUrl ? (
              <img 
                src={logoUrl} 
                alt={brandName} 
                className="h-10 w-auto object-contain"
              />
            ) : (
              <motion.span 
                className="text-xl md:text-2xl font-bold"
                style={{ color: primaryColor }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                {brandName}
              </motion.span>
            )}
          </div>

          {/* Navigation Menu */}
          {user && (
            <nav className="hidden md:flex items-center gap-1">
              <NavLink
                to="/services"
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                activeClassName="text-foreground"
                style={{ '--hover-bg': `${primaryColor}20` } as any}
              >
                Serviços
              </NavLink>
              <NavLink
                to="/recharge"
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                activeClassName="text-foreground"
              >
                Recarga
              </NavLink>
              <NavLink
                to="/support"
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                activeClassName="text-foreground"
              >
                Ajuda
              </NavLink>
            </nav>
          )}
          
          <div className="flex items-center gap-2 md:gap-4">
            {!user && (
              <Button 
                variant="outline" 
                size="sm"
                className="gap-2" 
                onClick={() => navigate("/support")}
              >
                <HelpCircle className="h-4 w-4" />
                <span className="hidden md:inline">Ajuda</span>
              </Button>
            )}

            {user && profile ? (
              <>
                {/* Balance */}
                <motion.div 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => navigate("/recharge")}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border cursor-pointer transition-all"
                  style={{ 
                    backgroundColor: `${primaryColor}10`,
                    borderColor: `${primaryColor}30`
                  }}
                >
                  <Wallet className="h-4 w-4" style={{ color: primaryColor }} />
                  <span className="font-semibold text-foreground text-sm">
                    R$ {parseFloat(String(profile.balance)).toFixed(2)}
                  </span>
                </motion.div>
                
                {/* User Menu */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="icon" className="h-9 w-9">
                      <User className="h-4 w-4" />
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
                                      <div className="h-2 w-2 rounded-full flex-shrink-0 mt-1" style={{ backgroundColor: primaryColor }} />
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
              <Button 
                onClick={() => navigate("/auth")}
                style={{ backgroundColor: primaryColor }}
                className="hover:opacity-90"
              >
                Entrar
              </Button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
