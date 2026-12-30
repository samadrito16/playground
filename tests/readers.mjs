import assert from 'node:assert/strict'
import { access, readFile } from 'node:fs/promises'

const labs = [
  { id: 'javascript', file: 'javascript.json', chapters: 51, tasks: 263 },
  { id: 'react', file: 'react.json', chapters: 26, tasks: 106 },
  { id: 'js-traps', file: 'js-traps.json', chapters: 16, tasks: 48 },
  { id: 'java', file: 'java.json', chapters: 48, tasks: 257 },
  { id: 'postgres', file: 'postgres.json', chapters: 65, tasks: 267 },
  { id: 'spring-boot', file: 'spring-boot.json', chapters: 41, tasks: 213 },
  { id: 'sql', file: 'sql.json', chapters: 37, tasks: 161 },
  { id: 'docker', file: 'docker.json', chapters: 26, tasks: 115 },
  { id: 'redis', file: 'redis.json', chapters: 26, tasks: 102 },
  { id: 'git', file: 'git.json', chapters: 28, tasks: 108 },
  { id: 'java-traps', file: 'java-traps.json', chapters: 16, tasks: 48 },
  { id: 'py-traps', file: 'py-traps.json', chapters: 16, tasks: 48 },
  { id: 'git-disasters', file: 'git-disasters.json', chapters: 14, tasks: 42 },
  { id: 'races', file: 'races.json', chapters: 15, tasks: 45 },
  { id: 'sql-traps', file: 'sql-traps.json', chapters: 16, tasks: 48 },
  { id: 'node-traps', file: 'node-traps.json', chapters: 16, tasks: 48 },
  { id: 'react-traps', file: 'react-traps.json', chapters: 16, tasks: 48 },
  { id: 'ai-traps-python', file: 'ai-traps-python.json', chapters: 16, tasks: 48 },
  { id: 'ai-traps-ts', file: 'ai-traps-ts.json', chapters: 16, tasks: 48 },
  { id: 'ts-traps', file: 'ts-traps.json', chapters: 16, tasks: 48 },
  { id: 'go-traps', file: 'go-traps.json', chapters: 16, tasks: 48 },
  { id: 'py-traps-2', file: 'py-traps-2.json', chapters: 16, tasks: 48 },
  { id: 'parda-api', file: 'parda-api.json', chapters: 12, tasks: 36 },
  { id: 'dabba-api', file: 'dabba-api.json', chapters: 12, tasks: 36 },
  { id: 'dabba-copilot', file: 'dabba-copilot.json', chapters: 12, tasks: 36 },
  { id: 'dabba-agent', file: 'dabba-agent.json', chapters: 12, tasks: 36 },
  { id: 'dabba-extract', file: 'dabba-extract.json', chapters: 12, tasks: 36 },
  { id: 'dabba-mcp', file: 'dabba-mcp.json', chapters: 12, tasks: 36 },
  { id: 'shikhar-grader', file: 'shikhar-grader.json', chapters: 12, tasks: 36 },
  { id: 'chota-gpt', file: 'chota-gpt.json', chapters: 12, tasks: 36 },
  { id: 'parda-copilot', file: 'parda-copilot.json', chapters: 12, tasks: 36 },
  { id: 'parda-agent', file: 'parda-agent.json', chapters: 12, tasks: 36 },
  { id: 'parda-extract', file: 'parda-extract.json', chapters: 12, tasks: 36 },
  { id: 'parda-mcp', file: 'parda-mcp.json', chapters: 12, tasks: 36 },
  { id: 'shikhar-grader-ts', file: 'shikhar-grader-ts.json', chapters: 12, tasks: 36 },
  { id: 'chota-gpt-ts', file: 'chota-gpt-ts.json', chapters: 12, tasks: 36 },
  { id: 'linux', file: 'linux.json', chapters: 30, tasks: 131 },
  { id: 'kubernetes', file: 'kubernetes.json', chapters: 28, tasks: 118 },
  { id: 'postgres-drizzle', file: 'postgres-drizzle.json', chapters: 40, tasks: 214 },
  { id: 'matplotlib-python', file: 'matplotlib-python.json', chapters: 16, tasks: 65 },
  { id: 'ml-python', file: 'ml-python.json', chapters: 26, tasks: 106 },
  { id: 'pandas-python', file: 'pandas-python.json', chapters: 22, tasks: 90 },
  { id: 'numpy-python', file: 'numpy-python.json', chapters: 18, tasks: 73 },
  { id: 'go', file: 'go.json', chapters: 26, tasks: 105 },
  { id: 'rust', file: 'rust.json', chapters: 26, tasks: 105 },
  { id: 'c', file: 'c.json', chapters: 24, tasks: 72, cover: 'svg' },
  { id: 'cpp', file: 'cpp.json', chapters: 24, tasks: 72, cover: 'svg' },
  { id: 'js-unboxed', file: 'js-unboxed.json', chapters: 15, tasks: 80 },
  { id: 'html-css', file: 'html-css.json', chapters: 12, tasks: 46 },
  { id: 'typescript', file: 'typescript.json', chapters: 36, tasks: 153 },
  { id: 'nodejs', file: 'nodejs.json', chapters: 34, tasks: 185 },
  { id: 'express', file: 'express.json', chapters: 29, tasks: 155 },
  { id: 'python', file: 'python.json', chapters: 42, tasks: 172 },
  { id: 'fastapi-python', file: 'fastapi-python.json', chapters: 26, tasks: 106 },
  { id: 'langchain-python', file: 'langchain-python.json', chapters: 25, tasks: 102 },
  { id: 'pydantic-ai-python', file: 'pydantic-ai-python.json', chapters: 23, tasks: 94 },
  { id: 'openai-agents-python', file: 'openai-agents-python.json', chapters: 24, tasks: 98 },
  { id: 'llm-python', file: 'llm-python.json', chapters: 24, tasks: 98 },
  { id: 'llm-ts', file: 'llm-ts.json', chapters: 24, tasks: 98 },
  { id: 'rag-python', file: 'rag-python.json', chapters: 37, tasks: 163 },
  { id: 'agents-ts', file: 'agents-ts.json', chapters: 18, tasks: 73 },
  { id: 'harness-python', file: 'harness-python.json', chapters: 23, tasks: 95 },
  { id: 'harness-ts', file: 'harness-ts.json', chapters: 23, tasks: 95 },
  { id: 'voice-agent-python', file: 'voice-agent-python.json', chapters: 21, tasks: 75 },
  { id: 'voice-agent-ts', file: 'voice-agent-ts.json', chapters: 21, tasks: 75 },
  { id: 'finetune-python', file: 'finetune-python.json', chapters: 20, tasks: 80 },
  { id: 'finetune-ts', file: 'finetune-ts.json', chapters: 20, tasks: 80 },
  { id: 'ai-gateway-python', file: 'ai-gateway-python.json', chapters: 21, tasks: 83 },
  { id: 'ai-gateway-ts', file: 'ai-gateway-ts.json', chapters: 21, tasks: 83 },
  { id: 'claude-python', file: 'claude-python.json', chapters: 21, tasks: 86 },
  { id: 'claude-ts', file: 'claude-ts.json', chapters: 21, tasks: 86 },
  { id: 'vercel-ai-ts', file: 'vercel-ai-ts.json', chapters: 21, tasks: 73 },
  { id: 'coding-agent-python', file: 'coding-agent-python.json', chapters: 20, tasks: 73 },
  { id: 'coding-agent-ts', file: 'coding-agent-ts.json', chapters: 20, tasks: 73 },
  { id: 'ai-security-python', file: 'ai-security-python.json', chapters: 21, tasks: 71 },
  { id: 'ai-security-ts', file: 'ai-security-ts.json', chapters: 21, tasks: 71 },
  { id: 'agents-python', file: 'agents-python.json', chapters: 18, tasks: 73 },
  { id: 'mcp-python', file: 'mcp-python.json', chapters: 16, tasks: 68 },
  { id: 'mcp-ts', file: 'mcp-ts.json', chapters: 16, tasks: 68 },
  { id: 'evals-python', file: 'evals-python.json', chapters: 16, tasks: 68 },
  { id: 'evals-ts', file: 'evals-ts.json', chapters: 16, tasks: 68 },
  { id: 'memory-python', file: 'memory-python.json', chapters: 16, tasks: 79 },
  { id: 'memory-ts', file: 'memory-ts.json', chapters: 16, tasks: 79 },
  { id: 'rag', file: 'rag.json', chapters: 37, tasks: 163 }
]

for (const lab of labs) {
  const data = JSON.parse(await readFile('src/' + lab.file, 'utf8'))
  assert.equal(data.id, lab.id, lab.id + ' id')
  assert.ok(data.title && data.description && data.story, lab.id + ' overview text')
  assert.equal(data.chapterCount, lab.chapters, lab.id + ' chapter count')
  assert.equal(data.taskCount, lab.tasks, lab.id + ' task count')
  assert.equal(data.chapters.length, data.chapterCount, lab.id + ' chapter rows')
  assert.equal(
    data.chapters.reduce((sum, chapter) => sum + chapter.tasks.length, 0),
    data.taskCount,
    lab.id + ' computed task count',
  )
  const partSlugs = data.parts.flatMap((part) => part.chapters)
  assert.equal(data.parts.length, new Set(data.chapters.map((c) => c.partNumber)).size)
  assert.equal(partSlugs.length, data.chapters.length, lab.id + ' part chapter total')
  assert.equal(new Set(partSlugs).size, data.chapters.length, lab.id + ' unique part slugs')
  for (const [index, chapter] of data.chapters.entries()) {
    assert.equal(chapter.number, index + 1, lab.id + ' chapter number ' + chapter.slug)
    assert.ok(chapter.title && chapter.slug && chapter.why !== undefined, lab.id + ' chapter ' + chapter.slug)
    assert.ok(chapter.tasks.length > 0, lab.id + ' tasks in ' + chapter.slug)
    assert.ok(chapter.learn.length > 0, lab.id + ' learn items in ' + chapter.slug)
    if (!data.source) {
      assert.ok(chapter.lesson && !chapter.source, lab.id + ' original lesson ' + chapter.slug)
    }
    assert.equal(partSlugs.includes(chapter.slug), true, lab.id + ' part includes ' + chapter.slug)
    for (const task of chapter.tasks) {
      assert.ok(task.label && task.title && task.body.length, lab.id + ' task in ' + chapter.slug)
    }
  }
  await access('public/' + lab.id + '.' + (lab.cover || 'webp'))
}

console.log(`Reader data checks passed for ${labs.length} labs (${labs.reduce((n, l) => n + l.chapters, 0)} chapters, ${labs.reduce((n, l) => n + l.tasks, 0)} tasks)`)
