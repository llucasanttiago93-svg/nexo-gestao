import { fetchCepAddress } from "@/lib/viacep";
import { fillCityFromCep, needsCityCode } from "@/features/fiscal/fiscal.recipient.rules";

import type { FiscalRecipient } from "@/features/fiscal/fiscal.draft.types";

/**
 * A nota exige o código IBGE da cidade. Se o cadastro do cliente não tem (ex.: veio do Bling),
 * busca pelo CEP. Se o CEP não for achado, a validação da nota avisa o que falta.
 */
export async function completeRecipientCity(recipient: FiscalRecipient | null): Promise<FiscalRecipient | null> {
  if (!recipient || !needsCityCode(recipient.address)) return recipient;

  const found = await fetchCepAddress(recipient.address.zipCode);
  return found ? { ...recipient, address: fillCityFromCep(recipient.address, found) } : recipient;
}
