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
                        onClick={() => router.back()}
                        className="mb-4 cursor-pointer"
                    >
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Voltar
                    </Button>

                    <div className="max-w-4xl mx-auto">
                        <h1 className="text-3xl font-bold mb-4">Termos de Uso</h1>
                        <p className="text-muted-foreground">
                            Última atualização: 29 de Julho de 2025
                        </p>
                    </div>
                </div>

                {/* Conteúdo dos termos */}
                <div className="max-w-4xl mx-auto prose prose-gray dark:prose-invert max-w-none">
                    <div className="space-y-8">

                        {/* Introdução */}
                        <section>
                            <h2 className="text-2xl font-semibold mb-4">Seja Bem-Vindo ao EbookSIM</h2>
                            <p className="text-muted-foreground leading-relaxed">
                                Antes de explorar tudo o que temos a oferecer, é importante que você entenda e concorde
                                com algumas regras básicas que regem o uso do nosso site EbookSIM, e qualquer outro
                                serviço digital que nós oferecemos, como nossa plataforma de e-commerce de livros digitais.
                            </p>
                            <p className="text-muted-foreground leading-relaxed mt-4">
                                Ao usar nosso site e serviços, você automaticamente concorda em seguir as regras que
                                estabelecemos aqui. Caso não concorde com algo, por favor, considere não usar nossos
                                serviços. É muito importante para nós que você se sinta seguro e informado a todo momento.
                            </p>
                        </section>

                        {/* Aceitando os Termos */}
                        <section>
                            <h2 className="text-2xl font-semibold mb-4">1. Aceitando os Termos</h2>
                            <p className="text-muted-foreground leading-relaxed">
                                Ao navegar e usar o site do EbookSIM, você concorda automaticamente com nossas regras
                                e condições. Estamos sempre procurando melhorar, então esses termos podem mudar de
                                vez em quando. Se fizermos alterações significativas, vamos postar as atualizações
                                aqui no site. Continuar usando o site após essas mudanças significa que você aceita
                                os novos termos.
                            </p>
                        </section>

                        {/* Como Usar o Nosso Site */}
                        <section>
                            <h2 className="text-2xl font-semibold mb-4">2. Como Usar o Nosso Site</h2>
                            <p className="text-muted-foreground leading-relaxed">
                                A maior parte do nosso site está aberta para você sem a necessidade de cadastro.
                                No entanto, algumas seções especiais como compras, biblioteca pessoal e favoritos
                                podem exigir que você crie uma conta. Pedimos que você seja honesto ao fornecer
                                suas informações e que mantenha sua senha e login seguros. Se decidir compartilhar
                                algum conteúdo conosco, como comentários sobre livros, por favor, faça-o de maneira
                                respeitosa e dentro da lei.
                            </p>
                        </section>

                        {/* Sua Privacidade */}
                        <section>
                            <h2 className="text-2xl font-semibold mb-4">3. Sua Privacidade</h2>
                            <p className="text-muted-foreground leading-relaxed">
                                No EbookSIM, a privacidade é um valor essencial. Ao interagir com nosso site, você
                                aceita nossa Política de Privacidade, que detalha nossa abordagem responsável e
                                conforme às leis para o manejo dos seus dados pessoais. Nosso compromisso é com a
                                transparência e a segurança: explicamos como coletamos, usamos e protegemos suas
                                informações, garantindo sua privacidade e oferecendo controle sobre seus dados.
                            </p>
                            <p className="text-muted-foreground leading-relaxed mt-4">
                                Adotamos práticas de segurança para proteger suas informações contra acesso não
                                autorizado e compartilhamento indevido, assegurando que qualquer cooperação com
                                terceiros ocorra apenas com base na sua aprovação ou exigências legais claras,
                                reafirmando nosso comprometimento com a sua confiança e segurança digital.
                            </p>
                        </section>

                        {/* Direitos de Conteúdo */}
                        <section>
                            <h2 className="text-2xl font-semibold mb-4">4. Direitos de Conteúdo</h2>
                            <p className="text-muted-foreground leading-relaxed">
                                O conteúdo disponível no site do EbookSIM, incluindo, mas não se limitando a,
                                textos, imagens, ilustrações, designs, ícones, fotografias, programas de computador,
                                videoclipes e áudios, constitui propriedade intelectual protegida tanto pela
                                legislação nacional quanto por tratados internacionais sobre direitos autorais e
                                propriedade industrial. Essa propriedade engloba não apenas materiais diretamente
                                produzidos e publicados por nós, mas também conteúdos que são utilizados sob licença
                                ou permissão de terceiros, garantindo que todos os direitos sejam respeitados conforme
                                as normativas vigentes.
                            </p>
                            <p className="text-muted-foreground leading-relaxed mt-4">
                                Ao acessar nosso site, você recebe uma licença limitada, não exclusiva e revogável
                                para visualizar e usar o conteúdo para fins pessoais e não comerciais. Isso implica
                                que qualquer reprodução, distribuição, transmissão ou modificação do conteúdo, sem a
                                devida autorização escrita do EbookSIM, é estritamente proibida. Tal restrição visa
                                proteger os direitos de propriedade intelectual associados aos materiais disponibilizados,
                                assegurando que sua utilização não infrinja os direitos dos criadores ou detentores
                                desses direitos, além de promover um ambiente de respeito e valorização da criatividade
                                e inovação.
                            </p>
                        </section>

                        {/* Cookies e Mais */}
                        <section>
                            <h2 className="text-2xl font-semibold mb-4">5. Cookies e Mais</h2>
                            <p className="text-muted-foreground leading-relaxed">
                                Utilizamos cookies para melhorar sua experiência, coletando informações anônimas durante
                                sua visita, como suas preferências de idioma, duração da visita, páginas acessadas,
                                e outras estatísticas de uso. Esses dados nos ajudam a personalizar seu conteúdo,
                                otimizar a navegação, melhorar continuamente o site em design e funcionalidade, e
                                garantir sua segurança online. Esta prática é essencial para nos permitir oferecer
                                um serviço mais ajustado às suas necessidades e resolver qualquer problema que possa
                                surgir mais rapidamente.
                            </p>
                            <p className="text-muted-foreground leading-relaxed mt-4">
                                Se você preferir limitar ou recusar o uso de cookies, a configuração pode ser ajustada
                                através do seu navegador. Isso pode afetar a sua experiência no site, pois algumas
                                funcionalidades dependem dos cookies para funcionar corretamente. Entendemos a importância
                                do controle sobre suas informações e queremos que você saiba que, ao ajustar as configurações
                                para bloquear cookies, algumas partes do nosso site podem não oferecer a experiência
                                completa pretendida.
                            </p>
                        </section>

                        {/* Explorando Links Externos */}
                        <section>
                            <h2 className="text-2xl font-semibold mb-4">6. Explorando Links Externos</h2>
                            <p className="text-muted-foreground leading-relaxed">
                                Nosso site pode incluir links para sites externos que achamos que podem ser do seu
                                interesse. Note que não temos controle sobre esses sites externos e, portanto, não
                                somos responsáveis pelo seu conteúdo ou políticas.
                            </p>
                        </section>

                        {/* Mudanças e Atualizações */}
                        <section>
                            <h2 className="text-2xl font-semibold mb-4">7. Mudanças e Atualizações</h2>
                            <p className="text-muted-foreground leading-relaxed">
                                A evolução é parte de como operamos, o que significa que estes Termos de Uso podem
                                passar por atualizações para refletir melhor as mudanças em nossos serviços ou na
                                legislação. Sempre que isso acontecer, você encontrará a versão mais recente disponível
                                aqui. Se as mudanças forem significativas, faremos o possível para notificá-lo através
                                dos meios de contato que você nos forneceu.
                            </p>
                            <p className="text-muted-foreground leading-relaxed mt-4">
                                Continuar a acessar o site após essas mudanças indica que você concorda com os novos
                                termos. Se, por qualquer motivo, você não concordar com as atualizações, pedimos que
                                não continue utilizando nosso site e serviços.
                            </p>
                        </section>

                        {/* Limitação de Responsabilidade */}
                        <section>
                            <h2 className="text-2xl font-semibold mb-4">8. Limitação de Responsabilidade</h2>
                            <p className="text-muted-foreground leading-relaxed">
                                O EbookSIM se esforça para fornecer informações precisas, atualizadas e de qualidade.
                                No entanto, não garantimos que todo o conteúdo esteja livre de erros, interrupções ou
                                que seja aplicável a todas as situações individuais. As informações presentes no site
                                são meramente informativas e não devem ser consideradas como orientação profissional,
                                financeira ou jurídica.
                            </p>
                            <p className="text-muted-foreground leading-relaxed mt-4">
                                Ao utilizar o site, você concorda que o EbookSIM, seus proprietários, colaboradores
                                e parceiros não poderão ser responsabilizados por quaisquer danos diretos, indiretos,
                                incidentais, consequenciais ou punitivos resultantes do uso ou da incapacidade de uso
                                de nosso site e de seu conteúdo.
                            </p>
                        </section>

                        {/* Conteúdo Gerado por Usuários */}
                        <section>
                            <h2 className="text-2xl font-semibold mb-4">9. Conteúdo Gerado por Usuários</h2>
                            <p className="text-muted-foreground leading-relaxed">
                                Ao enviar comentários, depoimentos sobre livros ou qualquer outro tipo de conteúdo
                                para o site EbookSIM, você declara ser o legítimo autor do material enviado e nos
                                concede uma licença gratuita, irrevogável e sem restrições territoriais para utilizar,
                                reproduzir e divulgar esse conteúdo em nossas plataformas, sempre respeitando a sua autoria.
                            </p>
                        </section>

                        {/* Contato */}
                        <section>
                            <h2 className="text-2xl font-semibold mb-4">Dúvidas ou Comentários?</h2>
                            <p className="text-muted-foreground leading-relaxed">
                                Se tiver dúvidas sobre estes termos, não hesite em nos contatar através do e-mail
                                <strong> jbmidiadigital@gmail.com</strong>.
                            </p>
                        </section>

                    </div>
                </div>
            </div>
        </div>
    )
} 
