export const TIPOS_MIDIA = ["JOGO", "FILME", "SERIE", "ANIME", "MANGA", "LIVRO"] as const;
export type TipoMidia = (typeof TIPOS_MIDIA)[number];

export const STATUS_CONSUMO = ["PLANEJO", "FAZENDO", "CONCLUIDO", "ABANDONADO"] as const;
export type StatusConsumo = (typeof STATUS_CONSUMO)[number];

export const MAX_BIO_LENGTH = 200;
export const MAX_HALL_DESTAQUES = 4;

export class DomainError extends Error {
  public readonly statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = "DomainError";
    this.statusCode = statusCode;
  }
}

// Value Object: Email
export function validarEmail(email: string): string {
  const normalizado = email.trim().toLowerCase();
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!regex.test(normalizado)) {
    throw new DomainError("Formato de e-mail inválido.");
  }
  return normalizado;
}

// Value Object: NotaAvaliacao
export function validarNotaAvaliacao(nota: number): number {
  if (!Number.isInteger(nota) || nota < 1 || nota > 10) {
    throw new DomainError("A nota deve ser um número inteiro entre 1 e 10.");
  }
  return nota;
}

// Value Object: StatusConsumo
export function validarStatusConsumo(status: string): StatusConsumo {
  if (!STATUS_CONSUMO.includes(status as StatusConsumo)) {
    throw new DomainError(`Status inválido. Use: ${STATUS_CONSUMO.join(", ")}.`);
  }
  return status as StatusConsumo;
}
