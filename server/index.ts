import express from 'express'
import { remultApi } from 'remult/remult-express'
import { Task } from '../shared/Task'

const app = express()
app.use(express.json())

app.use(
  '/api',
  remultApi({
    entities: [Task],
  })
)

const port = 3002
app.listen(port, () => {
  console.log(`API server listening on http://localhost:${port}`)
})
