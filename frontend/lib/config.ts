export const config = {
  api: {
    baseUrl: process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3001',
    endpoints: {
      auth: {
        login: '/auth/login',
        register: '/auth/register',
        profile: '/auth/profile',
      },
      search: {
        search: '/search',
        test: '/search/test',
        history: '/search/history',
      },
      users: {
        users: '/users',
        userById: (id: string) => `/users/${id}`,
        userStatus: (id: string) => `/users/${id}/status`,
      },
    },
  },
  app: {
    name: 'SearchHub',
    description: 'Advanced Search Platform',
  },
  cookie: {
    expires: 7,
    secure: false,
    sameSite: 'lax' as const,
  },
  search: {
    debounceMs: 300,
    maxHistory: 10,
  },
  ui: {
    animation: {
      duration: 0.2,
      easing: 'ease-in-out',
    },
    pagination: {
      itemsPerPage: 10,
    },
  },
} as const

export type Config = typeof config
