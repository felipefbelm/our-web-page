import { useState, useEffect } from 'react';
import { ArrowLeft, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useResellerBotContext } from '@/hooks/useResellerBot';
import { useResellerBalance } from '@/hooks/useResellerBalance';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

interface Country {
  id: string;
  name: string;
  flag: string;
  available: number;
  price: number;
}

interface ResellerCountryListProps {
  service: {
    code: string;
    name: string;
    icon?: React.ReactNode;
  };
  onBack: () => void;
}

// Country flag emoji mapping - Based on official SMS-Activate country IDs
const countryFlags: Record<string, string> = {
  '1': '🇺🇦', // Ukraine
  '2': '🇰🇿', // Kazakhstan
  '3': '🇨🇳', // China
  '4': '🇵🇭', // Philippines
  '5': '🇲🇲', // Myanmar
  '6': '🇮🇩', // Indonesia
  '7': '🇲🇾', // Malaysia
  '8': '🇰🇪', // Kenya
  '9': '🇹🇿', // Tanzania
  '10': '🇻🇳', // Vietnam
  '11': '🇰🇬', // Kyrgyzstan
  '13': '🇮🇱', // Israel
  '14': '🇭🇰', // Hong Kong
  '15': '🇵🇱', // Poland
  '16': '🇬🇧', // United Kingdom
  '17': '🇲🇬', // Madagascar
  '18': '🇨🇩', // DR Congo
  '19': '🇳🇬', // Nigeria
  '20': '🇲🇴', // Macao
  '21': '🇪🇬', // Egypt
  '22': '🇮🇳', // India
  '23': '🇮🇪', // Ireland
  '24': '🇰🇭', // Cambodia
  '25': '🇱🇦', // Laos
  '26': '🇭🇹', // Haiti
  '27': '🇨🇮', // Ivory Coast
  '28': '🇬🇲', // Gambia
  '29': '🇷🇸', // Serbia
  '30': '🇾🇪', // Yemen
  '31': '🇿🇦', // South Africa
  '32': '🇷🇴', // Romania
  '33': '🇨🇴', // Colombia
  '34': '🇪🇪', // Estonia
  '35': '🇦🇿', // Azerbaijan
  '36': '🇨🇦', // Canada
  '37': '🇲🇦', // Morocco
  '38': '🇬🇭', // Ghana
  '39': '🇦🇷', // Argentina
  '40': '🇺🇿', // Uzbekistan
  '41': '🇨🇲', // Cameroon
  '42': '🇹🇩', // Chad
  '43': '🇩🇪', // Germany
  '44': '🇱🇹', // Lithuania
  '45': '🇭🇷', // Croatia
  '46': '🇸🇪', // Sweden
  '47': '🇮🇶', // Iraq
  '48': '🇳🇱', // Netherlands
  '49': '🇱🇻', // Latvia
  '50': '🇦🇹', // Austria
  '51': '🇧🇾', // Belarus
  '52': '🇹🇭', // Thailand
  '53': '🇸🇦', // Saudi Arabia
  '54': '🇲🇽', // Mexico
  '55': '🇹🇼', // Taiwan
  '56': '🇪🇸', // Spain
  '57': '🇮🇷', // Iran
  '58': '🇩🇿', // Algeria
  '59': '🇸🇮', // Slovenia
  '60': '🇧🇩', // Bangladesh
  '61': '🇸🇳', // Senegal
  '62': '🇹🇷', // Turkey
  '63': '🇨🇿', // Czech
  '64': '🇱🇰', // Sri Lanka
  '65': '🇵🇪', // Peru
  '66': '🇵🇰', // Pakistan
  '67': '🇳🇿', // New Zealand
  '68': '🇬🇳', // Guinea
  '69': '🇲🇱', // Mali
  '70': '🇻🇪', // Venezuela
  '71': '🇪🇹', // Ethiopia
  '72': '🇲🇳', // Mongolia
  '73': '🇧🇷', // Brazil
  '74': '🇦🇫', // Afghanistan
  '75': '🇺🇬', // Uganda
  '76': '🇦🇴', // Angola
  '77': '🇨🇾', // Cyprus
  '78': '🇫🇷', // France
  '79': '🇵🇬', // Papua
  '80': '🇲🇿', // Mozambique
  '81': '🇳🇵', // Nepal
  '82': '🇧🇪', // Belgium
  '83': '🇧🇬', // Bulgaria
  '84': '🇭🇺', // Hungary
  '85': '🇲🇩', // Moldova
  '86': '🇮🇹', // Italy
  '87': '🇵🇾', // Paraguay
  '88': '🇭🇳', // Honduras
  '89': '🇹🇳', // Tunisia
  '90': '🇳🇮', // Nicaragua
  '91': '🇹🇱', // Timor-Leste
  '92': '🇧🇴', // Bolivia
  '93': '🇨🇷', // Costa Rica
  '94': '🇬🇹', // Guatemala
  '95': '🇦🇪', // UAE
  '96': '🇿🇼', // Zimbabwe
  '97': '🇵🇷', // Puerto Rico
  '98': '🇸🇩', // Sudan
  '99': '🇹🇬', // Togo
  '100': '🇰🇼', // Kuwait
  '101': '🇸🇻', // Salvador
  '102': '🇱🇾', // Libya
  '103': '🇯🇲', // Jamaica
  '104': '🇹🇹', // Trinidad and Tobago
  '105': '🇪🇨', // Ecuador
  '106': '🇸🇿', // Swaziland
  '107': '🇴🇲', // Oman
  '108': '🇧🇦', // Bosnia
  '109': '🇩🇴', // Dominican Republic
  '110': '🇸🇾', // Syria
  '111': '🇶🇦', // Qatar
  '112': '🇵🇦', // Panama
  '113': '🇨🇺', // Cuba
  '114': '🇲🇷', // Mauritania
  '115': '🇸🇱', // Sierra Leone
  '116': '🇯🇴', // Jordan
  '117': '🇵🇹', // Portugal
  '118': '🇧🇧', // Barbados
  '119': '🇧🇮', // Burundi
  '120': '🇧🇯', // Benin
  '121': '🇧🇳', // Brunei
  '122': '🇧🇸', // Bahamas
  '123': '🇧🇼', // Botswana
  '124': '🇧🇿', // Belize
  '125': '🇨🇫', // Central African Republic
  '126': '🇩🇲', // Dominica
  '127': '🇬🇩', // Grenada
  '128': '🇬🇪', // Georgia
  '129': '🇬🇷', // Greece
  '130': '🇬🇼', // Guinea-Bissau
  '131': '🇬🇾', // Guyana
  '132': '🇮🇸', // Iceland
  '133': '🇰🇲', // Comoros
  '134': '🇰🇳', // Saint Kitts and Nevis
  '135': '🇱🇷', // Liberia
  '136': '🇱🇸', // Lesotho
  '137': '🇲🇼', // Malawi
  '138': '🇳🇦', // Namibia
  '139': '🇳🇪', // Niger
  '140': '🇷🇼', // Rwanda
  '141': '🇸🇰', // Slovakia
  '142': '🇸🇷', // Suriname
  '143': '🇹🇯', // Tajikistan
  '144': '🇲🇨', // Monaco
  '145': '🇧🇭', // Bahrain
  '146': '🇷🇪', // Reunion
  '147': '🇿🇲', // Zambia
  '148': '🇦🇲', // Armenia
  '149': '🇸🇴', // Somalia
  '150': '🇨🇬', // Congo
  '151': '🇨🇱', // Chile
  '152': '🇧🇫', // Burkina Faso
  '153': '🇱🇧', // Lebanon
  '154': '🇬🇦', // Gabon
  '155': '🇦🇱', // Albania
  '156': '🇺🇾', // Uruguay
  '157': '🇲🇺', // Mauritius
  '158': '🇧🇹', // Bhutan
  '159': '🇲🇻', // Maldives
  '160': '🇬🇵', // Guadeloupe
  '161': '🇹🇲', // Turkmenistan
  '162': '🇬🇫', // French Guiana
  '163': '🇫🇮', // Finland
  '164': '🇱🇨', // Saint Lucia
  '165': '🇱🇺', // Luxembourg
  '166': '🇻🇨', // Saint Vincent and the Grenadines
  '167': '🇬🇶', // Equatorial Guinea
  '168': '🇩🇯', // Djibouti
  '169': '🇦🇬', // Antigua and Barbuda
  '170': '🇰🇾', // Cayman Islands
  '171': '🇲🇪', // Montenegro
  '172': '🇩🇰', // Denmark
  '173': '🇨🇭', // Switzerland
  '174': '🇳🇴', // Norway
  '175': '🇦🇺', // Australia
  '176': '🇪🇷', // Eritrea
  '177': '🇸🇸', // South Sudan
  '178': '🇸🇹', // Sao Tome and Principe
  '179': '🇦🇼', // Aruba
  '180': '🇲🇸', // Montserrat
  '181': '🇦🇮', // Anguilla
  '182': '🇯🇵', // Japan
  '183': '🇲🇰', // North Macedonia
  '184': '🇸🇨', // Seychelles
  '185': '🇳🇨', // New Caledonia
  '186': '🇨🇻', // Cape Verde
  '187': '🇺🇸', // USA
  '188': '🇵🇸', // Palestine
  '189': '🇫🇯', // Fiji
  '196': '🇸🇬', // Singapore
  '199': '🇲🇹', // Malta
  '201': '🇬🇮', // Gibraltar
  '203': '🇽🇰', // Kosovo
  '204': '🇳🇺', // Niue
};

// Comprehensive country names in Portuguese - Based on official SMS-Activate country IDs
const countryNames: Record<string, string> = {
  '1': 'Ucrânia',
  '2': 'Cazaquistão',
  '3': 'China',
  '4': 'Filipinas',
  '5': 'Mianmar',
  '6': 'Indonésia',
  '7': 'Malásia',
  '8': 'Quênia',
  '9': 'Tanzânia',
  '10': 'Vietnã',
  '11': 'Quirguistão',
  '13': 'Israel',
  '14': 'Hong Kong',
  '15': 'Polônia',
  '16': 'Reino Unido',
  '17': 'Madagascar',
  '18': 'RD Congo',
  '19': 'Nigéria',
  '20': 'Macau',
  '21': 'Egito',
  '22': 'Índia',
  '23': 'Irlanda',
  '24': 'Camboja',
  '25': 'Laos',
  '26': 'Haiti',
  '27': 'Costa do Marfim',
  '28': 'Gâmbia',
  '29': 'Sérvia',
  '30': 'Iêmen',
  '31': 'África do Sul',
  '32': 'Romênia',
  '33': 'Colômbia',
  '34': 'Estônia',
  '35': 'Azerbaijão',
  '36': 'Canadá',
  '37': 'Marrocos',
  '38': 'Gana',
  '39': 'Argentina',
  '40': 'Uzbequistão',
  '41': 'Camarões',
  '42': 'Chade',
  '43': 'Alemanha',
  '44': 'Lituânia',
  '45': 'Croácia',
  '46': 'Suécia',
  '47': 'Iraque',
  '48': 'Holanda',
  '49': 'Letônia',
  '50': 'Áustria',
  '51': 'Bielorrússia',
  '52': 'Tailândia',
  '53': 'Arábia Saudita',
  '54': 'México',
  '55': 'Taiwan',
  '56': 'Espanha',
  '57': 'Irã',
  '58': 'Argélia',
  '59': 'Eslovênia',
  '60': 'Bangladesh',
  '61': 'Senegal',
  '62': 'Turquia',
  '63': 'República Tcheca',
  '64': 'Sri Lanka',
  '65': 'Peru',
  '66': 'Paquistão',
  '67': 'Nova Zelândia',
  '68': 'Guiné',
  '69': 'Mali',
  '70': 'Venezuela',
  '71': 'Etiópia',
  '72': 'Mongólia',
  '73': 'Brasil',
  '74': 'Afeganistão',
  '75': 'Uganda',
  '76': 'Angola',
  '77': 'Chipre',
  '78': 'França',
  '79': 'Papua Nova Guiné',
  '80': 'Moçambique',
  '81': 'Nepal',
  '82': 'Bélgica',
  '83': 'Bulgária',
  '84': 'Hungria',
  '85': 'Moldávia',
  '86': 'Itália',
  '87': 'Paraguai',
  '88': 'Honduras',
  '89': 'Tunísia',
  '90': 'Nicarágua',
  '91': 'Timor-Leste',
  '92': 'Bolívia',
  '93': 'Costa Rica',
  '94': 'Guatemala',
  '95': 'Emirados Árabes',
  '96': 'Zimbábue',
  '97': 'Porto Rico',
  '98': 'Sudão',
  '99': 'Togo',
  '100': 'Kuwait',
  '101': 'El Salvador',
  '102': 'Líbia',
  '103': 'Jamaica',
  '104': 'Trinidad e Tobago',
  '105': 'Equador',
  '106': 'Suazilândia',
  '107': 'Omã',
  '108': 'Bósnia',
  '109': 'República Dominicana',
  '110': 'Síria',
  '111': 'Catar',
  '112': 'Panamá',
  '113': 'Cuba',
  '114': 'Mauritânia',
  '115': 'Serra Leoa',
  '116': 'Jordânia',
  '117': 'Portugal',
  '118': 'Barbados',
  '119': 'Burundi',
  '120': 'Benin',
  '121': 'Brunei',
  '122': 'Bahamas',
  '123': 'Botsuana',
  '124': 'Belize',
  '125': 'República Centro-Africana',
  '126': 'Dominica',
  '127': 'Granada',
  '128': 'Geórgia',
  '129': 'Grécia',
  '130': 'Guiné-Bissau',
  '131': 'Guiana',
  '132': 'Islândia',
  '133': 'Comores',
  '134': 'São Cristóvão e Nevis',
  '135': 'Libéria',
  '136': 'Lesoto',
  '137': 'Malawi',
  '138': 'Namíbia',
  '139': 'Níger',
  '140': 'Ruanda',
  '141': 'Eslováquia',
  '142': 'Suriname',
  '143': 'Tajiquistão',
  '144': 'Mônaco',
  '145': 'Bahrein',
  '146': 'Reunião',
  '147': 'Zâmbia',
  '148': 'Armênia',
  '149': 'Somália',
  '150': 'Congo',
  '151': 'Chile',
  '152': 'Burkina Faso',
  '153': 'Líbano',
  '154': 'Gabão',
  '155': 'Albânia',
  '156': 'Uruguai',
  '157': 'Maurício',
  '158': 'Butão',
  '159': 'Maldivas',
  '160': 'Guadalupe',
  '161': 'Turcomenistão',
  '162': 'Guiana Francesa',
  '163': 'Finlândia',
  '164': 'Santa Lúcia',
  '165': 'Luxemburgo',
  '166': 'São Vicente e Granadinas',
  '167': 'Guiné Equatorial',
  '168': 'Djibuti',
  '169': 'Antígua e Barbuda',
  '170': 'Ilhas Cayman',
  '171': 'Montenegro',
  '172': 'Dinamarca',
  '173': 'Suíça',
  '174': 'Noruega',
  '175': 'Austrália',
  '176': 'Eritreia',
  '177': 'Sudão do Sul',
  '178': 'São Tomé e Príncipe',
  '179': 'Aruba',
  '180': 'Montserrat',
  '181': 'Anguilla',
  '182': 'Japão',
  '183': 'Macedônia do Norte',
  '184': 'Seicheles',
  '185': 'Nova Caledônia',
  '186': 'Cabo Verde',
  '187': 'Estados Unidos',
  '188': 'Palestina',
  '189': 'Fiji',
  '196': 'Singapura',
  '199': 'Malta',
  '201': 'Gibraltar',
  '203': 'Kosovo',
  '204': 'Niue',
};

export const ResellerCountryList = ({ service, onBack }: ResellerCountryListProps) => {
  const [countries, setCountries] = useState<Country[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [purchasing, setPurchasing] = useState<string | null>(null);
  const { botConfig } = useResellerBotContext();
  const { user, refreshProfile } = useAuth();
  const { balance: botBalance, refetch: refetchBalance } = useResellerBalance();
  const navigate = useNavigate();

  useEffect(() => {
    fetchCountries();
  }, [service.code, botConfig]);

  const fetchCountries = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Fetch data in parallel: exchange rate, global margin, and country prices
      const [rateResp, settingsResp, pricesResp] = await Promise.all([
        supabase
          .from('exchange_rates')
          .select('rate')
          .eq('currency_from', 'USD')
          .eq('currency_to', 'BRL')
          .single(),
        supabase.functions.invoke('public-settings'),
        supabase.functions.invoke('sms-metadata', {
          body: { type: 'prices', service: service.code }
        })
      ]);

      const exchangeRate = rateResp.data?.rate || 5.0;
      const globalMargin = settingsResp.data?.profit_margin || 50;
      const resellerDiscount = settingsResp.data?.reseller_discount || 0;
      const resellerMargin = botConfig?.reseller_margin || 0;

      // Check for API errors
      if (pricesResp.error) {
        console.error('SMS metadata error:', pricesResp.error);
        setError('Erro ao carregar preços. Tente novamente.');
        return;
      }

      if (!pricesResp.data?.prices || typeof pricesResp.data.prices !== 'object') {
        console.error('Invalid prices data:', pricesResp.data);
        setError('Nenhum país disponível para este serviço.');
        return;
      }

      const countryList: Country[] = Object.entries(pricesResp.data.prices)
        .map(([countryId, priceData]: [string, any]) => {
          const priceUSD = priceData?.cost || 0;
          // Step 1: Calculate base price (USD * exchange rate * global margin)
          const basePrice = priceUSD * exchangeRate * (1 + globalMargin / 100);
          // Step 2: Apply reseller discount (configured by admin)
          const discountedPrice = basePrice * (1 - resellerDiscount / 100);
          // Step 3: Apply reseller margin on top (configured by reseller)
          const priceBRL = resellerMargin > 0 
            ? discountedPrice * (1 + resellerMargin / 100)
            : discountedPrice;
          // Use local Portuguese name first, then API name, then fallback
          const apiName = priceData?.name || '';
          
          return {
            id: countryId,
            name: countryNames[countryId] || apiName || `País ${countryId}`,
            flag: countryFlags[countryId] || '🌍',
            available: priceData?.count || 0,
            price: parseFloat(priceBRL.toFixed(2)),
          };
        })
        // Show ALL countries from API - no filtering!
        .sort((a, b) => {
          // South American country IDs (SMS-Activate) - excluding Brazil which is always first
          const southAmericanIds = ['39', '92', '151', '33', '105', '131', '162', '87', '65', '142', '156', '70'];
          
          // Normalize IDs to strings for comparison
          const aId = String(a.id);
          const bId = String(b.id);
          
          // Brazil (ID 73) always comes first
          if (aId === '73') return -1;
          if (bId === '73') return 1;
          
          const aIsSouthAmerica = southAmericanIds.includes(aId);
          const bIsSouthAmerica = southAmericanIds.includes(bId);
          
          // South American countries come before others
          if (aIsSouthAmerica && !bIsSouthAmerica) return -1;
          if (!aIsSouthAmerica && bIsSouthAmerica) return 1;
          
          // Within same group, sort alphabetically by name
          return a.name.localeCompare(b.name, 'pt-BR');
        });

      setCountries(countryList);
    } catch (err: any) {
      console.error('Error fetching countries:', err);
      setError('Erro de conexão. Verifique sua internet e tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async (country: Country) => {
    if (!user) {
      toast.error('Faça login para continuar');
      return;
    }

    // CRITICAL: Ensure bot context is loaded for proper data isolation
    if (!botConfig?.bot_id) {
      toast.error('Erro ao carregar configuração. Tente novamente.');
      return;
    }

    // Check bot-specific balance
    if (botBalance < country.price) {
      toast.error('Saldo insuficiente');
      return;
    }

    setPurchasing(country.id);
    try {
      const { data, error } = await supabase.functions.invoke('create-activation', {
        body: {
          service_code: service.code,
          country: country.id,
          operator: 'any',
          expectedPrice: country.price,
          bot_id: botConfig?.bot_id, // Track reseller bot origin
        }
      });

      if (error) throw error;

      if (data?.success && data?.data?.id) {
        toast.success('Número ativado com sucesso!');
        refetchBalance(); // Refetch bot-specific balance
        navigate(`/reseller/activation/${data.data.id}`);
      } else {
        throw new Error(data?.error || 'Erro ao criar ativação');
      }
    } catch (err: any) {
      console.error('Purchase error:', err);
      toast.error(err.message || 'Erro ao comprar número');
    } finally {
      setPurchasing(null);
    }
  };

  const filteredCountries = countries.filter(country =>
    country.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Brazil first, then South America, then rest alphabetically
  const southAmericanIds = ['39', '92', '151', '33', '105', '131', '162', '87', '65', '142', '156', '70'];
  const sortedCountries = [...filteredCountries].sort((a, b) => {
    const aId = String(a.id);
    const bId = String(b.id);
    
    // Brazil (ID 73) always comes first
    if (aId === '73') return -1;
    if (bId === '73') return 1;
    
    const aIsSouthAmerica = southAmericanIds.includes(aId);
    const bIsSouthAmerica = southAmericanIds.includes(bId);
    
    // South American countries come before others
    if (aIsSouthAmerica && !bIsSouthAmerica) return -1;
    if (!aIsSouthAmerica && bIsSouthAmerica) return 1;
    
    // Within same group, sort alphabetically by name
    return a.name.localeCompare(b.name, 'pt-BR');
  });

  return (
    <div className="min-h-screen bg-black flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-black/95 backdrop-blur-sm border-b border-white/10 px-4 py-3">
        <div className="flex items-center gap-3">
          <button 
            onClick={onBack}
            className="text-blue-400 hover:text-blue-300 flex items-center gap-1"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </button>
          <div className="flex-1 text-center">
            <h1 className="font-semibold text-white">{service.name}</h1>
          </div>
          <div className="w-16" /> {/* Spacer */}
        </div>
      </header>


      {/* Search */}
      <div className="px-4 py-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
          <Input
            placeholder="Buscar país"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-white/40"
          />
        </div>
      </div>


      {/* Country List */}
      <div className="flex-1 overflow-y-auto px-4 pb-4">
        {loading ? (
          <div className="space-y-2">
            {Array.from({ length: 10 }).map((_, i) => (
              <Skeleton key={i} className="h-16 rounded-lg bg-white/5" />
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-8">
            <p className="text-white/50 mb-4">{error}</p>
            <Button 
              variant="outline" 
              onClick={fetchCountries}
              className="bg-white/5 border-white/10 text-white hover:bg-white/10"
            >
              Tentar novamente
            </Button>
          </div>
        ) : sortedCountries.length === 0 ? (
          <div className="text-center py-8 text-white/50">
            Nenhum país encontrado para "{searchTerm}"
          </div>
        ) : (
          <div className="space-y-2">
            {sortedCountries.map((country) => {
              const isProcessing = purchasing === country.id;
              
              return (
                <button
                  key={country.id}
                  onClick={() => handlePurchase(country)}
                  disabled={isProcessing}
                  className={`w-full flex items-center gap-3 p-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-colors text-left ${isProcessing ? 'opacity-50' : ''}`}
                >
                  {/* Flag */}
                  <span className="text-3xl">{country.flag}</span>

                  {/* Name */}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-white truncate">
                      {country.name}
                    </p>
                  </div>

                  {/* Price */}
                  <div className="text-right flex-shrink-0">
                    <p className="font-semibold text-white">
                      {isProcessing ? (
                        <span className="animate-pulse">...</span>
                      ) : (
                        `R$ ${country.price.toFixed(2).replace('.', ',')}`
                      )}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
