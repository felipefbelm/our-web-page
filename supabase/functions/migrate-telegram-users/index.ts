import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface MigrationUser {
  telegram_id: number;
  email?: string | null;
}

interface MigrationResult {
  total: number;
  with_email: number;
  without_email: number;
  skipped: number;
  errors: number;
  details: {
    skipped_users: Array<{ telegram_id: number; reason: string }>;
    error_users: Array<{ telegram_id: number; error: string }>;
  };
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Verify admin authorization
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('Missing authorization header');
    }

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    );

    // Verify admin role
    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: userError } = await supabaseAdmin.auth.getUser(token);
    
    if (userError || !user) {
      throw new Error('Unauthorized');
    }

    const { data: roleData } = await supabaseAdmin
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .eq('role', 'admin')
      .maybeSingle();

    if (!roleData) {
      throw new Error('User is not an admin');
    }

    // Parse request body
    const { users } = await req.json() as { users: MigrationUser[] };

    if (!Array.isArray(users) || users.length === 0) {
      throw new Error('Invalid users array');
    }

    console.log(`📋 Starting migration for ${users.length} users`);

    const result: MigrationResult = {
      total: users.length,
      with_email: 0,
      without_email: 0,
      skipped: 0,
      errors: 0,
      details: {
        skipped_users: [],
        error_users: []
      }
    };

    // Process users with progress logging
    for (let i = 0; i < users.length; i++) {
      const user = users[i];
      
      try {
        // Validate telegram_id
        if (!user.telegram_id || typeof user.telegram_id !== 'number') {
          console.error(`❌ Invalid telegram_id:`, user);
          result.errors++;
          result.details.error_users.push({
            telegram_id: user.telegram_id || 0,
            error: 'Invalid telegram_id'
          });
          continue;
        }

        const telegramId = user.telegram_id;
        const hasEmail = user.email && user.email.trim() !== '';
        const email = hasEmail ? user.email!.trim() : null;

        // Log progress every 5 users
        if (i % 5 === 0) {
          console.log(`📊 Progress: ${i}/${users.length} users processed`);
        }

        // Check if telegram_id already exists
        const { data: existingProfile } = await supabaseAdmin
          .from('profiles')
          .select('id, telegram_id')
          .eq('telegram_id', telegramId)
          .maybeSingle();

        if (existingProfile) {
          console.log(`⚠️ Telegram ID ${telegramId} already exists, skipping`);
          result.skipped++;
          result.details.skipped_users.push({
            telegram_id: telegramId,
            reason: 'Telegram ID already exists'
          });
          continue;
        }

        if (hasEmail) {
          // ✅ COMPLETE MIGRATION (user WITH email)
          console.log(`✅ Migrating user ${telegramId} with email: ${email}`);

          // Check if email already exists
          const { data: existingEmail } = await supabaseAdmin
            .from('profiles')
            .select('id, email')
            .eq('email', email)
            .maybeSingle();

          if (existingEmail) {
            console.log(`⚠️ Email ${email} already exists, skipping`);
            result.skipped++;
            result.details.skipped_users.push({
              telegram_id: telegramId,
              reason: 'Email already exists'
            });
            continue;
          }

          // Create user in Auth
          const { data: authUser, error: authError } = await supabaseAdmin.auth.admin.createUser({
            email: email!,
            password: crypto.randomUUID(), // Random password
            email_confirm: true, // Auto-confirm email
            user_metadata: {
              telegram_id: telegramId,
              migrated_from_old_bot: true,
              migration_date: new Date().toISOString(),
              full_name: 'Usuário Migrado'
            }
          });

          if (authError) {
            console.error(`❌ Error creating auth user for ${telegramId}:`, authError);
            result.errors++;
            result.details.error_users.push({
              telegram_id: telegramId,
              error: authError.message
            });
            continue;
          }

          // Update profile with telegram_id
          const { error: profileError } = await supabaseAdmin
            .from('profiles')
            .update({
              telegram_id: telegramId,
              full_name: 'Usuário Migrado'
            })
            .eq('id', authUser.user.id);

          if (profileError) {
            console.error(`❌ Error updating profile for ${telegramId}:`, profileError);
            result.errors++;
            result.details.error_users.push({
              telegram_id: telegramId,
              error: profileError.message
            });
            continue;
          }

          result.with_email++;
          console.log(`✅ Successfully migrated ${telegramId} with email`);

        } else {
          // ⏳ PENDING MIGRATION (user WITHOUT email)
          console.log(`⏳ Creating pending profile for ${telegramId} without email`);

          // Create temporary auth user with pending email
          const tempEmail = `pending_${telegramId}@temp.local`;
          
          const { data: authUser, error: authError } = await supabaseAdmin.auth.admin.createUser({
            email: tempEmail,
            password: crypto.randomUUID(), // Random password
            email_confirm: true, // Auto-confirm
            user_metadata: {
              telegram_id: telegramId,
              migrated_from_old_bot: true,
              migration_date: new Date().toISOString(),
              migration_pending: true,
              full_name: 'Usuário Migrado (Email Pendente)'
            }
          });

          if (authError) {
            console.error(`❌ Error creating pending auth user for ${telegramId}:`, authError);
            result.errors++;
            result.details.error_users.push({
              telegram_id: telegramId,
              error: authError.message
            });
            continue;
          }

          // Update profile with telegram_id and migration_pending flag
          const { error: profileError } = await supabaseAdmin
            .from('profiles')
            .update({
              telegram_id: telegramId,
              migration_pending: true,
              full_name: 'Usuário Migrado (Email Pendente)'
            })
            .eq('id', authUser.user.id);

          if (profileError) {
            console.error(`❌ Error updating pending profile for ${telegramId}:`, profileError);
            result.errors++;
            result.details.error_users.push({
              telegram_id: telegramId,
              error: profileError.message
            });
            continue;
          }

          result.without_email++;
          console.log(`✅ Successfully created pending profile for ${telegramId}`);
        }

      } catch (userError: any) {
        console.error(`❌ Error processing user:`, userError);
        result.errors++;
        result.details.error_users.push({
          telegram_id: user.telegram_id || 0,
          error: userError.message
        });
      }
    }

    console.log(`✅ Migration completed:`, result);

    return new Response(JSON.stringify(result), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error: any) {
    console.error('❌ Error in migrate-telegram-users:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});