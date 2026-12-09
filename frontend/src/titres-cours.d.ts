// Fourni à la construction par le greffon `titres-cours` (vite.cours-ondes.config.ts) : identifiant du cours → titre.
declare module 'virtual:titres-cours' {
  const titres: Record<string, string>;
  export default titres;
}
