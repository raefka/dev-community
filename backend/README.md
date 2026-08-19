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

## Description

[Nest](https://github.com/nestjs/nest) framework TypeScript starter repository.

## Project setup

```bash
$ npm install
```

## Compile and run the project

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

## Run tests

```bash
# unit tests
$ npm run test

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov
```

## Deployment

When you're ready to deploy your NestJS application to production, there are some key steps you can take to ensure it runs as efficiently as possible. Check out the [deployment documentation](https://docs.nestjs.com/deployment) for more information.

If you are looking for a cloud-based platform to deploy your NestJS application, check out [Mau](https://mau.nestjs.com), our official platform for deploying NestJS applications on AWS. Mau makes deployment straightforward and fast, requiring just a few simple steps:

```bash
$ npm install -g @nestjs/mau
$ mau deploy
```

With Mau, you can deploy your application in just a few clicks, allowing you to focus on building features rather than managing infrastructure.

## Resources

Check out a few resources that may come in handy when working with NestJS:

- Visit the [NestJS Documentation](https://docs.nestjs.com) to learn more about the framework.
- For questions and support, please visit our [Discord channel](https://discord.gg/G7Qnnhy).
- To dive deeper and get more hands-on experience, check out our official video [courses](https://courses.nestjs.com/).
- Deploy your application to AWS with the help of [NestJS Mau](https://mau.nestjs.com) in just a few clicks.
- Visualize your application graph and interact with the NestJS application in real-time using [NestJS Devtools](https://devtools.nestjs.com).
- Need help with your project (part-time to full-time)? Check out our official [enterprise support](https://enterprise.nestjs.com).
- To stay in the loop and get updates, follow us on [X](https://x.com/nestframework) and [LinkedIn](https://linkedin.com/company/nestjs).
- Looking for a job, or have a job to offer? Check out our official [Jobs board](https://jobs.nestjs.com).

## Support

Nest is an MIT-licensed open source project. It can grow thanks to the sponsors and support by the amazing backers. If you'd like to join them, please [read more here](https://docs.nestjs.com/support).

## Stay in touch

- Author - [Kamil Myśliwiec](https://twitter.com/kammysliwiec)
- Website - [https://nestjs.com](https://nestjs.com/)
- Twitter - [@nestframework](https://twitter.com/nestframework)

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).

## Stripe payments for paid events

Paid events (`Events.price > 0`) go through Stripe Checkout; free events
(`price == 0`) create a `Booking` directly. Both share a single `Booking`
model — a `Payment` row (with the price snapshotted at purchase time) is only
created for paid bookings. On payment, the `Booking` transitions
`PENDING → CONFIRMED`; on timeout/failure it becomes `EXPIRED` and frees the
held capacity; on refund it becomes `CANCELLED`.

### Required env vars

Add these to `backend/.env` (never commit them):

```bash
STRIPE_SECRET_KEY=sk_test_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx
```

Optional tuning:

```bash
# How long a reservation seat is held (default 30). Also used as the Stripe
# Checkout session `expires_at` window.
BOOKING_RESERVATION_WINDOW_MINUTES=30

# How often the cleanup job scans for abandoned PENDING bookings (default 5).
CLEANUP_INTERVAL_MINUTES=5
```

### Webhook setup (local development)

1. Start the backend normally (`npm run start:dev`).
2. Forward Stripe events to the local backend with the Stripe CLI:

   ```bash
   stripe listen --forward-to localhost:4000/webhooks/stripe
   ```

   Copy the printed `whsec_...` secret into `STRIPE_WEBHOOK_SECRET`.
3. Trigger events to exercise the flow:

   ```bash
   stripe trigger checkout.session.completed
   stripe trigger checkout.session.expired
   stripe trigger payment_intent.payment_failed
   stripe trigger charge.refunded
   ```

   The `checkout.session.completed` / `checkout.session.expired` events are
   matched by `Payment.stripeCheckoutSessionId`; `payment_intent.payment_failed`
   and `charge.refunded` are matched via the `bookingId` metadata copied onto the
   Payment Intent. Webhook delivery is idempotent — the payment/booking status
   is checked before updates, so duplicate deliveries are no-ops.

The webhook route (`POST /webhooks/stripe`) reads the **raw** request body for
signature verification; it is excluded from the global JSON body parser in
`src/main.ts`. Do not wrap it in any additional body-parsing middleware.

### API

- `POST /booking` `{ userId, eventId }` — free events return the
  `Booking` (status `CONFIRMED`); paid events return
  `{ booking, checkoutUrl }` to redirect the client to Stripe Checkout.
- `GET /booking/status/:id` — returns `{ status, paymentStatus, checkoutSessionId }`
  so the frontend can poll after the Stripe redirect in case the webhook is slow.
- `POST /webhooks/stripe` — Stripe webhook (raw body, verified signature).
