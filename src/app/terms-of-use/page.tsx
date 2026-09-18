'use client'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { useRouter } from 'next/navigation'

export default function TermsOfUsePage() {
    const router = useRouter()

    return (
        <div className="min-h-screen bg-background">
            <div className="container mx-auto px-6 py-8">
                {/* Header da página */}
                <div className="mb-8">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => router.push('/dashboard')}
                        className="mb-4 cursor-pointer"
                    >
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Voltar
                    </Button>

                    <div className="max-w-4xl mx-auto">
                        <h1 className="text-3xl font-bold mb-4">Termos de Uso – EbookSIM</h1>
                        <p className="text-muted-foreground">
                            Última atualização: 21 de Agosto de 2025
                        </p>
                    </div>
                </div>

                {/* Conteúdo dos termos */}
                <div className="max-w-4xl mx-auto prose prose-gray dark:prose-invert">
                    <div className="space-y-8">

                        {/* Introdução */}
                        <section>
                            <h2 className="text-2xl font-semibold mb-4">Bem-vindo ao EbookSIM!</h2>
                            <p className="text-muted-foreground leading-relaxed">
                                Estes Termos de Uso regulam o acesso e a utilização do nosso site, bem como de todos os serviços digitais oferecidos pelo EbookSIM, incluindo a compra e o acesso a livros digitais (ebooks).
                            </p>
                            <p className="text-muted-foreground leading-relaxed mt-4">
                                Ao utilizar nossa plataforma, você declara ter lido, entendido e aceito estes Termos. Caso não concorde com alguma disposição, recomendamos que não utilize nossos serviços.
                            </p>
                        </section>

                        {/* Aceitação e Atualizações */}
                        <section>
                            <h2 className="text-2xl font-semibold mb-4">Aceitação e Atualizações</h2>
                            <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                                <li>O uso do EbookSIM implica a aceitação integral destes Termos.</li>
                                <li>Podemos atualizar estes Termos periodicamente para refletir mudanças em nossos serviços ou exigências legais.</li>
                                <li>Alterações relevantes serão comunicadas em nosso site ou, quando possível, por e-mail.</li>
                                <li>A continuidade do uso da plataforma após a publicação de alterações significa que você concorda com a versão atualizada.</li>
                            </ul>
                        </section>

                        {/* Cadastro e Conta do Usuário */}
                        <section>
                            <h2 className="text-2xl font-semibold mb-4">Cadastro e Conta do Usuário</h2>
                            <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                                <li>Algumas funcionalidades (como compras, histórico e biblioteca digital) exigem cadastro.</li>
                                <li>Ao criar uma conta, você deve fornecer informações verdadeiras, completas e atualizadas.</li>
                                <li>O usuário é responsável por manter a confidencialidade de seu login e senha.</li>
                                <li>É proibido compartilhar sua conta com terceiros.</li>
                            </ul>
                        </section>

                        {/* Compras, Pagamentos e Entregas */}
                        <section>
                            <h2 className="text-2xl font-semibold mb-4">Compras, Pagamentos e Entregas</h2>
                            <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                                <li>Os ebooks adquiridos ficam disponíveis em sua conta após a confirmação de pagamento.</li>
                                <li>Trabalhamos com parceiros de pagamento seguros e confiáveis.</li>
                                <li>Todos os preços são exibidos em reais (R$) e incluem tributos aplicáveis.</li>
                                <li>Como se trata de produtos digitais, não há envio físico.</li>
                            </ul>
                        </section>

                        {/* Cancelamento, Troca e Reembolso */}
                        <section>
                            <h2 className="text-2xl font-semibold mb-4">Cancelamento, Troca e Reembolso</h2>
                            <p className="text-muted-foreground leading-relaxed">
                                Em conformidade com o Código de Defesa do Consumidor, você pode solicitar o cancelamento da compra em até 7 dias corridos após a data da transação, desde que o ebook não tenha sido acessado para download ou leitura. O download do ebook, mesmo que parcial, inviabilizará o direito ao reembolso.
                            </p>
                            <p className="text-muted-foreground leading-relaxed mt-4">
                                Após este prazo, não haverá reembolso, salvo em casos excepcionais, como defeitos técnicos comprovados.
                            </p>
                            <p className="text-muted-foreground leading-relaxed mt-4">
                                Para solicitar cancelamentos ou suporte, entre em contato pelo e-mail: <strong>contatosimintermediacoes@gmail.com</strong>.
                            </p>
                        </section>

                        {/* Privacidade e Proteção de Dados */}
                        <section>
                            <h2 className="text-2xl font-semibold mb-4">Privacidade e Proteção de Dados</h2>
                            <p className="text-muted-foreground leading-relaxed">
                                Sua privacidade é prioridade para o EbookSIM.
                            </p>
                            <p className="text-muted-foreground leading-relaxed mt-4">
                                O tratamento de dados pessoais segue a nossa Política de Privacidade, em conformidade com a LGPD (Lei nº 13.709/18).
                            </p>
                            <p className="text-muted-foreground leading-relaxed mt-4">
                                Recomendamos a leitura da Política de Privacidade para entender como coletamos, usamos e protegemos suas informações.
                            </p>
                        </section>

                        {/* Propriedade Intelectual */}
                        <section>
                            <h2 className="text-2xl font-semibold mb-4">Propriedade Intelectual</h2>
                            <p className="text-muted-foreground leading-relaxed">
                                Todo o conteúdo do EbookSIM (textos, imagens, ilustrações, layout, software, ebooks e demais materiais) é protegido por direitos autorais e de propriedade intelectual.
                            </p>
                            <p className="text-muted-foreground leading-relaxed mt-4">
                                A compra de um ebook concede ao usuário apenas o direito de uso pessoal e não transferível.
                            </p>
                            <p className="text-muted-foreground leading-relaxed mt-4">
                                É proibida a reprodução, distribuição, compartilhamento, revenda, cópia ou qualquer uso comercial sem autorização expressa do EbookSIM e/ou dos detentores dos direitos autorais.
                            </p>
                            <p className="text-muted-foreground leading-relaxed mt-4">
                                A violação desses direitos pode acarretar sanções civis e criminais, além da suspensão ou encerramento imediato da conta do usuário no EbookSIM, sem direito a reembolso de valores já pagos.
                            </p>
                        </section>

                        {/* Uso da Plataforma */}
                        <section>
                            <h2 className="text-2xl font-semibold mb-4">Uso da Plataforma</h2>
                            <p className="text-muted-foreground leading-relaxed">
                                O usuário se compromete a utilizar a plataforma de forma legal, ética e respeitosa.
                            </p>
                            <p className="text-muted-foreground leading-relaxed mt-4">
                                É vedado:
                            </p>
                            <ul className="list-disc list-inside space-y-2 text-muted-foreground mt-2">
                                <li>Tentar obter acesso não autorizado a sistemas ou dados do EbookSIM;</li>
                                <li>Inserir comentários ofensivos, difamatórios ou ilegais;</li>
                                <li>Utilizar o site para fins fraudulentos ou ilícitos.</li>
                            </ul>
                        </section>

                        {/* Conteúdo Gerado por Usuários */}
                        <section>
                            <h2 className="text-2xl font-semibold mb-4">Conteúdo Gerado por Usuários</h2>
                            <p className="text-muted-foreground leading-relaxed">
                                Ao enviar comentários, depoimentos ou avaliações, você declara ser o legítimo autor e nos concede uma licença gratuita, mundial e não exclusiva para exibir esse conteúdo em nossas plataformas, sempre respeitando sua autoria.
                            </p>
                        </section>

                        {/* Cookies e Tecnologias de Rastreamento */}
                        <section>
                            <h2 className="text-2xl font-semibold mb-4">Cookies e Tecnologias de Rastreamento</h2>
                            <p className="text-muted-foreground leading-relaxed">
                                O EbookSIM utiliza cookies para melhorar a experiência do usuário, personalizar conteúdo e otimizar nossos serviços. O uso de cookies segue as diretrizes explicadas em nossa Política de Privacidade.
                            </p>
                        </section>

                        {/* Links Externos */}
                        <section>
                            <h2 className="text-2xl font-semibold mb-4">Links Externos</h2>
                            <p className="text-muted-foreground leading-relaxed">
                                Nosso site pode conter links para plataformas de terceiros. O EbookSIM não se responsabiliza por conteúdos, produtos ou práticas de privacidade de sites externos.
                            </p>
                        </section>

                        {/* Limitação de Responsabilidade */}
                        <section>
                            <h2 className="text-2xl font-semibold mb-4">Limitação de Responsabilidade</h2>
                            <p className="text-muted-foreground leading-relaxed">
                                O EbookSIM não garante que o site funcionará de forma ininterrupta ou livre de erros.
                            </p>
                            <p className="text-muted-foreground leading-relaxed mt-4">
                                Não somos responsáveis por:
                            </p>
                            <ul className="list-disc list-inside space-y-2 text-muted-foreground mt-2">
                                <li>Danos decorrentes de falhas técnicas, indisponibilidades ou uso indevido do site;</li>
                                <li>Informações ou conteúdos disponibilizados por terceiros.</li>
                            </ul>
                            <p className="text-muted-foreground leading-relaxed mt-4">
                                O EbookSIM não se responsabiliza por problemas ou limitações decorrentes da incompatibilidade de softwares ou dispositivos utilizados pelo usuário para a leitura e acesso dos ebooks adquiridos. É responsabilidade do usuário certificar-se de possuir os recursos tecnológicos adequados para o consumo do conteúdo digital.
                            </p>
                            <p className="text-muted-foreground leading-relaxed mt-4">
                                O usuário é o único responsável pela utilização que faz do site e dos ebooks adquiridos.
                            </p>
                        </section>

                        {/* Contato */}
                        <section>
                            <h2 className="text-2xl font-semibold mb-4">Contato</h2>
                            <p className="text-muted-foreground leading-relaxed">
                                Em caso de dúvidas, solicitações ou suporte, entre em contato: <strong>contatosimintermediacoes@gmail.com</strong>
                            </p>
                        </section>

                    </div>
                </div>
            </div>
        </div>
    )
}
