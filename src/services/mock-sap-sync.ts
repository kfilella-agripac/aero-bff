/**
 * Mock SAP Sync Service for development.
 * Simulates HTTP requests to a SAP endpoint.
 * 
 * In production, replace with actual HTTP calls via schedulesApi.
 */

interface MockSyncResponse {
  success: boolean
  sap_code?: string
  message?: string
  error?: string
}

/**
 * Simulate a sync request to SAP.
 * Returns a successful response after a random delay (500-2000ms).
 * Can be toggled to simulate failures.
 */
export async function mockSyncToSap(
  scheduleId: number,
  payload: Record<string, unknown>,
  options?: { forceFailure?: boolean; delayMs?: number }
): Promise<MockSyncResponse> {
  const delay = options?.delayMs ?? Math.floor(Math.random() * 1500) + 500

  await new Promise((resolve) => setTimeout(resolve, delay))

  // Log for development purposes
  console.log('[Mock SAP Sync]', {
    scheduleId,
    payload,
    delay,
    forceFailure: options?.forceFailure,
  })

  if (options?.forceFailure) {
    return {
      success: false,
      error: 'SAP connection refused (simulated)',
    }
  }

  // Simulate occasional failure (10% chance)
  if (Math.random() < 0.1 && !options?.forceFailure) {
    return {
      success: false,
      error: 'SAP returned an error: Invalid flight data',
    }
  }

  return {
    success: true,
    sap_code: `SAP-${Date.now()}`,
    message: 'Flight schedule synced successfully',
  }
}

/**
 * Batch sync simulation.
 */
export async function mockSyncPending(
  schedules: Array<{ id: number; payload: Record<string, unknown> }>
): Promise<{ synced: number; failed: number; results: MockSyncResponse[] }> {
  const results = await Promise.all(
    schedules.map((s) => mockSyncToSap(s.id, s.payload))
  )

  const synced = results.filter((r) => r.success).length
  const failed = results.filter((r) => !r.success).length

  return { synced, failed, results }
}
