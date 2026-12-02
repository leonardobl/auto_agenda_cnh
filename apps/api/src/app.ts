import express, { type Express, type RequestHandler } from 'express'
import cors from 'cors'
import helmetImport from 'helmet'

// Vercel's own TypeScript type-check gate for serverless function files resolves
// helmet's default export as the whole module namespace instead of the callable
// `Helmet` type (TS2349 "not callable") — a known quirk of helmet's dual ESM/CJS
// package (helmetjs/helmet#438) that neither esModuleInterop nor a namespace import
// (reading `.default` explicitly) avoided; both still hit the same mis-typing there,
// even though every resolver this project's own `tsc`/Node use type it correctly.
// Asserting through `unknown` sidesteps whatever type Vercel's checker infers for the
// import, without affecting runtime: Node's own module resolution (real ESM here,
// package.json "type": "module") still binds `helmetImport` to the real callable
// export regardless of what TypeScript believes its type is.
const helmet = helmetImport as unknown as (options?: Record<string, unknown>) => RequestHandler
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

  app.use(helmet())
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
