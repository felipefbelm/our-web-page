import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Helper function to create HMAC-SHA256
async function hmacSha256(key: ArrayBuffer, data: string): Promise<ArrayBuffer> {
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    key,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const encoder = new TextEncoder();
  return await crypto.subtle.sign('HMAC', cryptoKey, encoder.encode(data));
}

// Convert ArrayBuffer to hex string
function arrayBufferToHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

// Validate initData hash with a given bot token
async function validateHash(initData: string, botToken: string): Promise<boolean> {
  const urlParams = new URLSearchParams(initData);
  const hash = urlParams.get('hash');
  urlParams.delete('hash');
  
  const sortedParams = Array.from(urlParams.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}=${value}`)
    .join('\n');

  const encoder = new TextEncoder();
  const webAppDataKey = encoder.encode('WebAppData');
  const secretKey = await hmacSha256(webAppDataKey.buffer as ArrayBuffer, botToken);
  const calculatedHashBuffer = await hmacSha256(secretKey, sortedParams);
  const calculatedHash = arrayBufferToHex(calculatedHashBuffer);

  return calculatedHash === hash;
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { initData, email, bot_username } = await req.json();
    console.log('Telegram auth request received', { bot_username: bot_username || 'main platform' });

    if (!initData) {
      console.error('No initData provided');
      return new Response(
        JSON.stringify({ error: 'No initData provided' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Create Supabase admin client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { autoRefreshToken: false, persistSession: false }
    });

    // Determine which bot token to use for validation
    let botToken: string | null = null;
    let sourceBotId: string | null = null;

    // If bot_username is provided, try to get that bot's token first
    if (bot_username) {
      const { data: botData } = await supabase
        .from('telegram_bots')
        .select('id, bot_token')
        .eq('bot_username', bot_username)
        .eq('status', 'approved')
        .eq('is_active', true)
        .maybeSingle();
      
      if (botData?.bot_token) {
        sourceBotId = botData.id;
        botToken = botData.bot_token;
        console.log(`Using reseller bot token for: ${bot_username}`);
      } else {
        console.log(`Reseller bot not found or inactive: ${bot_username}, will try main bot token`);
      }
    }

    // Try validation with reseller bot token if available
    let hashValid = false;
    if (botToken) {
      hashValid = await validateHash(initData, botToken);
      if (hashValid) {
        console.log('Hash validated with reseller bot token');
      } else {
        console.log('Hash invalid with reseller bot token, trying main bot');
      }
    }

    // If not valid yet, try with main platform bot token
    if (!hashValid) {
      const mainBotToken = Deno.env.get('TELEGRAM_BOT_TOKEN');
      if (!mainBotToken) {
        console.error('TELEGRAM_BOT_TOKEN not configured');
        return new Response(
          JSON.stringify({ error: 'Server configuration error' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      hashValid = await validateHash(initData, mainBotToken);
      if (hashValid) {
        console.log('Hash validated with main bot token');
        // If validated with main bot, clear reseller source
        sourceBotId = null;
      }
    }

    if (!hashValid) {
      console.error('Invalid hash - data may have been tampered with');
      return new Response(
        JSON.stringify({ error: 'Invalid authentication data' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Parse URL params for validation
    const urlParams = new URLSearchParams(initData);

    // Check auth_date is not too old (24 hours)
    const authDate = parseInt(urlParams.get('auth_date') || '0');
    const now = Math.floor(Date.now() / 1000);
    if (now - authDate > 86400) {
      console.error('Auth data expired');
      return new Response(
        JSON.stringify({ error: 'Authentication data expired' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Parse user data
    const userDataStr = urlParams.get('user');
    if (!userDataStr) {
      console.error('No user data in initData');
      return new Response(
        JSON.stringify({ error: 'No user data provided' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const telegramUser = JSON.parse(userDataStr);
    console.log('Telegram user:', telegramUser.id, telegramUser.username || telegramUser.first_name);

    // Check if user exists by telegram_id
    const { data: existingProfile, error: profileError } = await supabase
      .from('profiles')
      .select('id, email, source_bot_id')
      .eq('telegram_id', telegramUser.id)
      .maybeSingle();

    if (profileError) {
      console.error('Error checking existing profile:', profileError);
      throw profileError;
    }

    let userId: string;
    let userEmail: string;

    if (existingProfile) {
      // Existing user - sign in
      console.log('Found existing user:', existingProfile.id);
      userId = existingProfile.id;
      userEmail = existingProfile.email;

      // Update profile with latest Telegram info
      // Only update source_bot_id if user doesn't have one yet (first bot they used)
      const updateData: Record<string, unknown> = {
        telegram_username: telegramUser.username || null,
        telegram_photo_url: telegramUser.photo_url || null,
        full_name: telegramUser.first_name + (telegramUser.last_name ? ` ${telegramUser.last_name}` : ''),
        updated_at: new Date().toISOString(),
      };

      // Only set source_bot_id if user doesn't have one and we have a bot
      if (!existingProfile.source_bot_id && sourceBotId) {
        updateData.source_bot_id = sourceBotId;
        console.log(`Setting source_bot_id for existing user: ${sourceBotId}`);
      }

      await supabase
        .from('profiles')
        .update(updateData)
        .eq('id', userId);

    } else {
      // New user - need email
      if (!email) {
        console.log('New user needs email');
        return new Response(
          JSON.stringify({
            error: 'EMAIL_REQUIRED',
            message: 'Email é necessário para criar uma nova conta',
            userData: {
              telegram_id: telegramUser.id,
              name: telegramUser.first_name + (telegramUser.last_name ? ` ${telegramUser.last_name}` : ''),
              username: telegramUser.username,
            }
          }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return new Response(
          JSON.stringify({ error: 'INVALID_EMAIL', message: 'Email inválido' }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Check if email is already in use
      const { data: emailCheck } = await supabase
        .from('profiles')
        .select('id')
        .eq('email', email)
        .maybeSingle();

      if (emailCheck) {
        return new Response(
          JSON.stringify({ error: 'EMAIL_IN_USE', message: 'Este email já está em uso' }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Create new user
      console.log('Creating new user with email:', email);
      userEmail = email;
      const tempPassword = crypto.randomUUID();

      const { data: newUser, error: createError } = await supabase.auth.admin.createUser({
        email: userEmail,
        password: tempPassword,
        email_confirm: true,
        user_metadata: {
          full_name: telegramUser.first_name + (telegramUser.last_name ? ` ${telegramUser.last_name}` : ''),
          telegram_id: telegramUser.id,
          telegram_username: telegramUser.username,
        }
      });

      if (createError) {
        console.error('Error creating user:', createError);
        throw createError;
      }

      userId = newUser.user.id;

      // Update profile with Telegram info AND source_bot_id
      const profileUpdate: Record<string, unknown> = {
        telegram_id: telegramUser.id,
        telegram_username: telegramUser.username || null,
        telegram_photo_url: telegramUser.photo_url || null,
        full_name: telegramUser.first_name + (telegramUser.last_name ? ` ${telegramUser.last_name}` : ''),
      };

      // Set source_bot_id for new users if they came from a reseller bot
      if (sourceBotId) {
        profileUpdate.source_bot_id = sourceBotId;
        console.log(`Setting source_bot_id for new user: ${sourceBotId}`);
      }

      await supabase
        .from('profiles')
        .update(profileUpdate)
        .eq('id', userId);
    }

    // Generate a session for the user
    const sessionPassword = crypto.randomUUID();
    
    const { error: updateError } = await supabase.auth.admin.updateUserById(userId, {
      password: sessionPassword,
    });

    if (updateError) {
      console.error('Error updating user password:', updateError);
      throw updateError;
    }

    // Sign in with the temporary password to get tokens
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const anonSupabase = createClient(supabaseUrl, anonKey);

    const { data: signIn, error: signError } = await anonSupabase.auth.signInWithPassword({
      email: userEmail,
      password: sessionPassword,
    });

    if (signError) {
      console.error('Error signing in:', signError);
      throw signError;
    }

    console.log('Successfully authenticated user:', userId, sourceBotId ? `(source bot: ${sourceBotId})` : '(main platform)');

    // Ensure bot-specific balance record exists if coming from a reseller bot
    if (sourceBotId) {
      await supabase.rpc('ensure_bot_balance', {
        target_user_id: userId,
        target_bot_id: sourceBotId
      });
      console.log(`Ensured bot balance record for user ${userId} in bot ${sourceBotId}`);
    }

    return new Response(
      JSON.stringify({
        access_token: signIn.session?.access_token,
        refresh_token: signIn.session?.refresh_token,
        user: signIn.user,
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: unknown) {
    console.error('Telegram auth error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Internal server error';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
