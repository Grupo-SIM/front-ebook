import { 
  ChevronLeft, 
  ChevronRight, 
  Menu, 
  Bookmark, 
  Settings, 
  Home,
  Sun,
  Moon,
  Coffee
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Slider } from '@/components/ui/Slider'
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/Popover'
import type { ReaderControlsProps } from '@/types/reader/reader.types'

export default function ReaderControls({
  currentPage,
  totalPages,
  onPageChange,
  onPrevPage,
  onNextPage,
  onToggleMenu,
  settings,
  onSettingsChange,
  onAddBookmark,
  bookmarks,
  onGoToBookmark
}: ReaderControlsProps) {
  const handlePageInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const page = parseInt(e.target.value)
    if (page >= 1 && page <= totalPages) {
      onPageChange(page)
    }
  }

  return (
    <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 z-50">
      <Card className="bg-background/95 backdrop-blur border shadow-lg rounded-full overflow-hidden">
        <div className="flex items-center justify-center px-4 py-2" style={{ flexDirection: 'row', display: 'flex' }}>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleMenu}
            title="Menu"
            className="h-10 w-10 flex-shrink-0 cursor-pointer"
          >
            <Menu className="h-5 w-5" />
          </Button>

          <div className="w-px h-6 bg-border mx-2 flex-shrink-0" />

          <Button
            variant="ghost"
            size="icon"
            onClick={onPrevPage}
            disabled={currentPage <= 1}
            title="Página anterior"
            className="h-10 w-10 flex-shrink-0 cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" />
          </Button>

          <div className="mx-3 flex-shrink-0">
            <div className="flex items-center space-x-2 text-sm bg-muted/50 rounded-lg px-3 py-2">
              <input
                type="number"
                value={currentPage}
                onChange={handlePageInput}
                className="w-12 px-1 py-1 text-center border-0 bg-transparent text-sm font-medium focus:outline-none cursor-pointer"
                min={1}
                max={totalPages}
              />
              <span className="text-muted-foreground text-xs whitespace-nowrap">de {totalPages}</span>
            </div>
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={onNextPage}
            disabled={currentPage >= totalPages}
            title="Próxima página"
            className="h-10 w-10 flex-shrink-0 cursor-pointer"
          >
            <ChevronRight className="h-5 w-5" />
          </Button>

          <div className="w-px h-6 bg-border mx-2 flex-shrink-0" />

          <Button
            variant="ghost"
            size="icon"
            onClick={onAddBookmark}
            title="Adicionar marcador"
            className="h-10 w-10 flex-shrink-0 cursor-pointer"
          >
            <Bookmark className="h-5 w-5" />
          </Button>

          <Popover>
            <PopoverTrigger asChild>
              <Button 
                variant="ghost" 
                size="icon" 
                title="Configurações"
                className="h-10 w-10 flex-shrink-0 cursor-pointer"
              >
                <Settings className="h-5 w-5" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 space-y-4 mb-4">
              <div>
                <label className="text-sm font-medium">Tema</label>
                <div className="flex space-x-2 mt-2">
                  <Button
                    variant={settings.theme === 'light' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => onSettingsChange({ ...settings, theme: 'light' })}
                    className="flex-1 cursor-pointer"
                  >
                    <Sun className="h-4 w-4 mr-1" />
                    Claro
                  </Button>
                  <Button
                    variant={settings.theme === 'dark' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => onSettingsChange({ ...settings, theme: 'dark' })}
                    className="flex-1 cursor-pointer"
                  >
                    <Moon className="h-4 w-4 mr-1" />
                    Escuro
                  </Button>
                  <Button
                    variant={settings.theme === 'sepia' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => onSettingsChange({ ...settings, theme: 'sepia' })}
                    className="flex-1 cursor-pointer"
                  >
                    <Coffee className="h-4 w-4 mr-1" />
                    Sépia
                  </Button>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">Tamanho da fonte</label>
                <Slider
                  value={[settings.fontSize]}
                  onValueChange={([fontSize]) => onSettingsChange({ ...settings, fontSize })}
                  min={12}
                  max={24}
                  step={1}
                  className="mt-2 cursor-pointer"
                />
                <div className="text-xs text-muted-foreground mt-1">
                  {settings.fontSize}px
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">Fonte</label>
                <Select 
                  value={settings.fontFamily} 
                  onValueChange={(fontFamily) => onSettingsChange({ ...settings, fontFamily })}
                >
                  <SelectTrigger className="mt-2 cursor-pointer">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="serif" className="cursor-pointer">Serif</SelectItem>
                    <SelectItem value="sans-serif" className="cursor-pointer">Sans Serif</SelectItem>
                    <SelectItem value="monospace" className="cursor-pointer">Monospace</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium">Espaçamento entre linhas</label>
                <Slider
                  value={[settings.lineHeight]}
                  onValueChange={([lineHeight]) => onSettingsChange({ ...settings, lineHeight })}
                  min={1.2}
                  max={2.0}
                  step={0.1}
                  className="mt-2 cursor-pointer"
                />
                <div className="text-xs text-muted-foreground mt-1">
                  {settings.lineHeight.toFixed(1)}
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">Margem</label>
                <Slider
                  value={[settings.margin]}
                  onValueChange={([margin]) => onSettingsChange({ ...settings, margin })}
                  min={0}
                  max={50}
                  step={5}
                  className="mt-2 cursor-pointer"
                />
                <div className="text-xs text-muted-foreground mt-1">
                  {settings.margin}px
                </div>
              </div>

              {bookmarks.length > 0 && (
                <div>
                  <label className="text-sm font-medium">Marcadores</label>
                  <div className="mt-2 space-y-2 max-h-32 overflow-y-auto">
                    {bookmarks.map((bookmark) => (
                      <Button
                        key={bookmark.id}
                        variant="outline"
                        size="sm"
                        onClick={() => onGoToBookmark(bookmark)}
                        className="w-full justify-start text-xs cursor-pointer"
                      >
                        Página {bookmark.page}
                        {bookmark.note && (
                          <span className="ml-2 text-muted-foreground truncate">
                            - {bookmark.note}
                          </span>
                        )}
                      </Button>
                    ))}
                  </div>
                </div>
              )}
            </PopoverContent>
          </Popover>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => window.history.back()}
            title="Voltar à biblioteca"
            className="h-10 w-10 flex-shrink-0 cursor-pointer"
          >
            <Home className="h-5 w-5" />
          </Button>

        </div>
      </Card>
    </div>
  )
}
