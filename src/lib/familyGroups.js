/* Groups of the parent's page. "Missed" is decided on the parent's device, by today's date there. */
export function familyGroups(items, todayIso){
  const open = items.filter(x => !x.done);
  return {
    next:open.filter(x => x.kind === 'official' && x.date >= todayIso),
    missed:open.filter(x => x.kind === 'official' && x.date < todayIso && !x.info),
    prep:open.filter(x => x.kind === 'prep').map(x => x.date < todayIso ? {...x, asap:true} : x),
    done:items.filter(x => x.done)
  };
}
