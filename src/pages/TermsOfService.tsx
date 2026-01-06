import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

const TermsOfService = () => {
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
          Termos de Uso
        </h1>
        <p className="text-muted-foreground mb-8">
          Última atualização: {new Date().toLocaleDateString("pt-BR")}
        </p>

        <div className="prose prose-neutral dark:prose-invert max-w-none space-y-8">
          {/* 1. Definições */}
          <section>
            <h2 className="text-xl font-semibold text-foreground mb-4">
              1. Definições e Escopo
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              Estes Termos de Uso ("Termos") regem o acesso e uso da plataforma
              Chip Fácil ("Plataforma", "Serviço"), operada por CHIP FÁCIL
              TECNOLOGIA LTDA, pessoa jurídica de direito privado, inscrita no
              CNPJ sob o nº 12.345.678/0001-90, com sede na Av. Paulista, 1000,
              Sala 501, Bela Vista, São Paulo - SP, CEP 01310-100 ("Empresa",
              "Nós").
            </p>
            <p className="text-muted-foreground leading-relaxed mt-4">
              A Plataforma oferece serviços de números virtuais temporários para
              recebimento de mensagens SMS de verificação. Ao utilizar nossos
              serviços, você ("Usuário") concorda integralmente com estes
              Termos.
            </p>
          </section>

          {/* 2. Condições de Uso */}
          <section>
            <h2 className="text-xl font-semibold text-foreground mb-4">
              2. Condições de Uso
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              Para utilizar a Plataforma, o Usuário deve:
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-2 mt-4">
              <li>Ter pelo menos 18 anos de idade ou a maioridade legal em sua jurisdição</li>
              <li>Fornecer informações verdadeiras e atualizadas no cadastro</li>
              <li>Manter a confidencialidade de suas credenciais de acesso</li>
              <li>Utilizar o serviço apenas para finalidades lícitas</li>
              <li>Não compartilhar sua conta com terceiros</li>
            </ul>
          </section>

          {/* 3. Uso Permitido */}
          <section>
            <h2 className="text-xl font-semibold text-foreground mb-4">
              3. Uso Permitido
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              O serviço é destinado a usos legítimos, incluindo, mas não se
              limitando a:
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-2 mt-4">
              <li>Teste e desenvolvimento de aplicativos e sistemas</li>
              <li>Criação de contas corporativas para uso profissional</li>
              <li>Proteção de privacidade do número pessoal em cadastros online</li>
              <li>Gestão de múltiplas contas para fins comerciais legítimos</li>
              <li>Verificação de serviços online de forma segura</li>
            </ul>
          </section>

          {/* 4. Uso Proibido */}
          <section>
            <h2 className="text-xl font-semibold text-foreground mb-4">
              4. Uso Proibido
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              É expressamente proibido utilizar a Plataforma para:
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-2 mt-4">
              <li>Atividades fraudulentas ou ilegais de qualquer natureza</li>
              <li>Criação de contas falsas para fins de spam ou phishing</li>
              <li>Violação de termos de serviço de terceiros</li>
              <li>Assédio, ameaças ou qualquer forma de abuso</li>
              <li>Lavagem de dinheiro ou financiamento de atividades ilícitas</li>
              <li>Evasão de sanções ou restrições legais</li>
              <li>Qualquer atividade que viole leis brasileiras ou internacionais</li>
            </ul>
            <p className="text-muted-foreground leading-relaxed mt-4">
              O descumprimento destas proibições resultará no encerramento
              imediato da conta, sem direito a reembolso, e poderá ser
              comunicado às autoridades competentes.
            </p>
          </section>

          {/* 5. Responsabilidades */}
          <section>
            <h2 className="text-xl font-semibold text-foreground mb-4">
              5. Limitação de Responsabilidade
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              A Empresa fornece o serviço "como está" (as is), sem garantias de
              disponibilidade ininterrupta ou de que atenderá a todas as
              necessidades do Usuário.
            </p>
            <p className="text-muted-foreground leading-relaxed mt-4">
              A Empresa não se responsabiliza por:
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-2 mt-4">
              <li>Indisponibilidade temporária de números em determinados países ou serviços</li>
              <li>Atrasos na entrega de mensagens SMS por fatores externos</li>
              <li>Uso indevido do serviço pelo Usuário</li>
              <li>Danos indiretos, incidentais ou consequenciais</li>
              <li>Ações de terceiros, incluindo operadoras e provedores de serviços</li>
            </ul>
          </section>

          {/* 6. Pagamentos e Reembolsos */}
          <section>
            <h2 className="text-xl font-semibold text-foreground mb-4">
              6. Pagamentos e Reembolsos
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              Os pagamentos são realizados via PIX e o saldo é creditado
              automaticamente após a confirmação. Os valores são em Reais (BRL)
              e não há cobrança de taxas adicionais pela Plataforma.
            </p>
            <p className="text-muted-foreground leading-relaxed mt-4">
              Reembolsos são concedidos automaticamente quando:
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-2 mt-4">
              <li>O número não recebe o SMS dentro do prazo estipulado</li>
              <li>O serviço está indisponível por falha técnica nossa</li>
            </ul>
            <p className="text-muted-foreground leading-relaxed mt-4">
              Não há reembolso para saldo não utilizado ou por desistência do
              Usuário após a compra.
            </p>
          </section>

          {/* 7. Suspensão de Conta */}
          <section>
            <h2 className="text-xl font-semibold text-foreground mb-4">
              7. Suspensão e Encerramento de Conta
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              A Empresa reserva-se o direito de suspender ou encerrar contas
              que:
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-2 mt-4">
              <li>Violem estes Termos de Uso</li>
              <li>Apresentem comportamento suspeito ou fraudulento</li>
              <li>Estejam inativas por período superior a 12 meses</li>
              <li>Sejam objeto de ordem judicial ou administrativa</li>
            </ul>
          </section>

          {/* 8. Propriedade Intelectual */}
          <section>
            <h2 className="text-xl font-semibold text-foreground mb-4">
              8. Propriedade Intelectual
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              Todo o conteúdo da Plataforma, incluindo marca, logotipos,
              interface, código-fonte e documentação, é de propriedade exclusiva
              da CHIP FÁCIL TECNOLOGIA LTDA ou de seus licenciadores.
            </p>
            <p className="text-muted-foreground leading-relaxed mt-4">
              É proibida a reprodução, distribuição ou modificação de qualquer
              conteúdo sem autorização prévia por escrito.
            </p>
          </section>

          {/* 9. Alterações */}
          <section>
            <h2 className="text-xl font-semibold text-foreground mb-4">
              9. Alterações dos Termos
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              A Empresa pode modificar estes Termos a qualquer momento. As
              alterações entrarão em vigor após publicação na Plataforma. O uso
              continuado do serviço após as alterações constitui aceitação dos
              novos Termos.
            </p>
            <p className="text-muted-foreground leading-relaxed mt-4">
              Alterações significativas serão comunicadas por e-mail ou aviso na
              Plataforma com antecedência mínima de 7 dias.
            </p>
          </section>

          {/* 10. Legislação Aplicável */}
          <section>
            <h2 className="text-xl font-semibold text-foreground mb-4">
              10. Legislação Aplicável e Foro
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              Estes Termos são regidos pelas leis da República Federativa do
              Brasil. Fica eleito o Foro Central da Comarca de São Paulo - SP
              para dirimir quaisquer controvérsias decorrentes destes Termos,
              com renúncia expressa a qualquer outro, por mais privilegiado que
              seja.
            </p>
          </section>

          {/* 11. Contato */}
          <section>
            <h2 className="text-xl font-semibold text-foreground mb-4">
              11. Contato
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              Para dúvidas, sugestões ou reclamações sobre estes Termos, entre
              em contato conosco:
            </p>
            <div className="mt-4 p-4 bg-muted/50 rounded-lg">
              <p className="text-foreground font-medium">
                CHIP FÁCIL TECNOLOGIA LTDA
              </p>
              <p className="text-muted-foreground">
                Av. Paulista, 1000, Sala 501 - Bela Vista
              </p>
              <p className="text-muted-foreground">
                São Paulo - SP, CEP 01310-100
              </p>
              <p className="text-muted-foreground mt-2">
                E-mail:{" "}
                <a
                  href="mailto:contato@chipfacil.com.br"
                  className="text-primary hover:underline"
                >
                  contato@chipfacil.com.br
                </a>
              </p>
              <p className="text-muted-foreground">
                Telefone: (11) 3000-0000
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
                className="text-sm text-foreground font-medium"
              >
                Termos de Uso
              </Link>
              <Link
                to="/privacidade"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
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

export default TermsOfService;
