import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

const PrivacyPolicy = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="text-xl font-bold text-foreground">
            Chip Fácil
          </Link>
          <Link to="/anuncio">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Voltar
            </Button>
          </Link>
        </div>
      </header>

      {/* Content */}
      <main className="container mx-auto px-4 py-12 max-w-4xl">
        <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
          Política de Privacidade
        </h1>
        <p className="text-muted-foreground mb-8">
          Última atualização: {new Date().toLocaleDateString("pt-BR")}
        </p>

        <div className="prose prose-neutral dark:prose-invert max-w-none space-y-8">
          {/* Introdução */}
          <section>
            <p className="text-muted-foreground leading-relaxed">
              A CHIP FÁCIL TECNOLOGIA LTDA ("Empresa", "Nós") está comprometida
              com a proteção da privacidade e dos dados pessoais de seus
              usuários. Esta Política de Privacidade descreve como coletamos,
              usamos, armazenamos e protegemos suas informações, em conformidade
              com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018 - LGPD).
            </p>
          </section>

          {/* 1. Controlador de Dados */}
          <section>
            <h2 className="text-xl font-semibold text-foreground mb-4">
              1. Controlador de Dados
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              O controlador dos dados pessoais coletados através da plataforma
              Chip Fácil é:
            </p>
            <div className="mt-4 p-4 bg-muted/50 rounded-lg">
              <p className="text-foreground font-medium">
                CHIP FÁCIL TECNOLOGIA LTDA
              </p>
              <p className="text-muted-foreground">
                CNPJ: 12.345.678/0001-90
              </p>
              <p className="text-muted-foreground">
                Av. Paulista, 1000, Sala 501 - Bela Vista
              </p>
              <p className="text-muted-foreground">
                São Paulo - SP, CEP 01310-100
              </p>
            </div>
          </section>

          {/* 2. Dados Coletados */}
          <section>
            <h2 className="text-xl font-semibold text-foreground mb-4">
              2. Dados Pessoais Coletados
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              Coletamos os seguintes dados pessoais durante o uso da plataforma:
            </p>
            <h3 className="text-lg font-medium text-foreground mt-4 mb-2">
              2.1 Dados fornecidos pelo usuário:
            </h3>
            <ul className="list-disc list-inside text-muted-foreground space-y-2">
              <li>Nome completo</li>
              <li>Endereço de e-mail</li>
              <li>Número de telefone (opcional)</li>
              <li>Dados de autenticação via Telegram (quando aplicável)</li>
            </ul>
            <h3 className="text-lg font-medium text-foreground mt-4 mb-2">
              2.2 Dados coletados automaticamente:
            </h3>
            <ul className="list-disc list-inside text-muted-foreground space-y-2">
              <li>Endereço IP</li>
              <li>Tipo de dispositivo e navegador</li>
              <li>Sistema operacional</li>
              <li>Histórico de uso da plataforma</li>
              <li>Logs de transações e ativações</li>
              <li>Cookies e tecnologias similares</li>
            </ul>
          </section>

          {/* 3. Finalidade */}
          <section>
            <h2 className="text-xl font-semibold text-foreground mb-4">
              3. Finalidade do Tratamento
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              Utilizamos seus dados pessoais para as seguintes finalidades:
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-2 mt-4">
              <li>Criar e gerenciar sua conta na plataforma</li>
              <li>Processar pagamentos e transações</li>
              <li>Fornecer os serviços de números virtuais contratados</li>
              <li>Enviar comunicações sobre sua conta e serviços</li>
              <li>Prevenir fraudes e atividades ilícitas</li>
              <li>Cumprir obrigações legais e regulatórias</li>
              <li>Melhorar nossos produtos e serviços</li>
              <li>Fornecer suporte ao cliente</li>
            </ul>
          </section>

          {/* 4. Base Legal */}
          <section>
            <h2 className="text-xl font-semibold text-foreground mb-4">
              4. Base Legal para o Tratamento
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              O tratamento de dados pessoais é realizado com base nas seguintes
              hipóteses legais previstas na LGPD:
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-2 mt-4">
              <li>
                <strong>Execução de contrato:</strong> para fornecer os serviços
                contratados
              </li>
              <li>
                <strong>Consentimento:</strong> para envio de comunicações de
                marketing (quando aplicável)
              </li>
              <li>
                <strong>Legítimo interesse:</strong> para prevenção de fraudes e
                melhoria dos serviços
              </li>
              <li>
                <strong>Cumprimento de obrigação legal:</strong> para atender
                requisitos regulatórios
              </li>
            </ul>
          </section>

          {/* 5. Compartilhamento */}
          <section>
            <h2 className="text-xl font-semibold text-foreground mb-4">
              5. Compartilhamento de Dados
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              Seus dados pessoais podem ser compartilhados com:
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-2 mt-4">
              <li>
                Processadores de pagamento para conclusão de transações
                financeiras
              </li>
              <li>
                Provedores de infraestrutura de TI para hospedagem e operação da
                plataforma
              </li>
              <li>
                Autoridades públicas quando exigido por lei ou ordem judicial
              </li>
            </ul>
            <p className="text-muted-foreground leading-relaxed mt-4">
              Não vendemos, alugamos ou comercializamos seus dados pessoais para
              terceiros para fins de marketing.
            </p>
          </section>

          {/* 6. Armazenamento */}
          <section>
            <h2 className="text-xl font-semibold text-foreground mb-4">
              6. Armazenamento e Retenção
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              Seus dados pessoais são armazenados em servidores seguros e
              mantidos pelo tempo necessário para cumprir as finalidades para as
              quais foram coletados:
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-2 mt-4">
              <li>
                <strong>Dados de conta:</strong> enquanto a conta estiver ativa
                ou por 5 anos após o encerramento
              </li>
              <li>
                <strong>Dados de transações:</strong> 5 anos para fins fiscais e
                contábeis
              </li>
              <li>
                <strong>Logs de acesso:</strong> 6 meses conforme Marco Civil da
                Internet
              </li>
            </ul>
          </section>

          {/* 7. Seus Direitos */}
          <section>
            <h2 className="text-xl font-semibold text-foreground mb-4">
              7. Seus Direitos (LGPD)
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              De acordo com a LGPD, você tem os seguintes direitos em relação
              aos seus dados pessoais:
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-2 mt-4">
              <li>
                <strong>Confirmação e acesso:</strong> saber se tratamos seus
                dados e acessá-los
              </li>
              <li>
                <strong>Correção:</strong> solicitar a correção de dados
                incompletos ou desatualizados
              </li>
              <li>
                <strong>Anonimização ou eliminação:</strong> solicitar a
                anonimização ou exclusão de dados desnecessários
              </li>
              <li>
                <strong>Portabilidade:</strong> receber seus dados em formato
                estruturado
              </li>
              <li>
                <strong>Revogação do consentimento:</strong> retirar o
                consentimento a qualquer momento
              </li>
              <li>
                <strong>Oposição:</strong> opor-se ao tratamento de dados
              </li>
              <li>
                <strong>Informação:</strong> saber com quem compartilhamos seus
                dados
              </li>
            </ul>
            <p className="text-muted-foreground leading-relaxed mt-4">
              Para exercer seus direitos, entre em contato através do e-mail{" "}
              <a
                href="mailto:privacidade@chipfacil.com.br"
                className="text-primary hover:underline"
              >
                privacidade@chipfacil.com.br
              </a>
              .
            </p>
          </section>

          {/* 8. Segurança */}
          <section>
            <h2 className="text-xl font-semibold text-foreground mb-4">
              8. Segurança dos Dados
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              Implementamos medidas técnicas e organizacionais apropriadas para
              proteger seus dados pessoais contra acesso não autorizado, perda,
              destruição ou alteração:
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-2 mt-4">
              <li>Criptografia de dados em trânsito e em repouso</li>
              <li>Controle de acesso baseado em funções</li>
              <li>Monitoramento contínuo de segurança</li>
              <li>Backups regulares</li>
              <li>Treinamento de equipe em proteção de dados</li>
            </ul>
          </section>

          {/* 9. Cookies */}
          <section>
            <h2 className="text-xl font-semibold text-foreground mb-4">
              9. Cookies e Tecnologias Similares
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              Utilizamos cookies e tecnologias similares para:
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-2 mt-4">
              <li>
                <strong>Cookies essenciais:</strong> necessários para o
                funcionamento da plataforma
              </li>
              <li>
                <strong>Cookies de desempenho:</strong> para analisar o uso e
                melhorar a experiência
              </li>
              <li>
                <strong>Cookies de funcionalidade:</strong> para lembrar suas
                preferências
              </li>
            </ul>
            <p className="text-muted-foreground leading-relaxed mt-4">
              Você pode gerenciar suas preferências de cookies através das
              configurações do seu navegador.
            </p>
          </section>

          {/* 10. Alterações */}
          <section>
            <h2 className="text-xl font-semibold text-foreground mb-4">
              10. Alterações desta Política
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              Esta Política de Privacidade pode ser atualizada periodicamente.
              Notificaremos você sobre alterações significativas por e-mail ou
              através de aviso na plataforma. A data da última atualização é
              indicada no início deste documento.
            </p>
          </section>

          {/* 11. Contato do DPO */}
          <section>
            <h2 className="text-xl font-semibold text-foreground mb-4">
              11. Encarregado de Proteção de Dados (DPO)
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              Para questões relacionadas à proteção de dados pessoais, exercício
              de direitos ou dúvidas sobre esta política, entre em contato com
              nosso Encarregado de Proteção de Dados:
            </p>
            <div className="mt-4 p-4 bg-muted/50 rounded-lg">
              <p className="text-foreground font-medium">
                Encarregado de Proteção de Dados
              </p>
              <p className="text-muted-foreground">
                CHIP FÁCIL TECNOLOGIA LTDA
              </p>
              <p className="text-muted-foreground mt-2">
                E-mail:{" "}
                <a
                  href="mailto:privacidade@chipfacil.com.br"
                  className="text-primary hover:underline"
                >
                  privacidade@chipfacil.com.br
                </a>
              </p>
              <p className="text-muted-foreground">
                Telefone: (11) 3000-0000
              </p>
              <p className="text-muted-foreground mt-2">
                Av. Paulista, 1000, Sala 501 - Bela Vista
              </p>
              <p className="text-muted-foreground">
                São Paulo - SP, CEP 01310-100
              </p>
            </div>
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-8 bg-muted/50 border-t border-border/40 mt-12">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} CHIP FÁCIL TECNOLOGIA LTDA. Todos os
              direitos reservados.
            </p>
            <div className="flex gap-6">
              <Link
                to="/termos"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                Termos de Uso
              </Link>
              <Link
                to="/privacidade"
                className="text-sm text-foreground font-medium"
              >
                Política de Privacidade
              </Link>
              <a
                href="mailto:contato@chipfacil.com.br"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                Contato
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default PrivacyPolicy;
