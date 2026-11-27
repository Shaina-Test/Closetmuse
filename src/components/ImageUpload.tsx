import { useRef, useState } from 'react';
import { UploadCloud, ImageIcon } from 'lucide-react';

export default function ImageUpload({
  onFile,
  preview,
  label = 'Upload photo',
}: {
  onFile: (file: File) => void;
  preview?: string | null;
  label?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  const handleFiles = (files: FileList | null) => {
    if (files && files[0]) onFile(files[0]);
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        handleFiles(e.dataTransfer.files);
      }}
      onClick={() => inputRef.current?.click()}
      data-testid="image-upload"
      className={`relative cursor-pointer rounded-2xl border-2 border-dashed transition-all aspect-[4/5] flex flex-col items-center justify-center overflow-hidden ${
        dragOver ? 'border-sage-400 bg-sage-50' : 'border-neutral-200 bg-canvas hover:border-sage-300'
      }`}
    >
      {preview ? (
        <img src={preview} alt="preview" className="absolute inset-0 w-full h-full object-cover" />
      ) : (
        <div className="flex flex-col items-center gap-2 text-neutral">
          <div className="w-11 h-11 rounded-full bg-white border border-neutral-200 flex items-center justify-center">
            {dragOver ? <ImageIcon size={20} className="text-sage-500" /> : <UploadCloud size={20} />}
          </div>
          <p className="text-sm font-medium text-ink/70">{label}</p>
          <p className="text-xs text-neutral/70">Drag & drop or click to browse</p>
        </div>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
        data-testid="image-input"
      />
    </div>
  );
}
