import mat from './testy-temy/testy-po-matematike.js';
import rus from './testy-temy/testy-po-russkomu-yazyku.js';
import okr from './testy-temy/testy-po-okruzhayushchemu-miru.js';
export const TESTY=Object.fromEntries([mat,rus,okr].map(d=>[d.id,d]));
