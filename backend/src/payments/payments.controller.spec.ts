import { BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { PaymentsController } from './payments.controller';
import { StripeService } from './stripe.service';
import { PaymentsService } from './payments.service';

describe('PaymentsController (webhook)', () => {
  let controller: PaymentsController;
  let constructEvent: jest.Mock;
  let handleStripeEvent: jest.Mock;

  beforeEach(async () => {
    constructEvent = jest.fn();
    handleStripeEvent = jest.fn().mockResolvedValue(undefined);
    const configService = {
      get: jest.fn((key: string) =>
        key === 'stripe.webhookSecret' ? 'whsec_test' : undefined,
      ),
    };

    const module = await Test.createTestingModule({
      controllers: [PaymentsController],
      providers: [
        {
          provide: StripeService,
          useValue: {
            getClient: jest.fn().mockReturnValue({
              webhooks: { constructEvent },
            }),
          },
        },
        { provide: PaymentsService, useValue: { handleStripeEvent } },
        { provide: ConfigService, useValue: configService },
      ],
    }).compile();

    controller = module.get(PaymentsController);
  });

  it('verifies the signature with the raw body and delegates the event', async () => {
    const rawBody = Buffer.from('{"type":"checkout.session.completed"}');
    const event = {
      id: 'evt_1',
      type: 'checkout.session.completed',
      data: { object: {} },
    };
    constructEvent.mockReturnValue(event);

    const result = await controller.handleStripeWebhook(
      { body: rawBody } as never,
      'sig_test',
    );

    expect(constructEvent).toHaveBeenCalledWith(
      rawBody,
      'sig_test',
      'whsec_test',
    );
    expect(handleStripeEvent).toHaveBeenCalledWith(event);
    expect(result).toEqual({ received: true });
  });

  it('returns 400 when the signature verification fails', async () => {
    constructEvent.mockImplementation(() => {
      throw new Error('bad signature');
    });

    await expect(
      controller.handleStripeWebhook(
        { body: Buffer.from('{}') } as never,
        'invalid_sig',
      ),
    ).rejects.toThrow(BadRequestException);
    expect(handleStripeEvent).not.toHaveBeenCalled();
  });

  it('returns 400 when the body was JSON-parsed instead of raw', async () => {
    await expect(
      controller.handleStripeWebhook(
        { body: { type: 'checkout.session.completed' } } as never,
        'sig_test',
      ),
    ).rejects.toThrow(BadRequestException);
  });
});
