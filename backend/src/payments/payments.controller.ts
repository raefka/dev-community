import {
  BadRequestException,
  Controller,
  Headers,
  Logger,
  Post,
  Req,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';
import Stripe from 'stripe';
import { StripeService } from './stripe.service';
import { PaymentsService } from './payments.service';

@Controller('webhooks')
export class PaymentsController {
  private readonly logger = new Logger(PaymentsController.name);

  constructor(
    private readonly stripeService: StripeService,
    private readonly paymentsService: PaymentsService,
    private readonly configService: ConfigService,
  ) {}

  @Post('stripe')
  async handleStripeWebhook(
    @Req() req: Request,
    @Headers('stripe-signature') signature: string,
  ) {
    const webhookSecret = this.configService.get<string>(
      'stripe.webhookSecret',
    );

    if (!webhookSecret) {
      throw new BadRequestException('Stripe webhook secret is not configured');
    }

    if (!signature) {
      throw new BadRequestException('Missing stripe-signature header');
    }

    const rawBody: unknown = (req as Request & { rawBody?: unknown }).body;

    if (!Buffer.isBuffer(rawBody)) {
      throw new BadRequestException(
        'Expected raw request body for signature verification',
      );
    }

    let event: Stripe.Event;
    try {
      event = this.stripeService
        .getClient()
        .webhooks.constructEvent(rawBody, signature, webhookSecret);
    } catch (err) {
      this.logger.warn(`Stripe signature verification failed: ${err}`);
      throw new BadRequestException('Invalid Stripe signature');
    }

    await this.paymentsService.handleStripeEvent(event);

    return { received: true };
  }
}
