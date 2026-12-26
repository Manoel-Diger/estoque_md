'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { getFieldErrors } from '@/lib/utils'
import { moveSchema } from '@/schemas/move'
import { moveService } from '@/services/move'


export async function createMoveAction(prevState: any, formData: FormData) {
  const rawData = {
    productId: formData.get('productId'),
    type: formData.get('type'),
    quantity: formData.get('quantity'),
    unitPrice: formData.get('unitPrice') || undefined,
    reason: formData.get('reason'),
  }

  // Validate data
  const validation = moveSchema.safeParse(rawData)

  if (!validation.success) {
    return {
      error: "Erro de validação",
      fieldErrors: getFieldErrors(validation.error)
    }
  }

  const { productId, type, quantity, unitPrice, reason } = validation.data

  const response = await moveService.createMove({
    productId,
    type,
    quantity,
    reason,
    unitPrice: unitPrice === undefined ? undefined : Math.round(unitPrice * 100),
  });

  if (response.error) {
    return { error: response.error }
  }

  revalidatePath('/moves')
  revalidatePath('/products')
  redirect('/moves')
}
