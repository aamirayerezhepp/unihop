/* Which rows of the world list are not universities or colleges. Conservative on purpose: a row goes only on a clear sign,
   everything doubtful stays. Used by scripts/build-world.mjs; checked by scripts/test-world.mjs.
   verdict({name, cc, domain, classes}) → null (keep) | ['school' | 'org', reason] */

/* Wikidata classes (P31) of schools below university level. */
const SCHOOL = new Set(['Q9826','Q159334','Q149566','Q9842','Q56351315','Q398141','Q15726209','Q43271061','Q269770','Q5358913','Q428602','Q1080794',
  'Q21655594','Q55043','Q28936014','Q2307291','Q2418495','Q967098','Q572835','Q4671329','Q1713379','Q22713629','Q126807']);
/* Wikidata classes of organizations that do not teach degree students. */
const ORG = new Set(['Q10729872','Q955824','Q829080','Q7075','Q33506','Q155271','Q479716']);
/* Classes that say nothing either way; any other class (university, college, seminary, IPEDS groups…) means "keep". */
const NEUTRAL = new Set(['Q423208','Q2385804','Q43229','Q3914','Q163740','Q5341295','Q708676','Q41176','Q178706','Q811979','Q1244442','Q811430','Q2319498',
  'Q1138671','Q867738','Q1971849','Q15243209','Q498162','Q45400320','Q4830453','Q6881511','Q55097243','Q2085381','Q96888669','Q13226383','Q1497364']);

/* Words of a higher education institution in any of the common languages of the list. */
const HIGHER = /universi|univerz|uniwers|colleg|coleg|collège|institut|instytut|hochschul|högskol|høgskol|hogeschool|yliopisto|ammattikorkea|polytech|politec|politech|facult|fakult|academ|akadem|accadem|seminar|conservato|konservator|graduate|postgrad|higher|superieur|supérieur|superior|business school|law school|medical school|school of|school for the ministry|teachers|normal school|school in|vocational|nursing|theolog|divinity/i;
const SCHOOL_NAME = /\b(high schools?|secondary school|middle school|elementary (school|education)|primary school|grammar school|junior high|senior high|kindergarten|nursery school|charter schools?|public schools?|school district|school board|school division|consolidated school|city schools|county schools|country day|day school|preparatory school|prep school|intellectual schools?|boarding school|koto school|collegiate school|school for the (blind|deaf)|schools for the (blind|deaf)|professional (building |agrarian |machine-building )?lyceum|sixth form)\b/i;
const SCHOOL_DOMAIN = /(^|\.)(k12|sch)\.|\.ed\.jp$|\.sch\.(uk|id|ae|qa|ng|gr|my|sa|lk|bd|jo|om)$|(^|\.)isd\d*\./;
const ORG_NAME = /\b(association|society|ministry of|department of (education|health)|library|museum|chamber of commerce|federation|employees union|students'? union|consortium|research council|commission on|university press|press)\b/i;
/* A lone "academy", "institute", "school of" does not save a society or a museum; a university, college or faculty does. */
const ORG_KEEP = /universi|univerz|uniwers|colleg|coleg|hochschul|facult|fakult|academ|akadem|seminar|institut|school|polytech|politec|training|theolog|conservato|normale|sup[ée]rieur|graduate|funda[cç]|foundation|educational( and cultural)? society|education society/i;

/* Japanese prefectural centers that train teachers, and schools for special needs. */
const JP_CENTER = /education(al)? center|center for education|institute for educational research|support school/i;
/* Names that are schools whatever other class Wikidata gives, unless it says university, college or higher education. */
const SURE = /\bhigh school\b|school district|public schools\b|junior high|secondary school|grammar school|^(christelijk )?gymn[aá]z?s?ium\b|-gymnasium\b|\bgymnasium( am| \w+)?$/i;
const HIGHER_CLASS = new Set(['Q3918','Q38723','Q189004','Q875538','Q902104','Q1336920','Q23002054','Q23002039','Q233324','Q845392','Q494230','Q1321960']);
/* Read by a person: they look like schools or organizations but teach after school (or it is not clear) — they stay. */
const KEEP = new Set(['canningcollege.wa.edu.au','ozford.edu.au','clafleche.qc.ca','academia-engiadina.ch','vucaarhus.dk','esad-reims.fr','ipc-paris.fr','isart.com',
  'barnfield.ac.uk','salfordcc.ac.uk','kyuem.edu.my','iist.edu.ph','sait.edu.ph','bic-lj.si','sc-nm.si','scng.si','odawara-sh.pen-kanagawa.ed.jp','samernas.se','vfmac.edu',
  'africanleadershipacademy.org','waterford.org']);
/* Read by a person in Kazakhstan, Kyrgyzstan, Uzbekistan and Russia: research and design institutes, agencies, a library, a hospital. */
const DROP = new Set(['iph.kz','uba.edu.kz','caiag.kg','genetika.uz','polchemphys.uz','uzhistory.uz',
  'yakutia.science','vniiofi.com','vniiftri.ru','cniimf.ru','fncbst.ru','fstec.ru','niipma.ru','eng.gpsm.ru','mathem.krc.karelia.ru','iling.spb.ru','igpran.ru','vniitransmash.ru',
  'rasl.ru','mpi.ysn.ru','52gkb.ru','mgnp.ru','botik.ru','insch.ru','uran.ru','shakhtniui.ru','ibch.ru','sibnia.com','sibniit.tomsknet.ru','sibniinp.ru','sniim.ru','spb-niilh.ru',
  'sverd.ru','ikp-rao.ru','instituteofeurope.ru','uniim.rospotrebnadzor.ru']);
/* Read by a person: school networks, districts and associations of schools. */
for (const d of ['asv.vic.edu.au','parra.catholic.edu.au','macs.vic.edu.au','pacificgroup.education','researchinschools.org','acs.gr','shigaku.go.jp','info.leet.or.kr','ats.edu','chessintheschools.org',
  'clarkeschools.org','cisorange.org','cgsnet.org','dcps.dc.gov','dsstpublicschools.org','firstlineschools.org','issnc.org','ksbe.edu','kippbayarea.org','kippchicago.org','marionlocal.org','masterycharter.org',
  'noblenetwork.org','partnershipnyc.org','ncforum.org','pucschools.org','sacscoc.org','striveprep.org','boardingschools.com','westminster.net','ycs.wednet.edu','pshs.edu.ph','samisk.vgs.no']) DROP.add(d);
const DROP_NAME = new Set(['LEAP Science and Maths Schools','Citizen Schools North Carolina','Ashley IB Elementary Magnet School','Far Eastern Scientific Research Institute of Mechanization and Electrification of Agriculture']);

export function verdict({ name, cc, domain = '', classes = null }){
  if (KEEP.has(domain)) return null;
  if (DROP.has(domain) || DROP_NAME.has(name)) return ['org', 'manual'];
  if (cc === 'jp' && JP_CENTER.test(name) && !/universi|college/i.test(name)) return ['org', 'name'];
  const all = classes && classes.size ? [...classes] : null;
  const some = (set, skip) => all && all.some(c => set.has(c)) && all.every(c => set.has(c) || skip.has(c));
  if (some(SCHOOL, NEUTRAL) && !/universi/i.test(name.replace(/university (high|preparatory|prep|school|attached|affiliated|laboratory)/i, ''))) return ['school', 'Wikidata'];
  if (SURE.test(name) && !(all && all.some(c => HIGHER_CLASS.has(c))) && !/higher school|college|association|institute for|universi(ty|té|tät) of|vyšší/i.test(name.replace(/university of [\w ]+ (attached|affiliated)/i, ''))) return ['school', 'name'];
  const known = all && all.some(c => !SCHOOL.has(c) && !ORG.has(c) && !NEUTRAL.has(c));   // Wikidata says it is something else: keep
  if (SCHOOL_DOMAIN.test(domain) && !known && !/universi|colleg|seminar|polytech|theolog/i.test(name)) return ['school', 'domain'];
  if (!known) {
    const rest = name.replace(SCHOOL_NAME, ' ');
    if (SCHOOL_NAME.test(name) && (/high school|school district|public schools|intellectual schools?|lyceum/i.test(name) ? !/higher school|college of|teachers college|college for|institute of/i.test(name) : !HIGHER.test(rest))) return ['school', 'name'];
  }
  if (some(ORG, NEUTRAL) && !ORG_KEEP.test(name)) return ['org', 'Wikidata'];
  if (!known && ORG_NAME.test(name) && !ORG_KEEP.test(name)) return ['org', 'name'];
  return null;
}
