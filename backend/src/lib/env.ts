const tlsCert = process.env.TLS_CERT
const tlsKey = process.env.TLS_KEY

export const env = {
  port: Number(process.env.PORT ?? 3001),
  jwtSecret: process.env.JWT_SECRET ?? 'dev-secret-change-me',
  accessTtl: process.env.ACCESS_TTL ?? '15m',
  refreshTtlDays: Number(process.env.REFRESH_TTL_DAYS ?? 30),
  isProd: process.env.NODE_ENV === 'production',
  /** Пути к сертификату и ключу: если заданы, API слушает HTTPS сам. */
  tlsCert,
  tlsKey,
  isTls: Boolean(tlsCert && tlsKey),
}
