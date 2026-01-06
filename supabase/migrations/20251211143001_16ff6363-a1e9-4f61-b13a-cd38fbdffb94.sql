-- Explicitly block anonymous access to profiles table
-- Update existing policies to require authenticated users

-- Drop and recreate policies with explicit auth.uid() IS NOT NULL check

-- 1. Profiles table - Users can view own profile (with explicit auth check)
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile" 
ON public.profiles 
FOR SELECT 
USING (auth.uid() IS NOT NULL AND auth.uid() = id);

-- 2. Profiles table - Users can update own profile (with explicit auth check)
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile" 
ON public.profiles 
FOR UPDATE 
USING (auth.uid() IS NOT NULL AND auth.uid() = id)
WITH CHECK (auth.uid() IS NOT NULL AND auth.uid() = id);

-- 3. Profiles table - Admins can view all profiles (already has auth check via has_role)
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
CREATE POLICY "Admins can view all profiles" 
ON public.profiles 
FOR SELECT 
USING (auth.uid() IS NOT NULL AND has_role(auth.uid(), 'admin'));

-- 4. Profiles table - Admins can update all profiles (already has auth check via has_role)
DROP POLICY IF EXISTS "Admins can update all profiles" ON public.profiles;
CREATE POLICY "Admins can update all profiles" 
ON public.profiles 
FOR UPDATE 
USING (auth.uid() IS NOT NULL AND has_role(auth.uid(), 'admin'));

-- 5. Transactions table - Users can view own transactions (with explicit auth check)
DROP POLICY IF EXISTS "Users can view own transactions" ON public.transactions;
CREATE POLICY "Users can view own transactions" 
ON public.transactions 
FOR SELECT 
USING (auth.uid() IS NOT NULL AND auth.uid() = user_id);

-- 6. Transactions table - Users can insert own transactions (with explicit auth check)
DROP POLICY IF EXISTS "Users can insert own transactions" ON public.transactions;
CREATE POLICY "Users can insert own transactions" 
ON public.transactions 
FOR INSERT 
WITH CHECK (auth.uid() IS NOT NULL AND auth.uid() = user_id);

-- 7. Transactions table - Admins can view all transactions (with explicit auth check)
DROP POLICY IF EXISTS "Admins can view all transactions" ON public.transactions;
CREATE POLICY "Admins can view all transactions" 
ON public.transactions 
FOR SELECT 
USING (auth.uid() IS NOT NULL AND has_role(auth.uid(), 'admin'));

-- 8. Transactions table - Admins can update all transactions (with explicit auth check)
DROP POLICY IF EXISTS "Admins can update all transactions" ON public.transactions;
CREATE POLICY "Admins can update all transactions" 
ON public.transactions 
FOR UPDATE 
USING (auth.uid() IS NOT NULL AND has_role(auth.uid(), 'admin'));

-- 9. Transactions table - Admins can insert transactions (with explicit auth check)
DROP POLICY IF EXISTS "Admins can insert transactions" ON public.transactions;
CREATE POLICY "Admins can insert transactions" 
ON public.transactions 
FOR INSERT 
WITH CHECK (auth.uid() IS NOT NULL AND has_role(auth.uid(), 'admin'));

-- 10. Transactions table - Bot admins can view customer transactions (with explicit auth check)
DROP POLICY IF EXISTS "Bot admins can view customer transactions" ON public.transactions;
CREATE POLICY "Bot admins can view customer transactions" 
ON public.transactions 
FOR SELECT 
USING (auth.uid() IS NOT NULL AND source_bot_id IN (
  SELECT bot_id FROM bot_admins WHERE user_id = auth.uid()
));

-- 11. Transactions table - Bot owners can view their customer transactions (with explicit auth check)
DROP POLICY IF EXISTS "Bot owners can view their customer transactions" ON public.transactions;
CREATE POLICY "Bot owners can view their customer transactions" 
ON public.transactions 
FOR SELECT 
USING (auth.uid() IS NOT NULL AND source_bot_id IN (
  SELECT id FROM telegram_bots WHERE owner_id = auth.uid()
));