export const compact = n => new Intl.NumberFormat('en', { notation:'compact', maximumFractionDigits:1 }).format(n);
export const dateLabel = d => new Intl.DateTimeFormat('en-US',{year:'numeric',month:'short',day:'numeric',timeZone:'UTC'}).format(new Date(d));
export const filmPath = f => f.page ?? '/films/'+f.id+'/';
