import React, { useRef, useState, useEffect, useMemo } from 'react'
import ReactQuill from 'react-quill-new'
import 'react-quill-new/dist/quill.snow.css'
import { useSelector } from 'react-redux'
import { Sparkles, Loader2 } from 'lucide-react'
import { enhanceText } from '../utils/enhanceText'

const ACTION_VERBS = ['Led', 'Built', 'Designed', 'Launched', 'Improved', 'Optimized', 'Delivered', 'Streamlined']

function localEnhance(text, asBulletPoints) {
  const clean = text.replace(/<[^>]*>/g, '').trim()
  const sentences = clean.split(/(?<=[.!?])\s+/).filter(Boolean)
  const chunks = sentences.length ? sentences : [clean]
  if (asBulletPoints) {
    return chunks.map((s, i) => {
      const stripped = s.replace(/^[-•]\s*/, '').replace(/[.!?]+$/, '')
      const verb = ACTION_VERBS[i % ACTION_VERBS.length]
      return `<ul><li>${verb} ${stripped.charAt(0).toLowerCase() + stripped.slice(1)}, delivering measurable impact.</li></ul>`
    }).slice(0, 1)[0]
  }
  const polished = chunks.map((s) => {
    const t = s.trim()
    return t.charAt(0).toUpperCase() + t.slice(1)
  }).join(' ')
  return `<p>${polished}</p>`
}

const TextEditor = ({ item, inputChange, subsectionKey }) => {
  const quillRef = useRef(null)
  const [value, setValue] = useState(item.answer || '')
  const [isAILoading, setIsAILoading] = useState(false)
  const [error, setError] = useState('')
  const currentForm = useSelector((state) => state.formData.currentForm)
  const [isBulletPoint, setIsBulletPoint] = useState(false)

  useEffect(() => {
    setIsBulletPoint(['projects', 'experience'].includes(currentForm))
  }, [currentForm])

  useEffect(() => {
    setValue(item.answer || '')
  }, [item.answer])

  const validateEditorContent = (content) => {
    setError('')
    const text = (content || '').replace(/<[^>]*>/g, '').trim()
    if (!item.canSkip && !text) { setError('This field is required'); return false }
    if (item.minLength && text.length < item.minLength) { setError(`Minimum ${item.minLength} characters required`); return false }
    if (item.maxLength && text.length > item.maxLength) { setError(`Maximum ${item.maxLength} characters allowed`); return false }
    return true
  }

  const handleChange = (newContent) => {
    setValue(newContent)
    validateEditorContent(newContent)
    inputChange(newContent, item, subsectionKey)
  }

  const handleAIGenerate = async () => {
    setError('')
    if (!value?.trim()) { setError('Please write a few words before using AI.'); return }
    const plainText = value.replace(/<[^>]*>/g, '').trim()
    try {
      setIsAILoading(true)
      let result
      try {
        const res = await enhanceText({
          inputText: plainText,
          minLength: item.minLength || 100,
          maxLength: item.maxLength || 300,
          asBulletPoints: isBulletPoint,
        })
        if (res?.error) throw new Error(res.error)
        result = res?.result
      } catch {
        result = localEnhance(plainText, isBulletPoint)
      }
      if (!result) result = localEnhance(plainText, isBulletPoint)
      setValue(result)
      validateEditorContent(result)
      inputChange(result, item, subsectionKey)
    } catch (err) {
      setError(err.message || 'AI enhancement failed.')
    } finally {
      setIsAILoading(false)
    }
  }

  const getCharCount = () => value.replace(/<[^>]*>/g, '').trim().length

  const modules = useMemo(() => ({
    toolbar: isBulletPoint
      ? [[{ header: [1, 2, 3, false] }], ['bold', 'italic', 'underline'], [{ list: 'bullet' }, { list: 'ordered' }], ['link'], ['clean']]
      : [[{ header: [1, 2, 3, false] }], ['bold', 'italic', 'underline'], ['link'], ['clean']],
  }), [isBulletPoint])

  const charCount = getCharCount()
  const charPct = item.maxLength ? Math.min((charCount / item.maxLength) * 100, 100) : 0
  const barColor = charPct > 90 ? 'bg-red-400' : charPct > 70 ? 'bg-amber-400' : 'bg-violet'

  return (
    <div className="relative w-full col-span-2">
      {item.aiEnabled && (
        <div className="flex justify-end mb-2">
          <button
            type="button"
            onClick={handleAIGenerate}
            disabled={isAILoading}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-[12px] font-semibold border transition-all duration-200
              ${isAILoading
                ? 'border-violet/20 text-violet-2/60 bg-violet/[0.04] cursor-wait'
                : 'border-violet/30 text-violet-2 bg-violet/[0.08] hover:bg-violet/[0.16] hover:border-violet/50'
              }`}
          >
            {isAILoading ? <Loader2 size={13} className="animate-spin" /> : <Sparkles size={13} />}
            {isAILoading ? 'Generating…' : 'Optimise with AI'}
          </button>
        </div>
      )}

      <div className="relative w-full rounded-xl overflow-hidden border border-white/[0.1] bg-white/[0.02] transition-all duration-200 focus-within:border-violet focus-within:shadow-[0_0_0_3px_rgba(139,92,246,0.15)]" style={{ height: 310 }}>
        <div className="h-px w-full bg-gradient-to-r from-violet via-violet-2/40 to-transparent" />
        <ReactQuill
          ref={quillRef}
          theme="snow"
          value={value}
          onChange={handleChange}
          modules={modules}
          style={{ height: '260px' }}
          className="h-[260px]"
        />
      </div>

      {error && (
        <p className="flex items-center gap-1.5 text-red-400 text-xs mt-2 font-medium">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-red-400" />
          {error}
        </p>
      )}

      {item.maxLength && (
        <div className="mt-2 space-y-1">
          <div className="w-full h-1 rounded-full bg-white/[0.07] overflow-hidden">
            <div className={`h-full rounded-full transition-all duration-300 ${barColor}`} style={{ width: `${charPct}%` }} />
          </div>
          <p className={`text-xs text-right font-medium ${charPct > 90 ? 'text-red-400' : charPct > 70 ? 'text-amber-400' : 'text-silver-2'}`}>
            {charCount} / {item.maxLength}
          </p>
        </div>
      )}
    </div>
  )
}

export default TextEditor
