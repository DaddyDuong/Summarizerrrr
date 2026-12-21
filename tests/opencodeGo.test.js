import { afterEach, expect, it, vi } from 'vitest'
import { getAISDKModel } from '@/lib/api/aiSdkAdapter.js'
import { fetchProviderModels } from '@/lib/api/providerModelService.js'

afterEach(() => vi.unstubAllGlobals())

it('offers Flash Max alongside regular Flash and excludes embeddings', async () => {
  const data = [
    { id: 'deepseek-v4.1-flash', type: 'chat', api: { 'chat-completions': {} },
      capabilities: { reasoning: { effort: ['high', 'max'] } } },
    { id: 'embedding', type: 'embedding' },
  ]
  expect(await fetchProviderModels('opencodeGo', '', async () => Response.json({ data })))
    .toEqual(['deepseek-v4.1-flash:max', 'deepseek-v4.1-flash'])
})

it.each(['doStream', 'doGenerate'])('sends Flash Max through %s', async method => {
  const fetchMock = vi.fn(async () => { throw new Error('request captured') })
  vi.stubGlobal('fetch', fetchMock)
  const model = getAISDKModel('opencodeGo', { opencodeGoApiKey: 'test' })
  await expect(model[method]({ prompt: [] })).rejects.toThrow()
  const [url, init] = fetchMock.mock.calls[0]
  expect(url).toBe('https://opencode.ai/inference/go/openai/v1/chat/completions')
  expect(new Headers(init.headers).get('authorization')).toBe('Bearer test')
  expect(JSON.parse(init.body)).toMatchObject({
    model: 'deepseek-v4.1-flash', thinking: { type: 'enabled' }, reasoning_effort: 'max',
  })
})
