<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers on Open Collective" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors on Open Collective" /></a>
  <a href="https://paypal.me/kamilmysliwiec" target="_blank"><img src="https://img.shields.io/badge/Donate-PayPal-ff3f59.svg" alt="Donate us"/></a>
    <a href="https://opencollective.com/nest#sponsor"  target="_blank"><img src="https://img.shields.io/badge/Support%20us-Open%20Collective-41B883.svg" alt="Support us"></a>
  <a href="https://twitter.com/nestframework" target="_blank"><img src="https://img.shields.io/twitter/follow/nestframework.svg?style=social&label=Follow" alt="Follow us on Twitter"></a>
</p>
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

## Bayani Backend

A NestJS backend project with Prisma, JWT authentication, Google OAuth support, and OpenRouter integration.

## Prerequisites

- Node.js 20+ installed
- npm installed
- PostgreSQL running locally or accessible through `DATABASE_URL`

## Setup

1. Install dependencies:

```bash
npm install
```

2. Copy environment variables from the example file:

- macOS / Linux / Git Bash:

```bash
cp .env.example .env
```

- PowerShell:

```powershell
Copy-Item .env.example .env
```

3. Update `.env` with your local values:

- `DATABASE_URL`
- `JWT_ACCESS_SECRET`
- `JWT_REFRESH_SECRET`
- `GOOGLE_OAUTH_CLIENT_ID`
- `OPENROUTER_API_KEY`

4. Run the app in development mode:

```bash
npm run start:dev
```

## Environment variables

Use `.env.example` as a template. Required values are:

- `NODE_ENV` — `development`, `production`, or `test`
- `PORT` — HTTP port
- `DATABASE_URL` — PostgreSQL connection URL
- `JWT_ACCESS_SECRET` — secret key for access tokens
- `JWT_REFRESH_SECRET` — secret key for refresh tokens
- `JWT_ACCESS_TTL` — access token lifetime (for example `15m`)
- `JWT_REFRESH_TTL` — refresh token lifetime (for example `7d`)
- `GOOGLE_OAUTH_CLIENT_ID` — Google OAuth client ID
- `OPENROUTER_API_KEY` — OpenRouter API key

## Scripts

```bash
npm run start        # run the app
npm run start:dev    # run in watch mode
npm run build        # compile TypeScript
npm run lint         # lint the source
npm run test         # run unit tests
npm run test:e2e     # run end-to-end tests
npm run test:cov     # run test coverage
```

## Notes

- `.env` is ignored by git, so local secret values stay safe.
- If you need to update the database schema, use Prisma migration commands.

## License

This repository is private and can be configured for your own project.
