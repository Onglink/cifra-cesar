const MAX_ATTEMPTS_BEFORE_LOCK = 5;
const BASE_LOCK_MINUTES = 1; // 1 min, depois 2 min, 4 min, etc.
const MAX_LOCK_MINUTES = 30; // Teto de 30 minutos

module.exports = {
  getRemainingLockSeconds: function(user) {
    if (!user.lockUntil) return 0; // Retorna 0 se não houver bloqueio

  const diffMs = new Date(user.lockUntil).getTime() - Date.now(); //Cálculo da diferença em milissegundos entre o tempo atual e o tempo de bloqueio
  
  /* 
    Se diffMs > 0: O bloqueio ainda está ativo. 
    Divide por 1000 para transformar em segundos e usa Math.ceil(...) 
    para arredondar para cima (assim, se faltam 12,3 segundos, exibe 13s em vez de 0s ou fração).
  */
  return diffMs > 0 ? Math.ceil(diffMs / 1000) : 0;
}}

module.exports = { 
  calculateLockUntil: function(failedAttempts) {
  if (failedAttempts < MAX_ATTEMPTS_BEFORE_LOCK) {
    return null;
  }

  // Ex: 
  //  5 falhas -> 2^0 * 1 min = 1 min;
  //  6 falhas -> 2^1 * 1 min = 2 min;
  //  7 falhas -> 2^2 * 1 min = 4 min

  const exponent = failedAttempts - MAX_ATTEMPTS_BEFORE_LOCK;
  const lockMinutes = Math.min(
    BASE_LOCK_MINUTES * Math.pow(2, exponent), 
    MAX_LOCK_MINUTES
  );

  return new Date(Date.now() + lockMinutes * 60 * 1000); // minutos convertidos para milissegundos
}}