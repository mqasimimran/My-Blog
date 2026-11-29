'use client'

import VideoLinksField from '@/app/components/admin/VideoLinksField'
import { parseVideoLinks } from '@/lib/portfolioVideo'
import { asError } from '@/lib/asError'
import { useState } from 'react'
import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { adminStorage } from '@/lib/adminStorage'
import { adminApi } from '@/lib/adminApi'

export default function NewProjectPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [videoLinks, setVideoLinks] = useState('')
  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [category, setCategory] = useState('Game Dev')
  const [techStack, setTechStack] = useState('')
  const [statusVal, setStatusVal] = useState('')
  const [description, setDescription] = useState('')
  const [content, setContent] = useState('') // <--- Added for case study
  const [problem, setProblem] = useState('')
  const [approach, setApproach] = useState('')
  const [outcome, setOutcome] = useState('')
  const [stats, setStats] = useState('')
  const [screenshotFiles, setScreenshotFiles] = useState<File[]>([])
  const [previewVideoFile, setPreviewVideoFile] = useState<File | null>(null)
  const [liveUrl, setLiveUrl] = useState('')
  const [playUrl, setPlayUrl] = useState('')
  const [githubUrl, setGithubUrl] = useState('')
  const [featured, setFeatured] = useState(false)
  const [published, setPublished] = useState(true)
  const [featureImage, setFeatureImage] = useState<File | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

 
  const handleTitleChange = (val: string) => {
    setTitle(val)
    setSlug(val.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const clips = parseVideoLinks(videoLinks)
    if (!clips) {
      alert('Enter a valid YouTube video or Shorts link on each line.')
      return
    }
    setIsSubmitting(true)

    let imageUrl = null
    if (featureImage) {
      const fileExt = featureImage.name.split('.').pop()
      const fileName = `${Math.random().toString(36).substring(2)}.${fileExt}`
      const { error: uploadError } = await adminStorage.from('blog-images').upload(fileName, featureImage)

      if (uploadError) {
        alert('Error uploading image')
        setIsSubmitting(false)
        return
      }

      const { data: publicUrlData } = adminStorage.from('blog-images').getPublicUrl(fileName)
      imageUrl = publicUrlData.publicUrl
    }

    const screenshotUrls: string[] = []
    for (const file of screenshotFiles) {
      const fileExt = file.name.split('.').pop()
      const fileName = `screenshot_${Math.random().toString(36).substring(2)}.${fileExt}`
      const { error: uploadError } = await adminStorage.from('blog-images').upload(fileName, file)
      if (uploadError) {
        alert('Error uploading a screenshot: ' + uploadError.message)
        setIsSubmitting(false)
        return
      }
      const { data: publicUrlData } = adminStorage.from('blog-images').getPublicUrl(fileName)
      screenshotUrls.push(publicUrlData.publicUrl)
    }

    let previewVideoUrl: string | null = null
    if (previewVideoFile) {
      const fileExt = previewVideoFile.name.split('.').pop()
      const fileName = `preview_video_${Math.random().toString(36).substring(2)}.${fileExt}`
      const { error: uploadError } = await adminStorage.from('blog-images').upload(fileName, previewVideoFile)
      if (uploadError) {
        alert('Error uploading preview video: ' + uploadError.message)
        setIsSubmitting(false)
        return
      }
      const { data: publicUrlData } = adminStorage.from('blog-images').getPublicUrl(fileName)
      previewVideoUrl = publicUrlData.publicUrl
    }

    try {
      await adminApi.insert('projects', {
      title,
      slug,
      category,
      tech_stack: techStack,
      status: statusVal,
      description,
      content, // <--- Saved to database
      problem,
      approach,
      outcome,
      stats,
      screenshots: [...screenshotUrls, ...clips],
      preview_video_url: previewVideoUrl,
      live_url: liveUrl,
      play_url: playUrl || null,
      github_url: githubUrl,
      featured,
      published,
      feature_image: imageUrl
    })
      router.push('/admin/projects')
    } catch (cause) {
      const err = asError(cause)
      alert('Error saving project: ' + err.message)
      setIsSubmitting(false)
    }
  }

  if (status === 'loading') {
    return <div className="min-h-screen bg-paper flex items-center justify-center font-mono text-xs uppercase tracking-widest text-ink-300">Loading...</div>
  }

  if (!session) return null

  return (
    <div className="min-h-screen bg-paper flex font-sans">
      <aside className="w-64 bg-[#0B1120] text-white p-6 flex flex-col justify-between hidden md:flex">
        <div>
          <h2 className="text-xl font-light tracking-wide uppercase mb-10 text-white">Admin</h2>
          <nav className="flex flex-col gap-4 text-xs font-bold tracking-widest uppercase">
            <Link href="/admin/projects" className="text-ink-300 hover:text-white transition-colors">
              ← Back to Projects
            </Link>
          </nav>
        </div>
        <div>
          <button onClick={() => signOut({ callbackUrl: '/admin/login' })} className="w-full text-left text-xs font-bold tracking-widest uppercase text-ink-300 hover:text-red-400 transition-colors pt-6 border-t border-gray-800">
            ← Log Out
          </button>
        </div>
      </aside>

      <main className="flex-1 p-10 overflow-y-auto">
        <div className="max-w-3xl mx-auto bg-paper p-8 rounded-none shadow-sm border border-ink-100">
          <Link href="/admin/projects" className="text-[10px] font-bold tracking-widest uppercase text-ink-300 hover:text-ink-900 block mb-6 md:hidden">
            ← Back to Projects
          </Link>
          <h1 className="text-3xl font-light tracking-wide uppercase text-ink-900 mb-8">New Project Entry</h1>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-[10px] font-bold tracking-widest uppercase text-ink-500 mb-2">Project Title</label>
              <input type="text" value={title} onChange={(e) => handleTitleChange(e.target.value)} required className="w-full border-b border-ink-100 py-2 outline-none focus:border-ink-900 text-ink-900 text-sm" />
            </div>

            <div>
              <label className="block text-[10px] font-bold tracking-widest uppercase text-ink-500 mb-2">Slug</label>
              <input type="text" value={slug} onChange={(e) => setSlug(e.target.value)} required className="w-full border-b border-ink-100 py-2 outline-none focus:border-ink-900 text-ink-500 font-mono text-sm" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold tracking-widest uppercase text-ink-500 mb-2">Category</label>
                <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full border-b border-ink-100 py-2 outline-none focus:border-ink-900 bg-paper text-ink-900 text-sm">
                  <option value="Game Dev">Game Dev</option>
                  <option value="AI & ML">AI & ML</option>
                  <option value="Software Eng">Software Eng</option>
                  <option value="Web Apps">Web Apps</option>
                  <option value="Design">Design</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold tracking-widest uppercase text-ink-500 mb-2">Status Label</label>
                <input type="text" value={statusVal} onChange={(e) => setStatusVal(e.target.value)} placeholder="e.g. IN DEVELOPMENT" className="w-full border-b border-ink-100 py-2 outline-none focus:border-ink-900 text-sm" />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold tracking-widest uppercase text-ink-500 mb-2">Tech Stack</label>
              <input type="text" value={techStack} onChange={(e) => setTechStack(e.target.value)} placeholder="e.g. Next.js • Tailwind • Supabase" className="w-full border-b border-ink-100 py-2 outline-none focus:border-ink-900 text-sm font-mono" />
            </div>

            <div>
              <label className="block text-[10px] font-bold tracking-widest uppercase text-ink-500 mb-2">Short Description (Card Subtitle)</label>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} className="w-full border border-ink-100 p-3 outline-none focus:border-ink-900 text-ink-700 text-sm" />
            </div>

            {/* Structured Case Study — for your top projects */}
            <div className="pt-2 border-t border-ink-100">
              <p className="text-xs font-bold uppercase tracking-widest text-ink-900 mb-1 mt-4">Case Study (optional)</p>
              <p className="text-[11px] text-ink-300 mb-4">Fill these in for the projects you want recruiters to actually read — problem, approach, and outcome, with a couple of screenshots.</p>
            </div>

            <div>
              <label className="block text-[10px] font-bold tracking-widest uppercase text-ink-500 mb-2">The Problem</label>
              <textarea value={problem} onChange={(e) => setProblem(e.target.value)} rows={3} placeholder="What need or gap prompted this project?" className="w-full border border-ink-100 p-3 outline-none focus:border-ink-900 text-ink-700 text-sm" />
            </div>

            <div>
              <label className="block text-[10px] font-bold tracking-widest uppercase text-ink-500 mb-2">The Approach</label>
              <textarea value={approach} onChange={(e) => setApproach(e.target.value)} rows={3} placeholder="Describe your role, the key decisions you made and why. Credit collaborators." className="w-full border border-ink-100 p-3 outline-none focus:border-ink-900 text-ink-700 text-sm" />
            </div>

            <div>
              <label className="block text-[10px] font-bold tracking-widest uppercase text-ink-500 mb-2">The Outcome</label>
              <textarea value={outcome} onChange={(e) => setOutcome(e.target.value)} rows={3} placeholder="List what you delivered. Include measured results only with evidence; otherwise describe what the finished project does." className="w-full border border-ink-100 p-3 outline-none focus:border-ink-900 text-ink-700 text-sm" />
            </div>

            <div>
              <label className="block text-[10px] font-bold tracking-widest uppercase text-ink-500 mb-2">Stat Callouts (optional, one &quot;value|label&quot; per line)</label>
              <textarea value={stats} onChange={(e) => setStats(e.target.value)} rows={3} placeholder={'94%|Classification accuracy\n3|Custom systems shipped'} className="w-full border border-ink-100 p-3 outline-none focus:border-ink-900 text-ink-700 text-sm font-mono" />
            </div>

            <VideoLinksField value={videoLinks} onChange={setVideoLinks} />

            <div>
              <label className="block text-[10px] font-bold tracking-widest uppercase text-ink-500 mb-2">Screenshots (optional, multiple)</label>
              <input type="file" accept="image/*" multiple onChange={(e) => setScreenshotFiles(e.target.files ? Array.from(e.target.files) : [])} className="w-full text-xs text-ink-500 file:mr-4 file:py-2 file:px-4 file:border-0 file:text-xs file:font-bold file:bg-ink-100 file:text-ink-900 hover:file:bg-ink-100 cursor-pointer" />
            </div>

            <div>
              <label className="block text-[10px] font-bold tracking-widest uppercase text-ink-500 mb-2">
                Hover-Preview Video (optional — plays when someone hovers the project card on the homepage)
              </label>
              <input type="file" accept="video/*" onChange={(e) => setPreviewVideoFile(e.target.files?.[0] || null)} className="w-full text-xs text-ink-500 file:mr-4 file:py-2 file:px-4 file:border-0 file:text-xs file:font-bold file:bg-ink-100 file:text-ink-900 hover:file:bg-ink-100 cursor-pointer" />
              <p className="text-[10px] text-ink-300 mt-1">Keep this short and small (a few seconds, muted) — it autoplays on hover.</p>
            </div>

            {/* Legacy freeform content — still supported, shown below the structured sections if filled in */}
            <div>
              <label className="block text-[10px] font-bold tracking-widest uppercase text-ink-500 mb-2">Additional Content (HTML, optional)</label>
              <textarea 
                value={content} 
                onChange={(e) => setContent(e.target.value)} 
                rows={6} 
                placeholder="Optional — add your role, deliverables and supporting evidence with clear headings, as HTML."
                className="w-full border border-ink-100 p-4 font-mono text-xs outline-none focus:border-ink-900 text-ink-700 rounded-none" 
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold tracking-widest uppercase text-ink-500 mb-2">Live Demo URL</label>
                <input type="url" value={liveUrl} onChange={(e) => setLiveUrl(e.target.value)} className="w-full border-b border-ink-100 py-2 outline-none focus:border-ink-900 text-sm" />
              </div>
              <div>
                <label className="block text-[10px] font-bold tracking-widest uppercase text-ink-500 mb-2">GitHub / Repo URL</label>
                <input type="url" value={githubUrl} onChange={(e) => setGithubUrl(e.target.value)} className="w-full border-b border-ink-100 py-2 outline-none focus:border-ink-900 text-sm" />
              </div>
              <div>
                <label className="block text-[10px] font-bold tracking-widest uppercase text-ink-500 mb-2">Playable build URL (optional)</label>
                <input type="url" value={playUrl} onChange={(e) => setPlayUrl(e.target.value)} placeholder="HTTPS demo/embed URL, itch.io embed, or /games/my-game/index.html" className="w-full border-b border-ink-100 py-2 outline-none focus:border-ink-900 text-sm" />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold tracking-widest uppercase text-ink-500 mb-2">Project Cover Image</label>
              <p className="mb-2 text-[11px] text-ink-500">Shown on project cards and the project page. Best at 1600 × 1000. Skip it and cards use the first screenshot.</p>
              <input type="file" accept="image/*" onChange={(e) => e.target.files && setFeatureImage(e.target.files[0])} className="w-full text-xs text-ink-500 file:mr-4 file:py-2 file:px-4 file:border-0 file:text-xs file:font-bold file:bg-ink-100 file:text-ink-900 hover:file:bg-ink-100 cursor-pointer" />
            </div>

            <div className="flex items-center gap-3 pt-2">
              <input type="checkbox" id="featured" checked={featured} onChange={(e) => setFeatured(e.target.checked)} className="w-4 h-4 accent-gray-900" />
              <label htmlFor="featured" className="text-xs font-bold uppercase tracking-wider text-ink-700">Feature this project on homepage</label>
            </div>

            <div className="flex items-center gap-3">
              <input type="checkbox" id="published" checked={published} onChange={(e) => setPublished(e.target.checked)} className="w-4 h-4 accent-gray-900" />
              <label htmlFor="published" className="text-xs font-bold uppercase tracking-wider text-ink-700">
                Published <span className="text-ink-300 font-normal normal-case">(uncheck to save as a draft — you can still share it via a preview link after saving)</span>
              </label>
            </div>

            <button type="submit" disabled={isSubmitting} className="w-full bg-accent-600 text-white text-xs font-bold tracking-widest uppercase py-4 rounded-none hover:bg-gray-900 transition-colors mt-6">
              {isSubmitting ? 'Publishing...' : 'Publish Project'}
            </button>
          </form>
        </div>
      </main>
    </div>
  )
}