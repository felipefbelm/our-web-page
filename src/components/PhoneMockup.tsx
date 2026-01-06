import { motion } from "framer-motion";
import { MessageCircle } from "lucide-react";

export const PhoneMockup = () => {
  return (
    <div className="relative w-full max-w-sm mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 50, rotateY: -15 }}
        animate={{ opacity: 1, y: 0, rotateY: 0 }}
        transition={{ duration: 1, delay: 0.3, type: "spring", stiffness: 100 }}
        className="relative"
        style={{ 
          transformStyle: "preserve-3d",
          perspective: "1500px"
        }}
        whileHover={{ 
          rotateY: 5,
          rotateX: -5,
          transition: { duration: 0.3 }
        }}
      >
        {/* Phone Shadow */}
        <div className="absolute inset-0 bg-black/30 blur-3xl transform translate-y-8 scale-95 rounded-[3rem]" />

        {/* Phone Frame - Modern Premium Design */}
        <div className="relative mx-auto w-[320px] h-[640px] bg-gradient-to-br from-gray-900 via-gray-800 to-black rounded-[3.5rem] shadow-2xl border-[6px] border-gray-950 overflow-hidden">
          
          {/* Glass Reflection Effect */}
          <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-transparent opacity-50 rounded-[3rem]" />
          
          {/* Side Buttons - Right */}
          <div className="absolute right-0 top-32 w-1 h-16 bg-gradient-to-b from-gray-700 to-gray-800 rounded-l shadow-inner" />
          <div className="absolute right-0 top-52 w-1 h-12 bg-gradient-to-b from-gray-700 to-gray-800 rounded-l shadow-inner" />
          
          {/* Side Buttons - Left */}
          <div className="absolute left-0 top-28 w-1 h-8 bg-gradient-to-b from-gray-700 to-gray-800 rounded-r shadow-inner" />
          <div className="absolute left-0 top-40 w-1 h-12 bg-gradient-to-b from-gray-700 to-gray-800 rounded-r shadow-inner" />
          <div className="absolute left-0 top-56 w-1 h-12 bg-gradient-to-b from-gray-700 to-gray-800 rounded-r shadow-inner" />

          {/* Dynamic Island / Notch */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-8 bg-black rounded-b-3xl z-20 flex items-center justify-center gap-2 shadow-lg">
            {/* Camera */}
            <div className="w-2 h-2 rounded-full bg-gradient-radial from-blue-900 to-black border border-gray-700" />
            {/* Speaker */}
            <div className="w-16 h-1.5 rounded-full bg-gray-900 border border-gray-800" />
          </div>
          
          {/* Screen Container */}
          <div className="absolute inset-[6px] bg-gradient-to-b from-background via-background to-muted/30 rounded-[3rem] overflow-hidden shadow-inner">
            
            {/* Screen Glass Effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-transparent pointer-events-none" />
            
            {/* Status Bar */}
            <div className="h-14 bg-gradient-to-b from-card/80 to-card/40 backdrop-blur-xl border-b border-border/10 flex items-center justify-between px-8 pt-3">
              <div className="flex items-center gap-1.5">
                <motion.div
                  animate={{ opacity: [1, 0.5, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="text-xs font-semibold text-foreground/90"
                >
                  9:41
                </motion.div>
              </div>
              <div className="flex items-center gap-1">
                {/* Signal bars */}
                <div className="flex gap-0.5 items-end">
                  <div className="w-1 h-2 bg-primary rounded-sm" />
                  <div className="w-1 h-3 bg-primary rounded-sm" />
                  <div className="w-1 h-4 bg-primary rounded-sm" />
                  <div className="w-1 h-4 bg-primary/50 rounded-sm" />
                </div>
                {/* Battery */}
                <div className="ml-2 w-6 h-3 border-2 border-foreground/80 rounded-sm relative">
                  <div className="absolute inset-0.5 bg-primary rounded-sm w-3/4" />
                  <div className="absolute -right-1 top-1/2 -translate-y-1/2 w-0.5 h-2 bg-foreground/80 rounded-r" />
                </div>
              </div>
            </div>

            {/* App Header */}
            <div className="px-6 py-4 border-b border-border/10">
              <h2 className="text-lg font-bold text-foreground">Mensagens</h2>
            </div>

            {/* SMS Messages Container */}
            <div className="p-5 space-y-4 overflow-hidden">
              
              {/* Incoming SMS 1 - WhatsApp */}
              <motion.div
                initial={{ opacity: 0, x: -50, scale: 0.9 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                transition={{ delay: 1, duration: 0.6, type: "spring" }}
                className="flex gap-3"
              >
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center shadow-lg">
                  <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.890-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                  </svg>
                </div>
                <div className="flex-1 max-w-[75%]">
                  <motion.div
                    className="glass-card px-4 py-3 rounded-2xl rounded-tl-md shadow-lg"
                    initial={{ boxShadow: "0 0 0 rgba(34, 197, 94, 0)" }}
                    animate={{ boxShadow: "0 4px 20px rgba(34, 197, 94, 0.1)" }}
                  >
                    <p className="text-xs font-bold text-green-500 mb-1">WhatsApp</p>
                    <p className="text-sm text-foreground leading-relaxed">Seu código de verificação é: <span className="font-mono font-bold text-primary">478293</span></p>
                    <p className="text-[10px] text-muted-foreground mt-2 flex items-center gap-1">
                      <span className="inline-block w-1 h-1 bg-muted-foreground/50 rounded-full" />
                      9:41 AM
                    </p>
                  </motion.div>
                </div>
              </motion.div>

              {/* Incoming SMS 2 - Telegram (Featured with animation) */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8, y: 30 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ delay: 2, duration: 0.7, type: "spring", stiffness: 200 }}
                className="flex gap-3"
              >
                <motion.div 
                  className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg"
                  animate={{ 
                    boxShadow: [
                      "0 0 0 0 rgba(59, 130, 246, 0.4)",
                      "0 0 0 10px rgba(59, 130, 246, 0)",
                    ]
                  }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <MessageCircle className="w-5 h-5 text-white" />
                </motion.div>
                <div className="flex-1 max-w-[75%]">
                  <motion.div
                    className="glass-card px-4 py-3 rounded-2xl rounded-tl-md shadow-xl border border-primary/30 relative overflow-hidden"
                    animate={{ 
                      boxShadow: [
                        "0 8px 30px rgba(59, 130, 246, 0.2)",
                        "0 8px 40px rgba(59, 130, 246, 0.4)",
                        "0 8px 30px rgba(59, 130, 246, 0.2)"
                      ]
                    }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    {/* Shimmer effect */}
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/10 to-transparent"
                      animate={{ x: ["-100%", "100%"] }}
                      transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    />
                    
                    <div className="relative z-10">
                      <p className="text-xs font-bold text-primary mb-1 flex items-center gap-1.5">
                        <span>Telegram</span>
                        <motion.span
                          animate={{ rotate: 360 }}
                          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                          className="inline-block w-1.5 h-1.5 border border-primary border-t-transparent rounded-full"
                        />
                      </p>
                      <p className="text-sm text-foreground font-medium leading-relaxed">
                        Código de Login: <span className="font-mono font-bold text-primary text-base">856419</span>
                      </p>
                      <p className="text-[10px] text-muted-foreground mt-2 flex items-center gap-1.5">
                        <motion.span
                          animate={{ scale: [1, 1.4, 1], opacity: [1, 0.5, 1] }}
                          transition={{ duration: 1.5, repeat: Infinity }}
                          className="inline-block w-1.5 h-1.5 bg-primary rounded-full"
                        />
                        Agora mesmo
                      </p>
                    </div>
                  </motion.div>
                </div>
              </motion.div>

              {/* Incoming SMS 3 - Instagram */}
              <motion.div
                initial={{ opacity: 0, x: -50, scale: 0.9 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                transition={{ delay: 3, duration: 0.6, type: "spring" }}
                className="flex gap-3"
              >
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-pink-500 via-purple-500 to-orange-500 flex items-center justify-center shadow-lg">
                  <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                  </svg>
                </div>
                <div className="flex-1 max-w-[75%]">
                  <div className="glass-card px-4 py-3 rounded-2xl rounded-tl-md shadow-lg">
                    <p className="text-xs font-bold text-pink-500 mb-1">Instagram</p>
                    <p className="text-sm text-foreground leading-relaxed"><span className="font-mono font-bold text-primary">745281</span> é seu código do Instagram</p>
                    <p className="text-[10px] text-muted-foreground mt-2 flex items-center gap-1">
                      <span className="inline-block w-1 h-1 bg-muted-foreground/50 rounded-full" />
                      9:42 AM
                    </p>
                  </div>
                </div>
              </motion.div>

            </div>

            {/* Floating notification badge */}
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 2.5, type: "spring", stiffness: 500, damping: 15 }}
              className="absolute top-6 right-6 w-7 h-7 bg-gradient-to-br from-red-500 to-red-600 rounded-full flex items-center justify-center text-xs font-bold text-white shadow-lg border-2 border-background"
            >
              3
            </motion.div>

            {/* Home Indicator (iPhone style) */}
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-32 h-1 bg-foreground/20 rounded-full" />
          </div>
        </div>

        {/* Enhanced Multi-layer Glow Effects */}
        <motion.div
          className="absolute inset-0 -z-10 blur-[120px]"
          style={{
            background: "radial-gradient(circle at 50% 50%, hsl(var(--primary) / 0.5) 0%, hsl(var(--accent) / 0.3) 40%, transparent 70%)"
          }}
          animate={{
            scale: [1, 1.3, 1],
            opacity: [0.4, 0.7, 0.4]
          }}
          transition={{
            duration: 5,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />

        {/* Rotating gradient ring */}
        <motion.div
          className="absolute inset-0 -z-10 rounded-[3.5rem]"
          style={{
            background: "conic-gradient(from 0deg, hsl(var(--primary) / 0.4), hsl(var(--accent) / 0.4), hsl(var(--primary) / 0.4))",
            filter: "blur(50px)"
          }}
          animate={{
            rotate: [0, 360],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: "linear"
          }}
        />

        {/* Accent glow spots */}
        <motion.div
          className="absolute top-1/4 -left-20 w-40 h-40 rounded-full bg-primary/30 blur-[80px] -z-10"
          animate={{
            x: [0, 20, 0],
            y: [0, -20, 0],
            scale: [1, 1.2, 1]
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div
          className="absolute bottom-1/4 -right-20 w-40 h-40 rounded-full bg-accent/30 blur-[80px] -z-10"
          animate={{
            x: [0, -20, 0],
            y: [0, 20, 0],
            scale: [1, 1.2, 1]
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1
          }}
        />
      </motion.div>
    </div>
  );
};
