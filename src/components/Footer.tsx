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

            <div className="border-b border-gray-700 py-8">
                <div className="container mx-auto px-6">
                    <div className="text-center">
                        <p className="text-gray-400 mb-4">Powered by:</p>
                        <div className="grid grid-cols-1 gap-0 md:flex md:items-center md:justify-center md:space-x-8 md:gap-0">

                            <div className="flex items-center justify-center">
                                <img
                                    src="https://marketplace.centraldomarketing.com/wp-content/uploads/2025/04/Nova-logo-JB-MIDIA-1024x674.png"
                                    alt="JB MÍDIA"
                                    className="h-40 w-auto md:h-45"
                                />
                            </div>

                            <div className="flex items-center justify-center">
                                <img
                                    src="https://marketplace.centraldomarketing.com/wp-content/uploads/2025/04/Sim-int-logo-1024x576.png"
                                    alt="SIMINT"
                                    className="h-40 w-auto md:h-45"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="py-12">
                <div className="container mx-auto px-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 justify-items-center">

                        <div className="text-center">
                            <h3 className="text-white font-semibold mb-4">Contato</h3>
                            <ul className="space-y-2">
                                <li>
                                    <a href="mailto:contato@ebooksim.com" className="text-gray-400 hover:text-white transition-colors">
                                        jbmidiadigital@gmail.com
                                    </a>
                                </li>
                                
                            </ul>
                        </div>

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

            <div className="border-t border-gray-700 py-4">
                <div className="container mx-auto px-6">
                    <div className="flex flex-col md:flex-row justify-center items-center">
                        <div className="text-center md:text-left mb-2 md:mb-0">
                            <span className="text-gray-400 text-sm">
                                Todos os direitos reservados. ©
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    )
} 
