'use client'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { useRouter } from 'next/navigation'

export default function PrivacyPolicyPage() {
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
                        <h1 className="text-3xl font-bold mb-4">Política de Privacidade – EbookSIM</h1>
                        <p className="text-muted-foreground">
                            Última atualização: 21 de Agosto de 2025
                        </p>
                    </div>
                </div>

                {/* Conteúdo da política */}
                <div className="max-w-4xl mx-auto prose prose-gray dark:prose-invert">
                    <div className="space-y-8">

                        {/* Introdução */}
                        <section>
                            <h2 className="text-2xl font-semibold mb-4">Bem-vindo ao EbookSIM</h2>
                            <p className="text-muted-foreground leading-relaxed">
                                O EbookSIM, produto da Sim Intermediações inscrita no CNPJ nº 38.486.051/0001-48, com sede no Beco Neutel Maia, nº 21 – Bosque, Rio Branco/AC – CEP 69900-430, valoriza e respeita a sua privacidade.
                            </p>
                            <p className="text-muted-foreground leading-relaxed mt-4">
                                Esta Política de Privacidade descreve de forma clara como coletamos, utilizamos, armazenamos e protegemos seus dados pessoais ao interagir com nosso site, aplicativos, serviços digitais e demais plataformas sob nossa responsabilidade.
                            </p>
                            <p className="text-muted-foreground leading-relaxed mt-4">
                                Ao acessar e utilizar nossos serviços, você declara estar ciente e de acordo com as práticas descritas nesta política.
                            </p>
                        </section>

                        {/* Definições */}
                        <section>
                            <h2 className="text-2xl font-semibold mb-4">Definições</h2>
                            <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                                <li><strong>Dados Pessoais:</strong> informações que identificam ou possam identificar uma pessoa física.</li>
                                <li><strong>Dados Pessoais Sensíveis:</strong> informações que revelem origem racial/étnica, convicções religiosas, opiniões políticas, dados genéticos, biométricos, entre outros definidos pela lei.</li>
                                <li><strong>Tratamento de Dados:</strong> toda operação realizada com Dados Pessoais, como coleta, registro, armazenamento, uso, compartilhamento e exclusão.</li>
                                <li><strong>Legislação Aplicável:</strong> inclui, mas não se limita à Lei Geral de Proteção de Dados Pessoais (LGPD – Lei nº 13.709/18).</li>
                            </ul>
                        </section>

                        {/* Dados Coletados */}
                        <section>
                            <h2 className="text-2xl font-semibold mb-4">Dados Coletados</h2>

                            <div className="space-y-4">
                                <div>
                                    <h3 className="text-xl font-medium mb-2">Informações fornecidas por você:</h3>
                                    <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                                        <li><strong>Nome completo</strong> - Para identificação e personalização.</li>
                                        <li><strong>E-mail</strong> - Para comunicação e envio de ebooks.</li>
                                        <li><strong>Foto do perfil</strong> - Para identificação dentro da plataforma e personalização da área do membro.</li>
                                        <li><strong>Endereço físico</strong> - É usado quando for necessário para envio do faturamento.</li>
                                        <li><strong>Dados de pagamento</strong> - Os nossos dados de pagamentos são processados por parceiros de pagamento, fazendo necessário a inclusão de dados sensíveis em um ambiente seguro.</li>
                                        <li>Outras informações fornecidas voluntariamente em cadastros, compras ou contato.</li>
                                    </ul>
                                </div>

                                <div>
                                    <h3 className="text-xl font-medium mb-2">Informações coletadas automaticamente:</h3>
                                    <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                                        <li>Endereço IP e dados do dispositivo</li>
                                        <li>Tipo de navegador e sistema operacional</li>
                                        <li>Páginas visitadas e tempo de navegação</li>
                                        <li>Origem do tráfego (sites ou buscas que levaram ao EbookSIM)</li>
                                        <li>Dados sobre interação com produtos, anúncios e funcionalidades.</li>
                                    </ul>
                                </div>
                            </div>
                        </section>

                        {/* Cookies */}
                        <section>
                            <h2 className="text-2xl font-semibold mb-4">Uso de Cookies</h2>
                            <p className="text-muted-foreground leading-relaxed mb-4">
                                Utilizamos cookies e tecnologias semelhantes para:
                            </p>
                            <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                                <li>Garantir o funcionamento do site (cookies essenciais);</li>
                                <li>Analisar o desempenho e melhorar sua experiência (cookies analíticos);</li>
                                <li>Personalizar navegação e lembrar preferências (cookies de funcionalidade);</li>
                                <li>Exibir anúncios relevantes (cookies de publicidade).</li>
                            </ul>
                            <p className="text-muted-foreground leading-relaxed mt-4">
                                Você pode ajustar suas preferências de cookies diretamente em seu navegador.
                            </p>
                        </section>

                        {/* Finalidades */}
                        <section>
                            <h2 className="text-2xl font-semibold mb-4">Finalidades do Uso dos Dados</h2>
                            <p className="text-muted-foreground leading-relaxed mb-4">
                                Os dados coletados são utilizados para:
                            </p>
                            <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                                <li>Processar e entregar suas compras de ebooks;</li>
                                <li>Melhorar a experiência no site e recomendar conteúdos;</li>
                                <li>Enviar comunicações, ofertas e promoções (com seu consentimento);</li>
                                <li>Cumprir obrigações legais e regulatórias;</li>
                                <li>Garantir segurança e prevenção contra fraudes.</li>
                            </ul>
                        </section>

                        {/* Compartilhamento */}
                        <section>
                            <h2 className="text-2xl font-semibold mb-4">Compartilhamento de Dados</h2>
                            <p className="text-muted-foreground leading-relaxed mb-4">
                                Podemos compartilhar seus dados com:
                            </p>
                            <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                                <li>Parceiros de pagamento e serviços de entrega (quando aplicável);</li>
                                <li>Fornecedores de tecnologia e marketing que atuam em nome do EbookSIM</li>
                                <li>provedores de meios de pagamento, plataformas de e-mail marketing;</li>
                                <li>Autoridades legais quando houver obrigação regulatória ou determinação judicial;</li>
                                <li>Em casos de fusão, aquisição ou venda de ativos, garantindo a continuidade da proteção de dados.</li>
                            </ul>
                            <p className="text-muted-foreground leading-relaxed mt-4">
                                <strong>Nunca vendemos ou comercializamos seus dados pessoais.</strong>
                            </p>
                        </section>

                        {/* Links externos */}
                        <section>
                            <h2 className="text-2xl font-semibold mb-4">Links Externos</h2>
                            <p className="text-muted-foreground leading-relaxed">
                                Nosso site pode conter links para plataformas de terceiros (ex: redes sociais, gateways de pagamento).
                            </p>
                            <p className="text-muted-foreground leading-relaxed mt-4">
                                O EbookSIM não se responsabiliza pelas práticas de privacidade desses sites. Recomendamos que você leia as respectivas políticas de privacidade antes de fornecer informações pessoais.
                            </p>
                        </section>

                        {/* Direitos */}
                        <section>
                            <h2 className="text-2xl font-semibold mb-4">Direitos do Usuário</h2>
                            <p className="text-muted-foreground leading-relaxed mb-4">
                                De acordo com a LGPD, você tem direito a:
                            </p>
                            <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                                <li>Confirmar se tratamos seus dados pessoais;</li>
                                <li>Acessar, corrigir ou atualizar seus dados;</li>
                                <li>Solicitar exclusão de informações (quando aplicável);</li>
                                <li>Restringir ou se opor ao tratamento;</li>
                                <li>Solicitar portabilidade dos dados;</li>
                                <li>Retirar seu consentimento a qualquer momento.</li>
                            </ul>
                            <p className="text-muted-foreground leading-relaxed mt-4">
                                Para exercer seus direitos, entre em contato pelo e-mail: <strong>contatosimintermediacoes@gmail.com</strong>.
                            </p>
                        </section>

                        {/* Segurança */}
                        <section>
                            <h2 className="text-2xl font-semibold mb-4">Segurança das Informações</h2>
                            <p className="text-muted-foreground leading-relaxed">
                                Adotamos medidas técnicas e organizacionais para proteger seus dados contra acessos não autorizados, perda ou uso indevido.
                            </p>
                            <p className="text-muted-foreground leading-relaxed mt-4">
                                No entanto, nenhum sistema é totalmente imune a incidentes. Caso ocorra algum incidente de segurança relevante, nós imediatamente acionaremos o nosso time de Infraestrutura de Redes e Segurança para aplicar as medidas de segurança de boa prática adotada, analisando todas as cadeias e estrutura (de Criptografia, Firewalls, Acessos restritos físicos e digitais, etc), onde nesse tempo você será notificado, assim como as autoridades competentes, conforme exige a lei.
                            </p>
                        </section>

                        {/* Alterações */}
                        <section>
                            <h2 className="text-2xl font-semibold mb-4">Alterações nesta Política</h2>
                            <p className="text-muted-foreground leading-relaxed">
                                Podemos atualizar esta Política de Privacidade periodicamente para refletir melhorias, mudanças legais ou ajustes em nossos serviços.
                            </p>
                            <p className="text-muted-foreground leading-relaxed mt-4">
                                Sempre publicaremos a versão mais recente em nosso site, com a respectiva data de atualização.
                            </p>
                        </section>

                        {/* Contato */}
                        <section>
                            <h2 className="text-2xl font-semibold mb-4">Contato</h2>
                            <p className="text-muted-foreground leading-relaxed">
                                Se tiver dúvidas, solicitações ou preocupações sobre esta Política de Privacidade, fale conosco em: <strong>contatosimintermediacoes@gmail.com</strong>
                            </p>
                        </section>

                    </div>
                </div>
            </div>
        </div>
    )
}
