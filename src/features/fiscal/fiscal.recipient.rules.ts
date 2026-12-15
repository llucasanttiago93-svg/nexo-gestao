import type { FiscalAddress } from "@/features/fiscal/fiscal.draft.types";
import type { CepAddress } from "@/lib/viacep";

const CITY_CODE = /^\d{7}$/;

/** Falta o código IBGE da cidade (clientes trazidos do Bling vêm só com o nome da cidade). */
export function needsCityCode(address: FiscalAddress | null): address is FiscalAddress {
  return Boolean(address && !CITY_CODE.test(address.cityCode) && address.zipCode.replace(/\D/g, "").length === 8);
}

/** Completa a cidade pelo CEP; o que o cliente já tem (rua, bairro) continua valendo. */
export function fillCityFromCep(address: FiscalAddress, found: CepAddress): FiscalAddress {
  return {
    ...address,
    cityCode: found.cityCode,
    city: address.city.trim() || found.city,
    state: address.state.trim() || found.state,
    street: address.street.trim() || found.street,
    district: address.district.trim() || found.district,
  };
}
