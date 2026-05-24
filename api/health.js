import '../server/env.js'
import { getHealthPayload } from '../server/handlers.js'

export default function handler(_req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.json(getHealthPayload())
}
