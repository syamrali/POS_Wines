# Deployment Guide - POS Wines System

This guide covers deploying the POS Wines Liquor Store Management System to production.

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Environment Setup](#environment-setup)
3. [Database Setup](#database-setup)
4. [Backend Deployment](#backend-deployment)
5. [Frontend Deployment](#frontend-deployment)
6. [Docker Deployment](#docker-deployment)
7. [Post-Deployment](#post-deployment)

---

## Prerequisites

### Required Software
- Node.js 18+ and npm
- PostgreSQL 15+
- Redis 7+
- PM2 or Docker (for production)
- Nginx (for reverse proxy)
- SSL Certificate (Let's Encrypt recommended)

### Required Accounts
- Domain name with DNS access
- Server/VPS with SSH access (minimum 2GB RAM)
- (Optional) Cloud database service (AWS RDS, DigitalOcean, etc.)

---

## Environment Setup

### 1. Server Preparation

```bash
# Update system packages
sudo apt update && sudo apt upgrade -y

# Install Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install PostgreSQL
sudo apt install -y postgresql postgresql-contrib

# Install Redis
sudo apt install -y redis-server

# Install Nginx
sudo apt install -y nginx

# Install PM2 globally
sudo npm install -g pm2

# Install build tools
sudo apt install -y build-essential
```

### 2. Create Application User

```bash
# Create dedicated user for the application
sudo adduser --disabled-password --gecos "" poswines

# Add user to necessary groups
sudo usermod -aG sudo poswines

# Switch to application user
sudo su - poswines
```

### 3. Clone Repository

```bash
# Clone from your repository
cd /home/poswines
git clone https://github.com/yourusername/POS_Wines.git
cd POS_Wines

# Install dependencies
npm install
```

---

## Database Setup

### 1. Configure PostgreSQL

```bash
# Switch to postgres user
sudo -u postgres psql

# Create database and user
CREATE DATABASE pos_wines_prod;
CREATE USER poswines_user WITH ENCRYPTED PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE pos_wines_prod TO poswines_user;
\q
```

### 2. Configure Redis

```bash
# Edit Redis configuration
sudo nano /etc/redis/redis.conf

# Set password (find and uncomment/modify)
requirepass your_redis_password

# Restart Redis
sudo systemctl restart redis-server
sudo systemctl enable redis-server
```

### 3. Backend Environment Variables

Create production environment file:

```bash
cd /home/poswines/POS_Wines/apps/api
nano .env.production
```

Add the following:

```env
# Database
DATABASE_URL="postgresql://poswines_user:your_secure_password@localhost:5432/pos_wines_prod?schema=public"

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=your_redis_password

# JWT Secrets (GENERATE STRONG RANDOM STRINGS)
JWT_SECRET=your_very_long_random_secret_string_min_32_chars
JWT_EXPIRES_IN=1d
JWT_REFRESH_SECRET=your_very_long_random_refresh_secret_string_min_32_chars
JWT_REFRESH_EXPIRES_IN=7d

# Server
PORT=3001
NODE_ENV=production
```

**Generate secure secrets:**
```bash
# Generate random secrets
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### 4. Run Database Migrations

```bash
cd /home/poswines/POS_Wines

# Generate Prisma client
npm run db:generate

# Run migrations
cd apps/api
npx prisma migrate deploy

# Seed initial data
npm run prisma:seed
```

---

## Backend Deployment

### Option A: PM2 Deployment (Recommended)

```bash
cd /home/poswines/POS_Wines

# Build backend
cd apps/api
npm run build

# Create PM2 ecosystem file
nano ecosystem.config.js
```

Add the following:

```javascript
module.exports = {
  apps: [
    {
      name: 'pos-wines-api',
      cwd: '/home/poswines/POS_Wines/apps/api',
      script: 'dist/main.js',
      instances: 2,
      exec_mode: 'cluster',
      env_production: {
        NODE_ENV: 'production',
        PORT: 3001
      },
      error_file: '/home/poswines/logs/api-error.log',
      out_file: '/home/poswines/logs/api-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,
      autorestart: true,
      max_memory_restart: '1G'
    }
  ]
};
```

```bash
# Create logs directory
mkdir -p /home/poswines/logs

# Start with PM2
pm2 start ecosystem.config.js --env production

# Save PM2 configuration
pm2 save

# Setup PM2 startup script
pm2 startup
# Follow the instructions provided by the command

# Monitor
pm2 monit
```

### Option B: Systemd Service

```bash
# Create service file
sudo nano /etc/systemd/system/pos-wines-api.service
```

Add:

```ini
[Unit]
Description=POS Wines API
After=network.target postgresql.service redis.service

[Service]
Type=simple
User=poswines
WorkingDirectory=/home/poswines/POS_Wines/apps/api
ExecStart=/usr/bin/node dist/main.js
Restart=on-failure
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
```

```bash
# Enable and start service
sudo systemctl daemon-reload
sudo systemctl enable pos-wines-api
sudo systemctl start pos-wines-api
sudo systemctl status pos-wines-api
```

---

## Frontend Deployment

### 1. Configure Frontend Environment

```bash
cd /home/poswines/POS_Wines/apps/web
nano .env.production
```

Add:

```env
NEXT_PUBLIC_API_URL=https://api.yourdomain.com/api
```

### 2. Build Frontend

```bash
cd /home/poswines/POS_Wines/apps/web

# Build for production
npm run build
```

### Option A: Serve with PM2

```bash
# Update ecosystem.config.js
nano /home/poswines/POS_Wines/ecosystem.config.js
```

Add frontend app:

```javascript
module.exports = {
  apps: [
    // ... existing api config
    {
      name: 'pos-wines-web',
      cwd: '/home/poswines/POS_Wines/apps/web',
      script: 'node_modules/next/dist/bin/next',
      args: 'start -p 3000',
      instances: 1,
      exec_mode: 'cluster',
      env_production: {
        NODE_ENV: 'production',
        PORT: 3000
      },
      error_file: '/home/poswines/logs/web-error.log',
      out_file: '/home/poswines/logs/web-out.log',
      autorestart: true
    }
  ]
};
```

```bash
# Restart PM2 with new config
pm2 delete all
pm2 start ecosystem.config.js --env production
pm2 save
```

### Option B: Static Export (if applicable)

```bash
# Build static version
npm run build

# Serve with Nginx (configure in next step)
```

---

## Nginx Configuration

### 1. Create Nginx Configuration

```bash
sudo nano /etc/nginx/sites-available/poswines
```

Add:

```nginx
# API Server
server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}

# Frontend Server
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/poswines /etc/nginx/sites-enabled/

# Test configuration
sudo nginx -t

# Restart Nginx
sudo systemctl restart nginx
```

### 2. Setup SSL with Let's Encrypt

```bash
# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Obtain certificates
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com -d api.yourdomain.com

# Test auto-renewal
sudo certbot renew --dry-run
```

---

## Docker Deployment

### 1. Create Dockerfile for Backend

```bash
nano /home/poswines/POS_Wines/apps/api/Dockerfile
```

```dockerfile
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
COPY apps/api/package*.json ./apps/api/
COPY packages/types/package*.json ./packages/types/
RUN npm ci
COPY . .
RUN npm run db:generate
RUN cd apps/api && npm run build

FROM node:18-alpine
WORKDIR /app
COPY --from=builder /app/apps/api/dist ./dist
COPY --from=builder /app/apps/api/node_modules ./node_modules
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
EXPOSE 3001
CMD ["node", "dist/main.js"]
```

### 2. Create Dockerfile for Frontend

```bash
nano /home/poswines/POS_Wines/apps/web/Dockerfile
```

```dockerfile
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
COPY apps/web/package*.json ./apps/web/
COPY packages/types/package*.json ./packages/types/
RUN npm ci
COPY . .
RUN cd apps/web && npm run build

FROM node:18-alpine
WORKDIR /app
COPY --from=builder /app/apps/web/.next ./.next
COPY --from=builder /app/apps/web/public ./public
COPY --from=builder /app/apps/web/node_modules ./node_modules
COPY --from=builder /app/apps/web/package.json ./
EXPOSE 3000
CMD ["npm", "start"]
```

### 3. Create Docker Compose Production

```bash
nano /home/poswines/POS_Wines/docker-compose.prod.yml
```

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    container_name: pos_wines_postgres_prod
    restart: always
    environment:
      POSTGRES_USER: ${POSTGRES_USER}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
      POSTGRES_DB: pos_wines_prod
    volumes:
      - postgres_data:/var/lib/postgresql/data
    networks:
      - pos-network

  redis:
    image: redis:7-alpine
    container_name: pos_wines_redis_prod
    restart: always
    command: redis-server --requirepass ${REDIS_PASSWORD}
    volumes:
      - redis_data:/data
    networks:
      - pos-network

  api:
    build:
      context: .
      dockerfile: apps/api/Dockerfile
    container_name: pos_wines_api_prod
    restart: always
    ports:
      - "3001:3001"
    environment:
      DATABASE_URL: postgresql://${POSTGRES_USER}:${POSTGRES_PASSWORD}@postgres:5432/pos_wines_prod
      REDIS_HOST: redis
      REDIS_PORT: 6379
      REDIS_PASSWORD: ${REDIS_PASSWORD}
      JWT_SECRET: ${JWT_SECRET}
      JWT_REFRESH_SECRET: ${JWT_REFRESH_SECRET}
      NODE_ENV: production
    depends_on:
      - postgres
      - redis
    networks:
      - pos-network

  web:
    build:
      context: .
      dockerfile: apps/web/Dockerfile
    container_name: pos_wines_web_prod
    restart: always
    ports:
      - "3000:3000"
    environment:
      NEXT_PUBLIC_API_URL: ${NEXT_PUBLIC_API_URL}
    depends_on:
      - api
    networks:
      - pos-network

volumes:
  postgres_data:
  redis_data:

networks:
  pos-network:
    driver: bridge
```

### 4. Deploy with Docker

```bash
# Create .env file for Docker
nano .env

# Build and start
docker-compose -f docker-compose.prod.yml up -d --build

# Run migrations
docker exec -it pos_wines_api_prod npx prisma migrate deploy

# Seed database
docker exec -it pos_wines_api_prod npm run prisma:seed

# View logs
docker-compose -f docker-compose.prod.yml logs -f
```

---

## Post-Deployment

### 1. Verify Deployment

```bash
# Check API health
curl https://api.yourdomain.com/api/auth/login

# Check frontend
curl https://yourdomain.com

# Test database connection
cd /home/poswines/POS_Wines/apps/api
npx prisma studio
```

### 2. Setup Monitoring

```bash
# PM2 monitoring
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 30

# Setup monitoring dashboard (optional)
pm2 link your_secret_key your_public_key
```

### 3. Backup Strategy

```bash
# Create backup script
nano /home/poswines/backup.sh
```

```bash
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/home/poswines/backups"
mkdir -p $BACKUP_DIR

# Backup database
pg_dump -U poswines_user pos_wines_prod > $BACKUP_DIR/db_$DATE.sql

# Backup files
tar -czf $BACKUP_DIR/files_$DATE.tar.gz /home/poswines/POS_Wines

# Keep only last 7 days
find $BACKUP_DIR -type f -mtime +7 -delete

echo "Backup completed: $DATE"
```

```bash
# Make executable
chmod +x /home/poswines/backup.sh

# Add to crontab (daily at 2 AM)
crontab -e
# Add: 0 2 * * * /home/poswines/backup.sh
```

### 4. Security Hardening

```bash
# Setup firewall
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable

# Disable password authentication (use SSH keys)
sudo nano /etc/ssh/sshd_config
# Set: PasswordAuthentication no
sudo systemctl restart sshd

# Setup fail2ban
sudo apt install -y fail2ban
sudo systemctl enable fail2ban
sudo systemctl start fail2ban
```

### 5. Performance Optimization

```bash
# Enable Nginx caching
sudo nano /etc/nginx/nginx.conf
```

Add inside http block:

```nginx
proxy_cache_path /var/cache/nginx levels=1:2 keys_zone=my_cache:10m max_size=1g inactive=60m use_temp_path=off;

# Then in location blocks:
proxy_cache my_cache;
proxy_cache_valid 200 60m;
proxy_cache_use_stale error timeout updating http_500 http_502 http_503 http_504;
```

### 6. Monitoring & Logs

```bash
# View PM2 logs
pm2 logs

# View Nginx logs
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log

# View application logs
tail -f /home/poswines/logs/api-out.log
tail -f /home/poswines/logs/web-out.log
```

---

## Updating the Application

```bash
# Stop services
pm2 stop all

# Pull latest changes
cd /home/poswines/POS_Wines
git pull origin main

# Install dependencies
npm install

# Run migrations
cd apps/api
npx prisma migrate deploy

# Build backend
npm run build

# Build frontend
cd ../web
npm run build

# Restart services
pm2 restart all

# Monitor
pm2 monit
```

---

## Rollback Procedure

```bash
# Stop services
pm2 stop all

# Rollback to previous commit
git log --oneline -10  # Find commit hash
git checkout <previous_commit_hash>

# Rebuild
npm install
cd apps/api && npm run build
cd ../web && npm run build

# Restore database backup (if needed)
psql -U poswines_user -d pos_wines_prod < /home/poswines/backups/db_YYYYMMDD_HHMMSS.sql

# Restart services
pm2 restart all
```

---

## Troubleshooting

### Common Issues

**1. Database Connection Fails**
```bash
# Check PostgreSQL status
sudo systemctl status postgresql

# Check connection string in .env
# Verify user permissions
sudo -u postgres psql -c "\du"
```

**2. Redis Connection Issues**
```bash
# Test Redis connection
redis-cli -a your_redis_password ping

# Check Redis logs
sudo journalctl -u redis-server -f
```

**3. PM2 Process Crashes**
```bash
# View error logs
pm2 logs api --err

# Check memory usage
pm2 monit

# Increase memory limit in ecosystem.config.js
max_memory_restart: '2G'
```

**4. Nginx 502 Bad Gateway**
```bash
# Check if backend is running
pm2 status

# Check Nginx error logs
sudo tail -f /var/log/nginx/error.log

# Verify proxy_pass ports match
sudo nginx -t
```

---

## Support & Maintenance

### Daily Tasks
- Monitor PM2 dashboard
- Check error logs
- Verify backup completion

### Weekly Tasks
- Review system resources
- Check for security updates
- Test backup restoration

### Monthly Tasks
- Update dependencies
- Security audit
- Performance review

---

## Additional Resources

- [NestJS Production](https://docs.nestjs.com/faq/serverless)
- [Next.js Deployment](https://nextjs.org/docs/deployment)
- [PM2 Documentation](https://pm2.keymetrics.io/docs/usage/quick-start/)
- [Nginx Configuration](https://nginx.org/en/docs/)
- [Let's Encrypt](https://letsencrypt.org/getting-started/)

---

**Deployment Checklist:**

- [ ] Server provisioned and configured
- [ ] PostgreSQL database created
- [ ] Redis installed and configured
- [ ] Environment variables set
- [ ] Database migrations run
- [ ] Backend built and running
- [ ] Frontend built and running
- [ ] Nginx configured with SSL
- [ ] Firewall rules applied
- [ ] Backup script configured
- [ ] Monitoring setup
- [ ] DNS records configured
- [ ] SSL certificates installed
- [ ] Test all endpoints
- [ ] Load testing completed
- [ ] Documentation updated

**For immediate support, check logs:**
```bash
pm2 logs
sudo tail -f /var/log/nginx/error.log
journalctl -xe
```
