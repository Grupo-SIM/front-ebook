'use client'
import { usePathname } from 'next/navigation'
import { CONSENT_OPEN_EVENT } from '@/lib/tracking/constants'

export default function Footer() {
    const pathname = usePathname()

    // Se estiver em uma página de auth, não mostrar o footer
    const isAuthPage = pathname.startsWith('/auth')

    if (isAuthPage) {
        return null
    }

    return (
        <footer className="bg-[#0b0b0b] text-white">
            <div className="border-b border-white/10 py-4">
                <div className="container mx-auto px-6 flex flex-col items-center gap-2">
                    <p className="text-gray-400 text-xs">Powered by:</p>
                    <img src="/3.svg" alt="SIMINT" className="h-8 md:h-10 w-auto" />
                </div>
            </div>

            <div className="py-5">
                <div className="container mx-auto px-6">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
                        <span className="text-gray-500">
                            © {new Date().getFullYear()} Sim Intermediações. Todos os direitos reservados.
                        </span>
                        <div className="flex items-center">
                            <a href="/privacy-policy" className="text-gray-200 hover:text-white transition-colors pr-4">
                                Política de Privacidade
                            </a>
                            <span className="h-4 w-px bg-white/20" />
                            <a href="/terms-of-use" className="text-gray-200 hover:text-white transition-colors pl-4">
                                Termos de Uso
                            </a>
                            <button
                                type="button"
                                onClick={() => window.dispatchEvent(new Event(CONSENT_OPEN_EVENT))}
                                className="text-gray-200 hover:text-white transition-colors pl-4 cursor-pointer"
                            >
                                Preferências de privacidade
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    )
}
