// A lista arrastável mostra só os favoritos que voltaram da API, que pode ser um subconjunto
// dos ids salvos. A nova ordem entra nas posições que esses já ocupavam, e quem não está
// na tela fica onde está, em vez de ser empurrado para o fim.
export const reorderFavoriteIds = (ids: string[], orderedIds: string[]) => {
  const slots = ids.flatMap((id, index) => (orderedIds.includes(id) ? [index] : []));
  const next = [...ids];

  slots.forEach((slot, index) => {
    next[slot] = orderedIds[index];
  });

  return next;
};
