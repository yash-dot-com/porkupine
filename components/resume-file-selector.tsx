"use client"

import { FileDropzone } from "@teamofsilicons/silicon-ui/file-dropzone"

export function ResumeFileSelector({ label, description, maxSize, disabled, onFileChange }: {
  label: string
  description: string
  maxSize: number
  disabled?: boolean
  onFileChange: (file?: File) => void
}) {
  return (
    <div className="min-w-0" onDragOver={(event) => { if (disabled) event.preventDefault() }}
      onDrop={(event) => { if (disabled) event.preventDefault() }}>
      <div inert={disabled} aria-busy={disabled}>
        <FileDropzone label={label} description="Drop a PDF or choose a file" note={description}
          accept="application/pdf,.pdf" multiple={false} maxFiles={1} maxSize={maxSize} compactAt={1}
          onFilesChange={([file]) => onFileChange(file && file.size <= maxSize ? file : undefined)} />
      </div>
    </div>
  )
}
