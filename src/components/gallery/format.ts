const dateFormat = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/** "27 de enero de 2018"; sin fecha, "Fecha a confirmar". */
export const photoDate = (date: string | null) => (date ? dateFormat.format(new Date(`${date}T00:00:00Z`)) : 'Fecha a confirmar');
