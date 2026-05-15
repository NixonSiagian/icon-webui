import express from 'express'
import cors from 'cors'

const app = express()
const PORT = 3000

app.use(cors())
app.use(express.json())

const agents = [
  { id: 1, name: 'Agent Alpha',   status: 'active', position: { x: 0.15, y: 0.20 } },
  { id: 2, name: 'Agent Beta',    status: 'idle',   position: { x: 0.38, y: 0.20 } },
  { id: 3, name: 'Agent Gamma',   status: 'active', position: { x: 0.62, y: 0.20 } },
  { id: 4, name: 'Agent Delta',   status: 'idle',   position: { x: 0.15, y: 0.58 } },
  { id: 5, name: 'Agent Epsilon', status: 'active', position: { x: 0.38, y: 0.58 } },
  { id: 6, name: 'Agent Zeta',    status: 'idle',   position: { x: 0.62, y: 0.58 } },
]

app.get('/agents', (_req, res) => {
  res.json(agents)
})

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Backend running at http://0.0.0.0:${PORT}`)
})
