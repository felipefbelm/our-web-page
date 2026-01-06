-- RLS Policies para Admin
-- Permitir admins verem todos os perfis
CREATE POLICY "Admins can view all profiles"
ON profiles FOR SELECT
TO authenticated
USING (has_role(auth.uid(), 'admin'));

-- Permitir admins atualizarem qualquer perfil (saldo, etc)
CREATE POLICY "Admins can update all profiles"
ON profiles FOR UPDATE
TO authenticated
USING (has_role(auth.uid(), 'admin'));

-- Permitir admins verem todas as ativações
CREATE POLICY "Admins can view all activations"
ON activations FOR SELECT
TO authenticated
USING (has_role(auth.uid(), 'admin'));

-- Permitir admins atualizarem qualquer ativação
CREATE POLICY "Admins can update all activations"
ON activations FOR UPDATE
TO authenticated
USING (has_role(auth.uid(), 'admin'));

-- Permitir admins verem todas as transações
CREATE POLICY "Admins can view all transactions"
ON transactions FOR SELECT
TO authenticated
USING (has_role(auth.uid(), 'admin'));

-- Permitir admins inserirem transações (para ajustes manuais)
CREATE POLICY "Admins can insert transactions"
ON transactions FOR INSERT
TO authenticated
WITH CHECK (has_role(auth.uid(), 'admin'));

-- Permitir admins atualizarem transações
CREATE POLICY "Admins can update all transactions"
ON transactions FOR UPDATE
TO authenticated
USING (has_role(auth.uid(), 'admin'));

-- Permitir admins verem todos os serviços
CREATE POLICY "Admins can view all services"
ON services FOR SELECT
TO authenticated
USING (has_role(auth.uid(), 'admin'));

-- Permitir admins atualizarem serviços
CREATE POLICY "Admins can update services"
ON services FOR UPDATE
TO authenticated
USING (has_role(auth.uid(), 'admin'));

-- Permitir admins verem ganhos de indicação de todos
CREATE POLICY "Admins can view all referral earnings"
ON referral_earnings FOR SELECT
TO authenticated
USING (has_role(auth.uid(), 'admin'));

-- Permitir admins verem favoritos de todos
CREATE POLICY "Admins can view all favorites"
ON user_favorite_services FOR SELECT
TO authenticated
USING (has_role(auth.uid(), 'admin'));