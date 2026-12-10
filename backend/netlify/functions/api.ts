import serverless from 'serverless-http'
import { createApp } from '../../dist/app.js'

const inner = serverless(createApp())

/**
 * Netlify вызывает функцию по пути /.netlify/functions/api/..., а Express
 * внутри приложения ждёт /api/... — приводим путь к исходному виду.
 */
export const handler = async (event: any, context: any) => {
  event.path = String(event.path || '').replace('/.netlify/functions/api', '/api')
  return inner(event, context)
}
