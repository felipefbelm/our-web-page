import { 
  LucideIcon,
  Instagram,
  Facebook,
  Twitter,
  Linkedin,
  MessageCircle,
  Send,
  Phone,
  Video,
  Mail,
  Chrome,
  Apple,
  Music,
  Film,
  Tv,
  ShoppingBag,
  ShoppingCart,
  Store,
  CreditCard,
  Wallet,
  DollarSign,
  Banknote,
  Utensils,
  Bike,
  Car,
  Truck,
  Gamepad2,
  Bitcoin,
  TrendingUp,
  Coins,
  Globe,
  Package,
  Smartphone,
  Laptop,
  Shield,
  Lock,
  Cloud,
  Zap,
  Heart,
  Star,
  Gift,
  Ticket,
  Building2,
  Landmark,
  FileText,
  Image as ImageIcon,
  Users,
  MapPin,
  Plane,
  Home,
  Briefcase,
  GraduationCap,
  Rss,
  Radio,
  Headphones,
  Camera,
  Play
} from 'lucide-react';

export const serviceIcons: Record<string, LucideIcon> = {
  // Redes Sociais
  'ig': Instagram,
  'fb': Facebook,
  'tw': Twitter,
  'li': Linkedin,
  'tk': Video, // TikTok
  'tt': Video, // TikTok alternate
  'yt': Play, // YouTube
  'pt': ImageIcon, // Pinterest
  'rd': Rss, // Reddit
  'sn': Camera, // Snapchat
  'vk': Users, // VKontakte
  'ok': Users, // Odnoklassniki
  'kw': Video, // Kwai
  'tc': Radio, // Twitch
  
  // Mensageiros
  'wa': Phone, // WhatsApp
  'tg': Send, // Telegram
  'vi': Phone, // Viber
  'sg': Shield, // Signal
  'wc': MessageCircle, // WeChat
  'ln': MessageCircle, // LINE
  'kk': MessageCircle, // KakaoTalk
  'ds': Headphones, // Discord
  'sk': Video, // Skype
  'ic': Video, // ICQ
  
  // Dating Apps
  'bd': Heart, // Badoo
  'tn': Heart, // Tinder
  'bm': Heart, // Bumble
  'gr': Heart, // Grindr
  'hg': Heart, // Happn
  
  // Tech Giants
  'go': Mail, // Google/Gmail/YouTube
  'ap': Apple, // Apple
  'ms': Laptop, // Microsoft
  'am': ShoppingBag, // Amazon
  'az': Cloud, // Azure
  'aw': Cloud, // AWS
  'op': Zap, // OpenAI
  'cl': Zap, // Claude
  'tl': Cloud, // Twilio
  'pm': Mail, // ProtonMail
  
  // E-commerce
  'sh': ShoppingCart, // Shopee
  'ml': ShoppingBag, // Mercado Livre
  'oz': Package, // OLX
  'al': ShoppingBag, // AliExpress
  'wi': Gift, // Wish
  'tm': ShoppingCart, // Temu
  'ej': Store, // Enjoei
  'zr': ShoppingBag, // Zara
  'nk': ShoppingBag, // Nike
  'mg': Store, // Magazine Luiza
  'cn': ShoppingCart, // Centauro
  'rt': Store, // Renner
  'ac': ShoppingBag, // Americanas
  'sb': Store, // Submarino
  'cs': Store, // Casas Bahia
  'ex': Store, // Extra
  'ph': Store, // Ponto Frio
  'se': ShoppingBag, // Shein
  
  // Bancos e Fintech
  'nb': CreditCard, // Nubank
  'pp': Wallet, // PicPay
  'pg': CreditCard, // PagBank/PagSeguro
  'c6': Banknote, // C6 Bank
  'it': CreditCard, // Iti Itaú
  'nn': Banknote, // Neon
  'nx': CreditCard, // Next
  'dg': CreditCard, // Digio
  'bv': Landmark, // BV
  'in': Building2, // Inter
  'st': Building2, // Santander
  'bb': Landmark, // Banco do Brasil
  'cx': Building2, // CAIXA
  'br': Building2, // Bradesco
  'sc': Landmark, // Sicredi
  'sz': DollarSign, // Meliuz
  'rc': Smartphone, // RecargaPay
  'ad': Wallet, // Ame Digital
  'mp': DollarSign, // Mercado Pago
  'np': Wallet, // 99Pay
  'b2': Banknote, // BS2
  'ag': CreditCard, // Agibank
  
  // Delivery e Transporte
  'if': Utensils, // iFood
  'rp': Bike, // Rappi
  'ub': Car, // Uber
  'ki': Bike, // 99app
  'n9': Bike, // 99app alternate
  'dd': Car, // DiDi
  'id': Car, // inDriver
  'zd': Truck, // Zé Delivery
  'aq': Utensils, // aiqfome
  'fp': Utensils, // Foodpanda
  'ue': Utensils, // Uber Eats
  'lg': Truck, // Loggi
  'lp': Truck, // Lalamove
  'cf': Car, // Cabify
  'bl': Bike, // Blablacar
  
  // Cripto e Investimentos
  'bn': Bitcoin, // Binance
  'cb': Coins, // Coinbase
  'by': TrendingUp, // Bybit
  'ox': TrendingUp, // OKX
  'ri': Bitcoin, // Ripio
  'ws': DollarSign, // Wise
  'et': TrendingUp, // eToro
  'bt': Bitcoin, // Bitso
  'kr': Bitcoin, // Kraken
  'kp': TrendingUp, // KuCoin
  'gt': Bitcoin, // Gate.io
  'hb': TrendingUp, // Huobi
  'bi': Coins, // Bitstamp
  'co': Bitcoin, // Coinfloor
  
  // Streaming
  'nf': Film, // Netflix
  'sp': Music, // Spotify
  'ts': Video, // Twitch
  'yo': Tv, // YouTube
  'au': Music, // Amazon Music
  'mu': Music, // Apple Music
  'dz': Music, // Deezer
  'ti': Music, // Tidal
  'pr': Tv, // Prime Video
  'di': Tv, // Disney+
  'hm': Tv, // HBO Max
  'gb': Tv, // Globoplay
  
  // Jogos
  'sm': Gamepad2, // Steam
  'rb': Gamepad2, // Roblox
  'xb': Gamepad2, // Xbox
  'bz': Gamepad2, // Blizzard
  'ui': Gamepad2, // Ubisoft
  'ea': Gamepad2, // EA
  'ep': Gamepad2, // Epic Games
  'sl': Gamepad2, // Supercell
  'ga': Gamepad2, // Garena
  'mo': Gamepad2, // Mobile Legends
  'ff': Gamepad2, // Free Fire
  'pb': Gamepad2, // PUBG
  'cd': Gamepad2, // Call of Duty
  
  // Outros serviços
  'gv': Mail, // Gmail Voice
  'ao': Globe, // AOL
  'yh': Mail, // Yahoo
  'ho': Mail, // Hotmail
  'mb': Mail, // Mailbox
  'fc': Users, // Fiverr
  'up': Briefcase, // Upwork
  'iv': Video, // Indriver
  'ta': Ticket, // Ticketmaster
  'ev': Ticket, // Eventbrite
  'ab': Home, // Airbnb
  'bk': MapPin, // Booking.com
  'tr': Plane, // TripAdvisor
  'de': Briefcase, // Delivery
  'ra': Utensils, // Rappi
  'cu': GraduationCap, // Coursera
  'ud': GraduationCap, // Udemy
  'lk': Linkedin, // LinkedIn Learning
  'dr': Laptop, // Dribbble
  'be': ImageIcon, // Behance
  'gh': FileText, // GitHub
  'gl': FileText, // GitLab
  'so': FileText, // Stack Overflow
  'me': Users, // Medium
  'qu': Users, // Quora
};

// Color mapping for service categories
export const serviceColors: Record<string, string> = {
  // Redes Sociais
  'ig': 'text-purple-500',
  'fb': 'text-blue-600',
  'tw': 'text-sky-400',
  'li': 'text-blue-700',
  'tk': 'text-pink-500',
  'tt': 'text-pink-500',
  'yt': 'text-red-500',
  'pt': 'text-red-600',
  'rd': 'text-orange-500',
  'sn': 'text-yellow-400',
  'vk': 'text-blue-500',
  'ok': 'text-orange-500',
  'kw': 'text-red-500',
  'tc': 'text-purple-600',
  
  // Mensageiros
  'wa': 'text-green-500',
  'tg': 'text-blue-500',
  'vi': 'text-purple-600',
  'sg': 'text-blue-600',
  'wc': 'text-green-600',
  'ln': 'text-green-500',
  'kk': 'text-yellow-500',
  'ds': 'text-indigo-500',
  'sk': 'text-blue-400',
  'ic': 'text-green-500',
  
  // Dating Apps
  'bd': 'text-purple-500',
  'tn': 'text-pink-500',
  'bm': 'text-yellow-500',
  'gr': 'text-orange-500',
  'hg': 'text-red-500',
  
  // Tech Giants
  'go': 'text-blue-500',
  'ap': 'text-gray-700',
  'ms': 'text-blue-600',
  'am': 'text-orange-500',
  'az': 'text-blue-500',
  'aw': 'text-orange-600',
  'op': 'text-green-500',
  'cl': 'text-orange-500',
  'tl': 'text-red-500',
  'pm': 'text-purple-600',
  
  // E-commerce
  'sh': 'text-orange-600',
  'ml': 'text-yellow-500',
  'oz': 'text-blue-600',
  'al': 'text-red-500',
  'wi': 'text-blue-400',
  'tm': 'text-orange-500',
  'ej': 'text-pink-500',
  'zr': 'text-gray-700',
  'nk': 'text-orange-500',
  'mg': 'text-blue-600',
  'cn': 'text-orange-600',
  'rt': 'text-red-600',
  'ac': 'text-red-500',
  'sb': 'text-blue-600',
  'cs': 'text-yellow-600',
  'ex': 'text-blue-500',
  'ph': 'text-red-500',
  'se': 'text-gray-800',
  
  // Bancos e Fintech
  'nb': 'text-purple-600',
  'pp': 'text-green-500',
  'pg': 'text-blue-600',
  'c6': 'text-gray-700',
  'it': 'text-orange-500',
  'nn': 'text-blue-500',
  'nx': 'text-green-600',
  'dg': 'text-gray-600',
  'bv': 'text-blue-700',
  'in': 'text-orange-600',
  'st': 'text-red-600',
  'bb': 'text-yellow-500',
  'cx': 'text-blue-600',
  'br': 'text-red-600',
  'sc': 'text-green-600',
  'sz': 'text-pink-500',
  'rc': 'text-purple-600',
  'ad': 'text-pink-600',
  'mp': 'text-blue-400',
  'np': 'text-yellow-500',
  'b2': 'text-blue-500',
  'ag': 'text-blue-600',
  
  // Delivery e Transporte
  'if': 'text-red-500',
  'rp': 'text-orange-500',
  'ub': 'text-white',
  'ki': 'text-yellow-400',
  'n9': 'text-yellow-400',
  'dd': 'text-orange-500',
  'id': 'text-blue-600',
  'zd': 'text-yellow-500',
  'aq': 'text-red-500',
  'fp': 'text-pink-500',
  'ue': 'text-green-600',
  'lg': 'text-red-600',
  'lp': 'text-orange-600',
  'cf': 'text-purple-600',
  'bl': 'text-blue-500',
  
  // Cripto e Investimentos
  'bn': 'text-yellow-600',
  'cb': 'text-blue-600',
  'by': 'text-orange-500',
  'ox': 'text-gray-700',
  'ri': 'text-blue-500',
  'ws': 'text-green-600',
  'et': 'text-green-500',
  'bt': 'text-blue-600',
  'kr': 'text-purple-600',
  'kp': 'text-green-500',
  'gt': 'text-blue-500',
  'hb': 'text-blue-600',
  'bi': 'text-green-600',
  'co': 'text-blue-700',
  
  // Streaming
  'nf': 'text-red-600',
  'sp': 'text-green-500',
  'ts': 'text-purple-600',
  'yo': 'text-red-500',
  'au': 'text-blue-400',
  'mu': 'text-pink-500',
  'dz': 'text-purple-500',
  'ti': 'text-gray-800',
  'pr': 'text-blue-500',
  'di': 'text-blue-600',
  'hm': 'text-purple-700',
  'gb': 'text-red-600',
  
  // Jogos
  'sm': 'text-blue-700',
  'rb': 'text-red-500',
  'xb': 'text-green-600',
  'bz': 'text-blue-600',
  'ui': 'text-blue-500',
  'ea': 'text-red-500',
  'ep': 'text-gray-800',
  'sl': 'text-blue-500',
  'ga': 'text-orange-500',
  'mo': 'text-blue-600',
  'ff': 'text-orange-600',
  'pb': 'text-yellow-600',
  'cd': 'text-gray-700',
  
  // Outros serviços
  'gv': 'text-red-500',
  'ao': 'text-purple-600',
  'yh': 'text-purple-600',
  'ho': 'text-blue-500',
  'mb': 'text-blue-600',
  'fc': 'text-green-500',
  'up': 'text-green-600',
  'iv': 'text-blue-600',
  'ta': 'text-blue-600',
  'ev': 'text-orange-500',
  'ab': 'text-pink-500',
  'bk': 'text-blue-600',
  'tr': 'text-green-600',
  'de': 'text-green-500',
  'ra': 'text-red-500',
  'cu': 'text-blue-600',
  'ud': 'text-purple-600',
  'lk': 'text-blue-700',
  'dr': 'text-pink-500',
  'be': 'text-blue-600',
  'gh': 'text-gray-800',
  'gl': 'text-orange-600',
  'so': 'text-orange-500',
  'me': 'text-gray-800',
  'qu': 'text-red-600',
};

export const getServiceIcon = (serviceCode: string): LucideIcon => {
  // Pega os dois primeiros caracteres do código do serviço
  const code = serviceCode.toLowerCase().substring(0, 2);
  return serviceIcons[code] || Globe;
};

export const getServiceColor = (serviceCode: string): string => {
  // Pega os dois primeiros caracteres do código do serviço
  const code = serviceCode.toLowerCase().substring(0, 2);
  return serviceColors[code] || 'text-primary';
};
