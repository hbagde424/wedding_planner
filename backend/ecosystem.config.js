module.exports = {
  apps: [
    {
      name: 'wedperfect-api',
      script: 'src/server.js',
      instances: process.env.PM2_INSTANCES || 'max', // Use all CPU cores
      exec_mode: 'cluster',
      watch: false,
      max_memory_restart: '512M',
      
      // Logging
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      error_file: './src/logs/pm2-error.log',
      out_file: './src/logs/pm2-out.log',
      combine_logs: true,
      
      // Environment
      env: {
        NODE_ENV: 'development',
        PORT: 5000,
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: 5000,
      },
      
      // Auto-restart settings
      restart_delay: 3000,
      max_restarts: 10,
      min_uptime: '10s',
      
      // Graceful shutdown
      kill_timeout: 5000,
      shutdown_with_message: true,
      
      // Cron jobs (alongside main API process)
      // Uncomment to enable scheduled backups
      // cron_restart: '0 2 * * *', // Restart at 2 AM daily
    },
    
    // Backup worker (separate PM2 process)
    {
      name: 'wedperfect-backup',
      script: 'scripts/backup.js',
      cron_restart: '0 3 * * *', // 3 AM daily
      watch: false,
      autorestart: false,
      env_production: {
        NODE_ENV: 'production',
      },
    },
  ],

  // Deployment config (for pm2 deploy)
  deploy: {
    production: {
      user: 'ubuntu',
      host: process.env.DEPLOY_HOST || 'your-server-ip',
      ref: 'origin/main',
      repo: 'git@github.com:your-username/wedperfect.git',
      path: '/var/www/wedperfect',
      'pre-deploy-local': '',
      'post-deploy': 'npm install && pm2 reload ecosystem.config.js --env production',
      'pre-setup': '',
    },
  },
};
