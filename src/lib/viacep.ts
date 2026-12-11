/** Endereço encontrado pelo CEP (ViaCEP, serviço gratuito dos Correios/IBGE). */
export interface CepAddress {
  street: string;
  district: string;
  city: string;
  state: string;
  /** Código IBGE da cidade (7 números), exigido na nota fiscal. */
  cityCode: string;
}

interface ViaCepResponse {
  logradouro?: string;
  bairro?: string;
  localidade?: string;
  uf?: string;
  ibge?: string;
  erro?: boolean | string;
}

/** Busca o endereço pelo CEP. Devolve `null` se o CEP não existir ou o serviço falhar. */
export async function fetchCepAddress(zipCode: string): Promise<CepAddress | null> {
  const digits = zipCode.replace(/\D/g, "");
  if (digits.length !== 8) return null;

  try {
    const response = await fetch(`https://viacep.com.br/ws/${digits}/json/`, { signal: AbortSignal.timeout(8000) });
    if (!response.ok) return null;

    const data = (await response.json()) as ViaCepResponse;
    if (data.erro || !data.ibge) return null;

    return {
      street: data.logradouro ?? "",
      district: data.bairro ?? "",
      city: data.localidade ?? "",
      state: data.uf ?? "",
      cityCode: data.ibge,
    };
  } catch {
    return null;
  }
}
