import React from 'react';
import { Send, Paperclip, Globe, Command, X, File, Mic, MicOff, Languages, Square } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { FileAttachment } from '@/types';
import { useWorkspaceStore } from '@/stores/useWorkspaceStore';
import { motion } from 'motion/react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface MessageInputProps {
  onSend: (content: string, attachments: FileAttachment[]) => void;
  onStop?: () => void;
  disabled?: boolean;
}

export const MessageInput: React.FC<MessageInputProps> = ({ onSend, onStop, disabled }) => {
  const [value, setValue] = React.useState('');
  const [attachments, setAttachments] = React.useState<FileAttachment[]>([]);
  const { isRecording, setRecording, userPreferences, updateUserPreferences } = useWorkspaceStore();
  const [recordingLang, setRecordingLang] = React.useState(userPreferences.language || 'en-US');
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const recognitionRef = React.useRef<any>(null);

  React.useEffect(() => {
    if (typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = recordingLang;

      recognitionRef.current.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          transcript += event.results[i][0].transcript;
        }
        setValue(transcript);
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setRecording(false);
      };

      recognitionRef.current.onend = () => {
        setRecording(false);
      };
    }
  }, [setRecording]);

  const toggleRecording = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
    } else {
      if (recognitionRef.current) {
        recognitionRef.current.lang = recordingLang;
        recognitionRef.current.start();
        setRecording(true);
      }
    }
  };

  const setLanguage = (lang: string) => {
    setRecordingLang(lang);
    updateUserPreferences({ language: lang });
    if (recognitionRef.current) {
      recognitionRef.current.lang = lang;
    }
  };

  const languages = [
    { code: 'en-US', name: 'English' },
    { code: 'hi-IN', name: 'Hindi' },
    { code: 'gu-IN', name: 'Gujarati' },
    { code: 'hi-en', name: 'Hinglish' },
    { code: 'mixed', name: 'Mixed (Indo-English)' },
  ];

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleSubmit = () => {
    if ((value.trim() || attachments.length > 0) && !disabled) {
      onSend(value, attachments);
      setValue('');
      setAttachments([]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        setAttachments(prev => [...prev, {
          name: file.name,
          type: file.type,
          size: file.size,
          data: base64
        }]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  React.useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [value]);

  const handlePaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData.items;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') !== -1) {
        const file = items[i].getAsFile();
        if (file) {
          const reader = new FileReader();
          reader.onload = (event) => {
            const base64 = event.target?.result as string;
            setAttachments(prev => [...prev, {
              name: `pasted_image_${Date.now()}.png`,
              type: file.type,
              size: file.size,
              data: base64
            }]);
          };
          reader.readAsDataURL(file);
        }
      }
    }
  };

  return (
    <div className="relative group">
       {attachments.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-3 px-2">
          {attachments.map((file, i) => (
            <div key={i} className="flex items-center gap-2 bg-[#F5F5F5] border border-[#EEE] rounded-lg px-2 py-1.5 text-[11px] font-medium text-[#555] shadow-sm hover:border-[#111] transition-colors group/item">
               {file.type.startsWith('image/') ? (
                 <div className="w-8 h-8 rounded bg-[#EEE] flex items-center justify-center overflow-hidden border border-[#DDD]">
                   <img src={file.data} className="w-full h-full object-cover" alt="preview" />
                 </div>
               ) : (
                 <File size={14} className="text-[#888]" />
               )}
               <span className="max-w-[120px] truncate">{file.name}</span>
               <button onClick={() => removeAttachment(i)} className="p-0.5 rounded hover:bg-[#EEE] hover:text-[#111] opacity-0 group-hover/item:opacity-100 transition-opacity"><X size={14} /></button>
            </div>
          ))}
        </div>
      )}

      <div className={cn(
        "bg-white border-[#E5E5E5] border shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-[24px] focus-within:border-[#111] transition-all duration-300 ring-0 focus-within:ring-4 focus-within:ring-[#00000005]",
        disabled && "opacity-50 grayscale"
      )}>
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          placeholder="How can I help you today?"
          className="w-full bg-transparent border-none focus:ring-0 resize-none p-4 sm:p-5 pb-16 text-[15px] sm:text-[16px] max-h-[160px] sm:max-h-[300px] overflow-y-auto leading-relaxed text-[#111] placeholder:text-[#BBB]"
          rows={1}
          disabled={disabled}
        />
        
        <div className="absolute bottom-4 left-4 flex items-center gap-1.5">
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            className="hidden" 
            multiple
          />
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-9 w-9 rounded-xl hover:bg-[#F5F5F5] text-[#777] transition-all"
            onClick={() => fileInputRef.current?.click()}
          >
            <Paperclip size={20} />
          </Button>
          
          <DropdownMenu>
            <DropdownMenuTrigger 
              className={cn(
                buttonVariants({ variant: "ghost", size: "icon" }),
                "h-9 w-9 rounded-xl hover:bg-[#F5F5F5] text-[#777] transition-all cursor-pointer"
              )}
            >
              <Languages size={20} />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-40 rounded-xl shadow-xl border-[#EEE]">
              {languages.map((lang) => (
                <DropdownMenuItem 
                  key={lang.code} 
                  onClick={() => setLanguage(lang.code)}
                  className={cn("text-xs py-2 px-3", recordingLang === lang.code && "bg-[#F5F5F5] font-bold")}
                >
                  {lang.name}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <div className="mx-2 h-5 w-[1px] bg-[#EEE]" />
          
          <Button 
            variant="ghost" 
            size="icon" 
            className={cn(
              "h-10 w-10 rounded-xl transition-all duration-300 relative",
              isRecording ? "text-red-500 bg-red-50 ring-2 ring-red-100" : "text-[#777] hover:bg-[#F5F5F5]"
            )}
            onClick={toggleRecording}
          >
            {isRecording && (
              <motion.span 
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1.5, opacity: 0 }}
                transition={{ repeat: Infinity, duration: 1.5 }}
                className="absolute inset-0 bg-red-400 rounded-xl -z-10"
              />
            )}
            {isRecording ? <MicOff size={20} /> : <Mic size={20} />}
          </Button>
        </div>

        <div className="absolute bottom-4 right-4 flex items-center gap-3">
          {disabled ? (
            <Button 
              onClick={onStop}
              className="h-10 px-4 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 border border-red-100 flex items-center gap-2 font-bold text-xs uppercase tracking-wider transition-all"
            >
              <Square size={14} className="fill-current" /> Stop
            </Button>
          ) : (
            <>
              {!value && (
                <div className="hidden sm:flex items-center gap-1 px-2 py-1 rounded-lg bg-[#F9F9F9] border border-[#EEE] opacity-50 group-focus-within:opacity-100 transition-opacity">
                  <span className="text-[10px] font-bold text-[#999]">ENTER TO SEND</span>
                </div>
              )}
              <Button 
                onClick={handleSubmit} 
                disabled={(!value.trim() && attachments.length === 0)}
                className="h-10 w-10 rounded-xl p-0 bg-[#111] hover:bg-[#000] hover:scale-105 active:scale-95 shadow-lg shadow-black/10 transition-all"
              >
                <Send size={18} className="text-white" />
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
