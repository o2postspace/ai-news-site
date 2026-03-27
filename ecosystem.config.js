module.exports = {
  apps: [
    {
      name: 'ai-news-site',
      script: 'node_modules/.bin/next',
      args: 'start -p 3100',
      cwd: '/home/msbaek/ai-news-site',
      exec_mode: 'fork',
      env: {
        NODE_ENV: 'production',
        PORT: 3100,
      },
      instances: 1,
      autorestart: true,
      max_memory_restart: '500M',
      max_restarts: 10,
      restart_delay: 5000,
    },
    {
      name: 'ai-news-scheduler',
      script: 'node_modules/.bin/tsx',
      args: 'scripts/scheduler.ts',
      cwd: '/home/msbaek/ai-news-site',
      exec_mode: 'fork',
      env: {
        NODE_ENV: 'production',
        OLLAMA_URL: 'http://localhost:11434/api/chat',
        LLM_MODEL: 'qwen3:14b',
        PEXELS_API_KEY: 'wz7NHEjTemIhdmM8PeZnnPmaY5w8j4ZI0KWulh9vvGt7gV4pICreIsn9',
        COMFYUI_URL: 'http://localhost:8188',
      },
      instances: 1,
      autorestart: true,
      max_memory_restart: '200M',
    },
  ],
};
