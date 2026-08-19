import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';

export interface CreateCheckoutSessionParams {
  bookingId: number;
  eventId: number;
  userId: number;
  title: string;
  amount: number;
  currency: string;
  successUrl: string;
  cancelUrl: string;
}

@Injectable()
export class StripeService {
  private readonly stripe: Stripe;

  constructor(private readonly configService: ConfigService) {
    const secretKey = this.configService.get<string>('stripe.secretKey') ?? '';
    this.stripe = new Stripe(secretKey);
  }

  getClient(): Stripe {
    return this.stripe;
  }

  async createCheckoutSession(
    params: CreateCheckoutSessionParams,
  ): Promise<Stripe.Checkout.Session> {
    const secretKey = this.configService.get<string>('stripe.secretKey');
    if (!secretKey) {
      throw new Error('STRIPE_SECRET_KEY is not configured');
    }

    const metadata = {
      bookingId: String(params.bookingId),
      eventId: String(params.eventId),
      userId: String(params.userId),
    };

    const reservationWindowMs =
      (this.configService.get<number>('stripe.reservationWindowMinutes') ??
        30) *
      60 *
      1000;

    return this.stripe.checkout.sessions.create({
      mode: 'payment',
      line_items: [
        {
          price_data: {
            currency: params.currency,
            unit_amount: params.amount,
            product_data: { name: params.title },
          },
          quantity: 1,
        },
      ],
      metadata,
      payment_intent_data: { metadata },
      success_url: params.successUrl,
      cancel_url: params.cancelUrl,
      expires_at: Math.floor((Date.now() + reservationWindowMs) / 1000),
    });
  }
}
