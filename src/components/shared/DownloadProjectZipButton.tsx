import { useState } from 'react';
import { FolderDown, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import { cn } from '@/lib/utils';

interface SaveFileWritable {
  write: (data: Blob) => Promise<void>;
  close: () => Promise<void>;
}

interface SaveFileHandle {
  name: string;
  createWritable: () => Promise<SaveFileWritable>;
}

interface WindowWithSavePicker extends Window {
  showSaveFilePicker?: (options?: {
    suggestedName?: string;
    types?: Array<{
      description?: string;
      accept: Record<string, string[]>;
    }>;
  }) => Promise<SaveFileHandle>;
}

interface DownloadProjectZipButtonProps {
  variant?: 'default' | 'outline' | 'secondary' | 'ghost' | 'forest';
  size?: 'default' | 'sm';
  label?: string;
  className?: string;
}

/**
 * Exports a clean GitHub-ready ZIP archive using the native "Save As" folder picker when available.
 */
export function DownloadProjectZipButton({
  variant = 'outline',
  size = 'sm',
  label = 'Download ZIP (GitHub)',
  className,
}: DownloadProjectZipButtonProps) {
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);

  const handleDownload = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const res = await fetch('/api/export-github-zip');
      if (!res.ok) {
        throw new Error(`Export endpoint returned HTTP ${res.status}`);
      }
      const blob = await res.blob();
      const fileCount = res.headers.get('X-File-Count') || 'all';
      const win = window as WindowWithSavePicker;

      if (typeof win.showSaveFilePicker === 'function') {
        try {
          const handle = await win.showSaveFilePicker({
            suggestedName: 'agriconnect-ai-github.zip',
            types: [
              {
                description: 'ZIP Archive (GitHub Ready)',
                accept: { 'application/zip': ['.zip'] },
              },
            ],
          });
          const writable = await handle.createWritable();
          await writable.write(blob);
          await writable.close();
          toast({
            title: 'GitHub ZIP Saved',
            description: `Saved ${handle.name} (${fileCount} clean project files) to your chosen folder.`,
            variant: 'success',
          });
          return;
        } catch (pickerErr) {
          if (pickerErr instanceof DOMException && pickerErr.name === 'AbortError') {
            return;
          }
          // Fall through to standard browser download if picker is blocked in an embedded frame
        }
      }

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'agriconnect-ai-github.zip';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast({
        title: 'GitHub ZIP Downloaded',
        description: `Downloaded agriconnect-ai-github.zip (${fileCount} clean source files).`,
        variant: 'success',
      });
    } catch (err) {
      toast({
        title: 'Download Failed',
        description: err instanceof Error ? err.message : 'Unable to export project ZIP.',
        variant: 'error',
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      onClick={() => void handleDownload()}
      disabled={busy}
      className={cn(className)}
      title="Choose destination folder & filename to save clean GitHub-ready ZIP"
    >
      {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <FolderDown className="h-3.5 w-3.5" />}
      <span>{busy ? 'Packaging...' : label}</span>
    </Button>
  );
}
