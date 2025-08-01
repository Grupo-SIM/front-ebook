'use client'
import { usePathname } from 'next/navigation'

export default function Footer() {
    const pathname = usePathname()

    // Se estiver em uma página de auth, não mostrar o footer
    const isAuthPage = pathname.startsWith('/auth')

    if (isAuthPage) {
        return null
    }

    return (
        <footer className="bg-black text-white">
            {/* Seção Superior - Powered by */}
            <div className="border-b border-gray-700 py-8">
                <div className="container mx-auto px-6">
                    <div className="text-center">
                        <p className="text-gray-400 mb-4">Powered by:</p>
                        <div className="grid grid-cols-1 md:flex md:items-center md:justify-center md:space-x-8 gap-4 md:gap-0">
                            {/* JB MÍDIA */}
                            <div className="flex items-center justify-center">
                                <img
                                    src="https://marketplace.centraldomarketing.com/wp-content/uploads/2025/04/Nova-logo-JB-MIDIA-1024x674.png"
                                    alt="JB MÍDIA"
                                    className="h-45 w-45 w-auto"
                                />
                            </div>

                            {/* SIMINT */}
                            <div className="flex items-center justify-center">
                                <img
                                    src="https://marketplace.centraldomarketing.com/wp-content/uploads/2025/04/Sim-int-logo-1024x576.png"
                                    alt="SIMINT"
                                    className="h-45 w-45 w-auto"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Seção Inferior - Menu e Políticas */}
            <div className="py-12">
                <div className="container mx-auto px-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 justify-items-center">
                        {/* Coluna Esquerda - Logo */}
                        <div className="text-center">
                            <div className="flex items-center justify-center space-x-2 mb-4">
                                <img
                                    src="/logonewwhite.svg"
                                    alt="EbookSIM"
                                    className="h-12 w-auto"
                                />
                            </div>
                        </div>

                        {/* Coluna Central - Menu */}
                        <div className="text-center">
                            <h3 className="text-white font-semibold mb-4">Menu</h3>
                            <ul className="space-y-2">
                                <li>
                                    <a href="#" className="text-gray-400 hover:text-white transition-colors">
                                        Produtos
                                    </a>
                                </li>
                                <li>
                                    <a href="#" className="text-gray-400 hover:text-white transition-colors">
                                        Categorias
                                    </a>
                                </li>
                                <li>
                                    <a 
                                        href="https://marketplace.centraldomarketing.com/blogs/" 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="text-gray-400 hover:text-white transition-colors"
                                    >
                                        Outros produtos
                                    </a>
                                </li>
                               
                            </ul>
                        </div>

                        {/* Coluna Direita - Políticas e Termos */}
                        <div className="text-center">
                            <h3 className="text-white font-semibold mb-4">Políticas e Termos</h3>
                            <ul className="space-y-2">
                                <li>
                                    <a href="/privacy-policy" className="text-gray-400 hover:text-white transition-colors">
                                        Politica de privacidade
                                    </a>
                                </li>
                                <li>
                                    <a href="/terms-of-use" className="text-gray-400 hover:text-white transition-colors">
                                        Termos de uso
                                    </a>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    )
} 
