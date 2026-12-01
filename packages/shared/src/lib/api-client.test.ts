import { HTTPError } from 'ky';
import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { apiPost } from './api-client';

describe('api-client', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('attaches JSON error payloads to HTTPError data', async () => {
    const errorPayload = {
      message: 'Place not found.',
      code: 'PLACE_NOT_FOUND',
      details: { place_id: 'place-1' },
    };

    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify(errorPayload), {
        status: 403,
        headers: {
          'content-type': 'application/json',
        },
      }),
    );

    try {
      await apiPost('places/place-1', {});
      throw new Error('Expected request to fail.');
    }
    catch (error) {
      expect(error).toBeInstanceOf(HTTPError);
      expect((error as HTTPError).data).toEqual(errorPayload);
    }
  });
});
