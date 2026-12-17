import { z } from 'zod';

const axis = z.object({
  conclusion: z.enum(['Concerné', 'À confirmer', 'Non établi']),
  justification: z.string().min(10).max(1000),
  mesure: z.string().min(10).max(1000),
}).strict();

export const proposalSchema = z.object({
  libelle: z.string().min(15).max(1200),
  statut: z.literal('À valider'),
  gravite: z.enum(['Critique', 'Haute', 'Moyenne']),
  objectif_metier: z.string().min(10).max(1000),
  responsable: z.string().min(3).max(120),
  delai_jours: z.number().int().min(1).max(365),
  preuve_attendue: z.string().min(10).max(1000),
  axes: z.object({ stockage: axis, acces_iam: axis, chiffrement: axis, exfiltration: axis }).strict(),
  applicabilite: z.string().min(10).max(1500),
  limites: z.array(z.string().min(3).max(600)).min(1).max(8),
}).strict();

export type Proposal = z.infer<typeof proposalSchema>;
export type Row = { id: string; libelle: string; [key: string]: any };
export type Dataset = {
  version: number;
  contexte: Record<string, any>;
  textes: Row[];
  exigences: Row[];
  controles: Row[];
  risques: Row[];
  jurisprudence: Row[];
  lots_action: Row[];
  historique: Record<string, any>[];
};
export const tables = ['textes', 'exigences', 'controles', 'risques', 'jurisprudence', 'lots_action'] as const;
export type Table = typeof tables[number];

export const decisionSchema = z.object({
  revision: z.number().int().nonnegative(),
  decision: z.enum(['Validée', 'Corrigée', 'Rejetée']),
  libelle: z.string().max(1200).optional(),
  commentaire: z.string().max(1800).default(''),
  relecteur: z.string().min(2).max(100),
}).strict().superRefine((value, context) => {
  if (value.decision === 'Rejetée' && !value.commentaire.trim()) {
    context.addIssue({ code: 'custom', message: 'Un commentaire est obligatoire pour rejeter.' });
  }
  if (value.decision === 'Corrigée' && (!value.libelle || value.libelle.trim().length < 15)) {
    context.addIssue({ code: 'custom', message: 'Le libellé corrigé doit contenir au moins 15 caractères.' });
  }
});
