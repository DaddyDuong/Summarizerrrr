// Keep existing feature settings (model:effort) compatible with saved Flash Max selections.
export function splitGoModel(value = '') {
  const [id, effort] = (value || '').split(':')
  return { id, effort: effort || 'default' }
}

export function goOptions(id, efforts = []) {
  return [id, ...efforts.filter(level => level && level !== 'default').map(level => id + ':' + level)]
}

export function goRequest(body, id, effort) {
  if (effort === 'default') return body
  const options = { ...body, reasoning_effort: effort }
  if (id.startsWith('deepseek-')) options.thinking = { type: 'enabled' }
  return options
}
