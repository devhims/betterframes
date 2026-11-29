// Local review runs against an isolated account Worker. Production always uses the account host.
export const accountOrigin = (process.env.NODE_ENV === 'development' && process.env.NEXT_PUBLIC_LOCAL_ACCOUNT_ORIGIN)
  || 'https://api.betterframes.dev';
export const accountURL = accountOrigin + '/pro/account';
