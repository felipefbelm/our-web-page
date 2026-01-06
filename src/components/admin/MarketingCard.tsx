import { forwardRef } from "react";
import { format as formatDate } from "date-fns";
import { ptBR } from "date-fns/locale";
import { CheckCircle, Smartphone, Shield } from "lucide-react";
import { cn } from "@/lib/utils";
import { getCircleLogo } from "@/lib/circleLogos";
import logo from "@/assets/logo.png";

export type CardFormat = "default" | "story" | "square";

interface MarketingCardProps {
  activation: {
    service_name: string;
    service_code: string;
    price: number;
    created_at: string;
    status: string;
    phone_number?: string | null;
    profiles?: { full_name: string | null; email: string } | null;
  };
  showPrivacy?: boolean;
  theme?: "gradient" | "dark" | "light";
  cardFormat?: CardFormat;
}

export const MarketingCard = forwardRef<HTMLDivElement, MarketingCardProps>(
  ({ activation, showPrivacy = false, theme = "gradient", cardFormat = "default" }, ref) => {
    const CircleLogo = getCircleLogo(activation.service_code);

    const formatStyles = {
      default: "w-[400px]",
      story: "w-[360px] min-h-[640px]",
      square: "w-[400px] h-[400px]",
    };
    
    const getClientName = () => {
      const name = activation.profiles?.full_name || activation.profiles?.email || "Cliente";
      if (showPrivacy && name.length > 3) {
        const parts = name.split(" ");
        if (parts.length > 1) {
          return `${parts[0]} ${parts[1][0]}.`;
        }
        return `${name.substring(0, 3)}***`;
      }
      return name;
    };

    const getStatusInfo = () => {
      switch (activation.status) {
        case "completed":
          return { text: "CONCLUÍDO", color: "text-emerald-400", bg: "bg-emerald-500/20" };
        case "pending":
        case "waiting_sms":
          return { text: "EM ANDAMENTO", color: "text-yellow-400", bg: "bg-yellow-500/20" };
        case "cancelled":
          return { text: "CANCELADO", color: "text-red-400", bg: "bg-red-500/20" };
        default:
          return { text: "PROCESSANDO", color: "text-blue-400", bg: "bg-blue-500/20" };
      }
    };

    const statusInfo = getStatusInfo();

    const themeClasses = {
      gradient: "bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900",
      dark: "bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-900",
      light: "bg-gradient-to-br from-slate-100 via-white to-slate-100",
    };

    const textClasses = {
      gradient: "text-white",
      dark: "text-white",
      light: "text-zinc-900",
    };

    const mutedClasses = {
      gradient: "text-emerald-200/70",
      dark: "text-zinc-400",
      light: "text-zinc-500",
    };

    const isStory = cardFormat === "story";
    const isSquare = cardFormat === "square";

    return (
      <div
        ref={ref}
        className={cn(
          "rounded-3xl shadow-2xl relative overflow-hidden flex flex-col",
          formatStyles[cardFormat],
          isSquare ? "p-5" : "p-8",
          themeClasses[theme]
        )}
      >
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2" />
        </div>

        {/* Content */}
        <div className={cn(
          "relative z-10 flex flex-col flex-1",
          isSquare ? "space-y-3" : isStory ? "space-y-6 justify-between" : "space-y-6"
        )}>
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img src={logo} alt="Chip Fácil" className={cn(isSquare ? "h-8" : "h-10", "w-auto")} />
            </div>
            <div className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-full font-semibold",
              isSquare ? "text-[10px]" : "text-xs",
              theme === "light" ? "bg-emerald-100 text-emerald-700" : "bg-emerald-500/20 text-emerald-300"
            )}>
              <Shield className={cn(isSquare ? "w-3 h-3" : "w-3.5 h-3.5")} />
              Verificado
            </div>
          </div>

          {/* Divider - hidden on square */}
          {!isSquare && (
            <div className={cn(
              "h-px w-full",
              theme === "light" ? "bg-zinc-200" : "bg-white/10"
            )} />
          )}

          {/* Client Info */}
          <div className={cn("flex items-center", isSquare ? "gap-3" : "gap-4")}>
            <div className={cn(
              "rounded-full flex items-center justify-center font-bold",
              isSquare ? "w-10 h-10 text-base" : "w-14 h-14 text-xl",
              theme === "light" ? "bg-emerald-100 text-emerald-700" : "bg-white/10 text-white"
            )}>
              {getClientName().charAt(0).toUpperCase()}
            </div>
            <div>
              <p className={cn(
                "font-semibold",
                isSquare ? "text-sm" : "text-lg",
                textClasses[theme]
              )}>
                {getClientName()}
              </p>
              <p className={cn(isSquare ? "text-xs" : "text-sm", mutedClasses[theme])}>
                {formatDate(new Date(activation.created_at), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
              </p>
            </div>
          </div>

          {/* Service */}
          <div className={cn(
            "rounded-2xl text-center",
            isSquare ? "p-3 space-y-2" : "p-5 space-y-3",
            isStory && "flex-1 flex flex-col justify-center",
            theme === "light" ? "bg-zinc-100" : "bg-black/20"
          )}>
            <div className={cn(
              "mx-auto rounded-2xl flex items-center justify-center",
              isSquare ? "w-12 h-12" : "w-16 h-16",
              theme === "light" ? "bg-white shadow-lg" : "bg-white/10"
            )}>
              {CircleLogo ? (
                <CircleLogo className={cn(isSquare ? "w-10 h-10" : "w-14 h-14")} />
              ) : (
                <Smartphone className={cn(isSquare ? "w-6 h-6" : "w-9 h-9", "text-emerald-500")} />
              )}
            </div>
            <p className={cn(
              "font-semibold",
              isSquare ? "text-sm" : "text-lg",
              textClasses[theme]
            )}>
              {activation.service_name}
            </p>
            {activation.phone_number && !isSquare && (
              <p className={cn("text-sm font-mono", mutedClasses[theme])}>
                {activation.phone_number}
              </p>
            )}
          </div>

          {/* Price */}
          <div className={cn("text-center", isSquare ? "space-y-1" : "space-y-2")}>
            <p className={cn(
              "uppercase tracking-wider",
              isSquare ? "text-xs" : "text-sm",
              mutedClasses[theme]
            )}>
              Valor Pago
            </p>
            <p className={cn(
              "font-bold",
              isSquare ? "text-2xl" : isStory ? "text-5xl" : "text-4xl",
              theme === "light" ? "text-emerald-600" : "text-emerald-400"
            )}>
              R$ {Number(activation.price).toFixed(2)}
            </p>
          </div>

          {/* Status Badge */}
          <div className="flex justify-center">
            <div className={cn(
              "flex items-center gap-2 rounded-full font-semibold",
              isSquare ? "px-3 py-1.5 text-xs" : "px-5 py-2.5 text-sm",
              statusInfo.bg,
              statusInfo.color
            )}>
              <CheckCircle className={cn(isSquare ? "w-3 h-3" : "w-4 h-4")} />
              {statusInfo.text}
            </div>
          </div>

          {/* Footer */}
          <div className={cn(
            "text-center border-t",
            isSquare ? "pt-2" : "pt-4",
            theme === "light" ? "border-zinc-200" : "border-white/10"
          )}>
            <p className={cn(
              "font-medium tracking-wider",
              isSquare ? "text-[10px]" : "text-xs",
              mutedClasses[theme]
            )}>
              chipfacil.com.br
            </p>
          </div>
        </div>
      </div>
    );
  }
);

MarketingCard.displayName = "MarketingCard";
