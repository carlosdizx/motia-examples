import { ApiRouteConfig, Handlers } from 'motia'
import { z } from 'zod'
import { petStoreService, petSchema } from '../../src/services/pet-store'

export const config: ApiRouteConfig = {
  type: 'api',
  name: 'ApiTrigger',
  description: 'Pet store api trigger',
  flows: ['pet-store'],

  method: 'POST',
  path: '/pet-store',
  bodySchema: z.object({
    pet: z.object({
      name: z.string(),
      photoUrl: z.string(),
    }),
    foodOrder: z
      .object({
        id: z.string(),
        quantity: z.number(),
      })
      .optional(),
  }),
  responseSchema: {
    200: petSchema,
  },
  emits: ['process-food-order'],
}

export const handler: Handlers['ApiTrigger'] = async (req, { logger, traceId, emit }) => {
  logger.info('Step 01 – Processing API Step', { body: req.body })

  const { pet, foodOrder } = req.body
  const newPetRecord = await petStoreService.createPet(pet)

  if (foodOrder) {
    await emit({
      topic: 'process-food-order',
      data: {
        ...foodOrder,
        email: 'test@test.com', // sample email
        petId: newPetRecord.id,
      },
    })
  }

  return { status: 200, body: {...newPetRecord, traceId } }
}
