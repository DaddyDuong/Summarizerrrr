import { afterEach, expect, it, vi } from 'vitest'
import { getAISDKModel } from '@/lib/api/aiSdkAdapter.js'
import { fetchProviderModels } from '@/lib/api/providerModelService.js'

// Keep model discovery tests independent of the browser-only WXT runtime.
vi.mock('@/lib/config/storagePort.js', () => ({
  getStorage: async () => ({
    modelCapabilitiesStorage: { setValue: vi.fn() },
    geminiModelListStorage: { setValue: vi.fn() },
  }),
}))

afterEach(() => vi.unstubAllGlobals())

it('offers Flash Max alongside regular Flash and excludes embeddings', async () => {
  const data = [
    { id: 'deepseek-v4.1-flash', type: 'chat', api: { 'chat-completions': {} },
      capabilities: { reasoning: { effort: ['high', 'max'] } } },
    { id: 'embedding', type: 'embedding' },
  ]
  expect(await fetchProviderModels('opencodeGo', '', async () => Response.json({ data })))
    .toEqual(['deepseek-v4.1-flash', 'deepseek-v4.1-flash:high', 'deepseek-v4.1-flash:max'])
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

it.each([
  ['deepseek-v4.1-flash:low', 'deepseek-v4.1-flash', 'low'],
  ['deepseek-v4-pro:high', 'deepseek-v4-pro', 'high'],
  ['glm-5.3:max', 'glm-5.3', 'max'],
  ['kimi-k3', 'kimi-k3', undefined],
])('maps %s to the API model and effort', async (selected, id, effort) => {
  const mock = vi.fn(async () => { throw new Error('request captured') })
  vi.stubGlobal('fetch', mock)
  const model = getAISDKModel('opencodeGo', {
    opencodeGoApiKey: 'test', selectedOpencodeGoModel: selected,
  })
  await expect(model.doGenerate({ prompt: [] })).rejects.toThrow()
  const body = JSON.parse(mock.mock.calls[0][1].body)
  expect(body.model).toBe(id)
  expect(body.reasoning_effort).toBe(effort)
  if (!id.startsWith('deepseek')) expect(body.thinking).toBeUndefined()
})
