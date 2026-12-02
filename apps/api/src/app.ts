import express, { type Express } from 'express'
import cors from 'cors'
// Namespace import, not `import helmet from 'helmet'`: Vercel's own TypeScript
// type-check gate for serverless function files resolves helmet's default export
// differently than our own `tsc`/Node do, typing a default import as the whole module
// namespace instead of the callable `Helmet` type (TS2349 "not callable") — a known
// quirk of helmet's dual ESM/CJS package (helmetjs/helmet#438). Reading `.default`
// explicitly works under every resolver, since the property itself is always present
// in helmet's type declarations.
import * as helmetModule from 'helmet'
import type { Database } from './database/connection.ts'
import { healthRoutes } from './routes/healthRoutes.ts'
import { authRoutes } from './routes/authRoutes.ts'
import { studentRoutes } from './routes/studentRoutes.ts'
import { vehicleRoutes } from './routes/vehicleRoutes.ts'
import { instructorRoutes } from './routes/instructorRoutes.ts'
import { appointmentRoutes } from './routes/appointmentRoutes.ts'
import { notFoundHandler } from './middlewares/notFoundHandler.ts'
import { errorHandler } from './middlewares/errorHandler.ts'

interface CreateAppOptions {
  appOrigin: string
  db: Database
}

export function createApp({ appOrigin, db }: CreateAppOptions): Express {
  const app = express()

  app.use(helmetModule.default())
  app.use(cors({ origin: appOrigin }))
  app.use(express.json())

  app.use(healthRoutes({ db }))
  app.use(authRoutes({ db, appOrigin }))
  app.use(studentRoutes({ db }))
  app.use(vehicleRoutes({ db }))
  app.use(instructorRoutes({ db }))
  app.use(appointmentRoutes({ db }))

  app.use(notFoundHandler)
  app.use(errorHandler)

  return app
}
