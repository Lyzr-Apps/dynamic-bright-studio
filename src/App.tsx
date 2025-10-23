import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Spinner } from '@/components/ui/spinner'
import { Copy, Download, RotateCcw, HelpCircle, CheckCircle, AlertCircle } from 'lucide-react'
import parseLLMJson from '@/utils/jsonParser'
import { callAIAgent } from '@/utils/aiAgent'
import { cn } from '@/lib/utils'

interface BlogResponse {
  blog_post: {
    title: string
    meta_description: string
    content: string
    word_count: number
    keywords_used: string[]
    reading_time: string
  }
  metadata: {
    brand_alignment: 'high' | 'medium' | 'low'
    seo_score: number
    tone_consistency: 'high' | 'medium' | 'low'
  }
}

function App() {
  // Form state
  const [topic, setTopic] = useState('')
  const [keywords, setKeywords] = useState('')
  const [outline, setOutline] = useState('')
  const [length, setLength] = useState('medium')
  const [notes, setNotes] = useState('')

  // Output state
  const [blog, setBlog] = useState<BlogResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copySuccess, setCopySuccess] = useState(false)

  const AGENT_ID = '68fa39764f148178b1db3a8c'

  // Build the message for the agent
  function buildMessage(): string {
    const parts = [
      `Topic: ${topic}`,
      keywords ? `Keywords: ${keywords}` : '',
      outline ? `Outline: ${outline}` : '',
      `Desired Length: ${length}`,
      notes ? `Additional Notes: ${notes}` : ''
    ].filter(Boolean)

    return (
      parts.join('\n') +
      '\n\nPlease generate a blog post with Lyzr.ai brand voice (professional, approachable, innovative). ' +
      'Return the response as a JSON object with blog_post (title, meta_description, content in markdown, word_count, keywords_used as array, reading_time) ' +
      'and metadata (brand_alignment as high/medium/low, seo_score as number 1-10, tone_consistency as high/medium/low).'
    )
  }

  // Handle form submission
  async function handleGenerateBlog(e: React.FormEvent) {
    e.preventDefault()
    if (!topic.trim()) {
      setError('Please enter a topic')
      return
    }

    setLoading(true)
    setError('')
    setBlog(null)

    try {
      const message = buildMessage()
      const response = await callAIAgent(message, AGENT_ID)

      if (response?.response) {
        const parsed = parseLLMJson(response.response, null)
        if (parsed && parsed.blog_post) {
          setBlog(parsed as BlogResponse)
        } else {
          setError('Invalid response format from agent')
        }
      } else {
        setError('No response from agent')
      }
    } catch (err) {
      setError(`Error: ${err instanceof Error ? err.message : 'Unknown error'}`)
    } finally {
      setLoading(false)
    }
  }

  // Copy blog content to clipboard
  function handleCopy() {
    if (blog?.blog_post) {
      const fullContent = `# ${blog.blog_post.title}\n\n${blog.blog_post.meta_description}\n\n${blog.blog_post.content}`
      navigator.clipboard.writeText(fullContent).then(() => {
        setCopySuccess(true)
        setTimeout(() => setCopySuccess(false), 2000)
      })
    }
  }

  // Download blog as markdown
  function handleDownload() {
    if (blog?.blog_post) {
      const fullContent = `# ${blog.blog_post.title}\n\n${blog.blog_post.meta_description}\n\n${blog.blog_post.content}`
      const blob = new Blob([fullContent], { type: 'text/markdown' })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `${blog.blog_post.title.replace(/\s+/g, '-').toLowerCase()}.md`
      document.body.appendChild(link)
      link.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(link)
    }
  }

  // Regenerate blog
  function handleRegenerate() {
    handleGenerateBlog({ preventDefault: () => {} } as React.FormEvent)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      {/* Header */}
      <div className="border-b border-slate-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
                Lyzr Blog Writer
              </h1>
              <p className="text-sm text-slate-600 mt-1">AI-powered blog content generation with brand alignment</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Input Panel */}
          <div className="space-y-6">
            <Card className="border-slate-200 shadow-sm hover:shadow-md transition-shadow">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-xl">Blog Configuration</CardTitle>
                    <CardDescription>Provide your blog topic and preferences</CardDescription>
                  </div>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <HelpCircle className="w-4 h-4 text-slate-500" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>How to Use Lyzr Blog Writer</DialogTitle>
                      </DialogHeader>
                      <DialogDescription>
                        <div className="space-y-3 mt-4 text-sm">
                          <div>
                            <strong>Topic:</strong> The main subject of your blog post
                          </div>
                          <div>
                            <strong>Keywords:</strong> Comma-separated SEO keywords to include
                          </div>
                          <div>
                            <strong>Outline (Optional):</strong> Structure your post with key points
                          </div>
                          <div>
                            <strong>Length:</strong> Choose short (500-800), medium (800-1500), or long (1500+) words
                          </div>
                          <div>
                            <strong>Notes (Optional):</strong> Any additional context or requirements
                          </div>
                          <p className="pt-2 text-xs text-slate-500">
                            Our AI generates markdown content with Lyzr.ai brand voice and provides SEO metrics.
                          </p>
                        </div>
                      </DialogDescription>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>

              <CardContent>
                <form onSubmit={handleGenerateBlog} className="space-y-5">
                  {/* Topic */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">
                      Blog Topic <span className="text-red-500">*</span>
                    </label>
                    <Input
                      placeholder="e.g., AI in Healthcare, Sustainable Technology..."
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      className="rounded-lg border-slate-200 focus:ring-blue-500"
                      disabled={loading}
                    />
                  </div>

                  {/* Keywords */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">
                      Keywords <span className="text-slate-400">(comma-separated)</span>
                    </label>
                    <Input
                      placeholder="e.g., AI, healthcare, innovation, future..."
                      value={keywords}
                      onChange={(e) => setKeywords(e.target.value)}
                      className="rounded-lg border-slate-200 focus:ring-blue-500"
                      disabled={loading}
                    />
                  </div>

                  {/* Outline */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">
                      Outline <span className="text-slate-400">(optional)</span>
                    </label>
                    <Textarea
                      placeholder="1. Introduction&#10;2. Main Point A&#10;3. Main Point B&#10;4. Conclusion"
                      value={outline}
                      onChange={(e) => setOutline(e.target.value)}
                      className="rounded-lg border-slate-200 focus:ring-blue-500 h-24 resize-none"
                      disabled={loading}
                    />
                  </div>

                  {/* Length */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Desired Length</label>
                    <Select value={length} onValueChange={setLength} disabled={loading}>
                      <SelectTrigger className="rounded-lg border-slate-200">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="short">Short (500-800 words)</SelectItem>
                        <SelectItem value="medium">Medium (800-1500 words)</SelectItem>
                        <SelectItem value="long">Long (1500+ words)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Notes */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">
                      Additional Notes <span className="text-slate-400">(optional)</span>
                    </label>
                    <Textarea
                      placeholder="Any specific requirements, tone preferences, or content guidelines..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="rounded-lg border-slate-200 focus:ring-blue-500 h-20 resize-none"
                      disabled={loading}
                    />
                  </div>

                  {/* Error Alert */}
                  {error && (
                    <Alert className="bg-red-50 border-red-200">
                      <AlertCircle className="w-4 h-4 text-red-600" />
                      <AlertDescription className="text-red-700">{error}</AlertDescription>
                    </Alert>
                  )}

                  {/* Generate Button */}
                  <Button
                    type="submit"
                    disabled={loading || !topic.trim()}
                    className="w-full bg-gradient-to-r from-blue-600 to-blue-800 hover:from-blue-700 hover:to-blue-900 rounded-lg h-10 font-medium"
                  >
                    {loading ? (
                      <>
                        <Spinner className="w-4 h-4 mr-2" />
                        Generating...
                      </>
                    ) : (
                      'Generate Blog Post'
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Output Panel */}
          <div className="space-y-6">
            {blog ? (
              <>
                {/* Metadata Cards */}
                <div className="grid grid-cols-3 gap-3">
                  <Card className="border-slate-200 shadow-sm">
                    <CardContent className="pt-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-600">{blog.blog_post.word_count}</div>
                        <div className="text-xs text-slate-600 mt-1">Word Count</div>
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="border-slate-200 shadow-sm">
                    <CardContent className="pt-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-600">{blog.metadata.seo_score}/10</div>
                        <div className="text-xs text-slate-600 mt-1">SEO Score</div>
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="border-slate-200 shadow-sm">
                    <CardContent className="pt-4">
                      <div className="text-center">
                        <div className="text-sm font-bold text-blue-600">{blog.blog_post.reading_time}</div>
                        <div className="text-xs text-slate-600 mt-1">Read Time</div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Quality Badges */}
                <div className="flex flex-wrap gap-2">
                  <Badge
                    variant={blog.metadata.brand_alignment === 'high' ? 'default' : 'outline'}
                    className={cn(
                      'rounded-full',
                      blog.metadata.brand_alignment === 'high' && 'bg-green-600 hover:bg-green-700'
                    )}
                  >
                    <CheckCircle className="w-3 h-3 mr-1" />
                    Brand: {blog.metadata.brand_alignment}
                  </Badge>
                  <Badge
                    variant={blog.metadata.tone_consistency === 'high' ? 'default' : 'outline'}
                    className={cn(
                      'rounded-full',
                      blog.metadata.tone_consistency === 'high' && 'bg-green-600 hover:bg-green-700'
                    )}
                  >
                    <CheckCircle className="w-3 h-3 mr-1" />
                    Tone: {blog.metadata.tone_consistency}
                  </Badge>
                </div>

                {/* Blog Content */}
                <Card className="border-slate-200 shadow-sm">
                  <CardHeader className="pb-3 border-b border-slate-200">
                    <CardTitle className="text-lg line-clamp-2">{blog.blog_post.title}</CardTitle>
                    <CardDescription className="text-xs mt-2">{blog.blog_post.meta_description}</CardDescription>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <div className="prose prose-sm max-w-none dark:prose-invert">
                      <div className="bg-slate-50 rounded-lg p-4 h-96 overflow-y-auto text-sm leading-relaxed text-slate-700 font-mono whitespace-pre-wrap break-words">
                        {blog.blog_post.content}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Keywords Used */}
                <Card className="border-slate-200 shadow-sm">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm">Keywords Used</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {blog.blog_post.keywords_used.map((keyword, idx) => (
                        <Badge key={idx} variant="secondary" className="rounded-full bg-blue-100 text-blue-800">
                          {keyword}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Action Buttons */}
                <div className="grid grid-cols-3 gap-3">
                  <Button
                    onClick={handleCopy}
                    variant={copySuccess ? 'default' : 'outline'}
                    className="rounded-lg"
                  >
                    <Copy className="w-4 h-4 mr-2" />
                    {copySuccess ? 'Copied!' : 'Copy'}
                  </Button>
                  <Button onClick={handleDownload} variant="outline" className="rounded-lg">
                    <Download className="w-4 h-4 mr-2" />
                    Download
                  </Button>
                  <Button
                    onClick={handleRegenerate}
                    variant="outline"
                    disabled={loading}
                    className="rounded-lg"
                  >
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Regenerate
                  </Button>
                </div>
              </>
            ) : (
              <Card className="border-slate-200 shadow-sm border-dashed h-96 flex items-center justify-center">
                <CardContent className="text-center">
                  <div className="text-slate-400 mb-3">
                    <svg
                      className="w-12 h-12 mx-auto opacity-50"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                  </div>
                  <p className="text-slate-600 font-medium">No blog generated yet</p>
                  <p className="text-slate-500 text-sm mt-1">Fill in your topic and click Generate to create a blog post</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-slate-200 bg-white/50 mt-12">
        <div className="max-w-6xl mx-auto px-4 py-6 sm:px-6 lg:px-8 text-center">
          <p className="text-sm text-slate-600">
            Powered by <span className="font-semibold text-slate-900">Lyzr.ai</span> • Professional, Approachable, Innovative
          </p>
        </div>
      </div>
    </div>
  )
}

export default App
