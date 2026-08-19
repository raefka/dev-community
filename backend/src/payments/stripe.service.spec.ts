import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import Stripe from 'stripe';
import { StripeService } from './stripe.service';

jest.mock('stripe', () =>
  jest.fn().mockImplementation(() => ({
    checkout: { sessions: { create: jest.fn() } },
    webhooks: { constructEvent: jest.fn() },
  })),
);

const MockStripeClient = Stripe as unknown as jest.Mock;

describe('StripeService', () => {
  let service: StripeService;
  let sessionsCreate: jest.Mock;
  let configService: { get: jest.Mock };

  beforeEach(async () => {
    MockStripeClient.mockClear();
    configService = {
      get: jest.fn((key: string) => {
        if (key === 'stripe.reservationWindowMinutes') return 30;
        return 'sk_test_secret';
      }),
    };

    const module = await Test.createTestingModule({
      providers: [
        StripeService,
        { provide: ConfigService, useValue: configService },
      ],
    }).compile();

    service = module.get(StripeService);
    sessionsCreate =
      MockStripeClient.mock.results[0].value.checkout.sessions.create;
  });

  it('creates a payment-mode checkout session with snapshot price and metadata', async () => {
    sessionsCreate.mockResolvedValue({
      id: 'cs_123',
      url: 'https://checkout.stripe.com/c/pay/cs_123',
    });

    const before = Math.floor(Date.now() / 1000);
    const session = await service.createCheckoutSession({
      bookingId: 9,
      eventId: 20,
      userId: 1,
      title: 'Paid Workshop',
      amount: 2500,
      currency: 'usd',
      successUrl: 'http://localhost:3000/event/20?payment=success',
      cancelUrl: 'http://localhost:3000/event/20?payment=cancelled',
    });

    expect(session).toEqual({
      id: 'cs_123',
      url: 'https://checkout.stripe.com/c/pay/cs_123',
    });
    expect(sessionsCreate).toHaveBeenCalledWith({
      mode: 'payment',
      line_items: [
        {
          price_data: {
            currency: 'usd',
            unit_amount: 2500,
            product_data: { name: 'Paid Workshop' },
          },
          quantity: 1,
        },
      ],
      metadata: { bookingId: '9', eventId: '20', userId: '1' },
      payment_intent_data: {
        metadata: { bookingId: '9', eventId: '20', userId: '1' },
      },
      success_url: 'http://localhost:3000/event/20?payment=success',
      cancel_url: 'http://localhost:3000/event/20?payment=cancelled',
      expires_at: expect.any(Number),
    });

    const calledArgs = sessionsCreate.mock.calls[0][0];
    // expires_at must be ~30 min in the future so seats are not held forever
    const expectedExpiry = Math.floor((Date.now() + 30 * 60 * 1000) / 1000);
    expect(Math.abs(calledArgs.expires_at - expectedExpiry)).toBeLessThan(5);
    expect(calledArgs.expires_at).toBeGreaterThan(before);
  });

  it('throws a clear error when STRIPE_SECRET_KEY is not configured', async () => {
    configService.get.mockImplementation((key: string) =>
      key === 'stripe.reservationWindowMinutes' ? 30 : '',
    );

    await expect(
      service.createCheckoutSession({
        bookingId: 1,
        eventId: 1,
        userId: 1,
        title: 'X',
        amount: 100,
        currency: 'usd',
        successUrl: 'http://localhost:3000/event/1',
        cancelUrl: 'http://localhost:3000/event/1',
      }),
    ).rejects.toThrow('STRIPE_SECRET_KEY is not configured');

    expect(sessionsCreate).not.toHaveBeenCalled();
  });
});
