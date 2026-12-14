// International reading notes, distinct from the translated stories.
export const readings=`A guitar sounds from a window in a painting. Listen for the clock spring that sets the moon in motion.
Watch the mirror in the hat shop. A star discarded on Wednesday has a question for Friday.
A fugitive flees the moon. Come morning, a peppermint bottle is waiting on the table.
A shooting star and a motorist both claim the right of way.
A collision, a dusty hat. Why run straight to the desk drawer?
A scrap of overheard conversation prices the moon like metal at a hardware counter.
What would you offer a crescent moon whose tip you had just knocked off?
The moon is two hours late for work. There he is, having a beer.
The flute brings a shower of moonlight. A voice almost remembers.
Two voices on a crossed line. One speaks of brilliance, the other asks to hear it again.
Read the three lines aloud and let each carry a little more light.
The garden before the shutters open and the garden afterwards seem to belong to different nights.
Under the lindens, a sound hurls the speaker clean out of his sentence.
An extraordinary announcement keeps its subject entirely to itself.
A black thing escapes. The empty box keeps its owner awake all night.
The scissors snap here on earth. The cry comes from overhead.
Something blue under a book turns to yellow dust by morning.
How much space can a small round object on a table possibly need?
A struggle at the door leads to a book, which proceeds to turn the visitor out.
A kiss on the outskirts of Paris keeps Mr. Moon guessing for three days.
The shop windows shine and the street hums. Where are all the people?
A loose shoelace. One moon runs down a wet hill after another.
A visitor whispers at the pillow. Only after the sigh does the fog suggest a name.
The dark raincloud breaks into an unexpected pattern of stars and stripes.
A London invention turns moonlight into liquor. Watch what slips back into the sky.
At the Hotel du Comète, even the cellar floor seems to open onto the stars.
Something tastes of cold milk. A yellow window cannot keep a straight face.
Yellow smoke interrupts a concert. When it clears, only the light is still performing.
A tower spins its visitor out through the point of a cone.
The policeman gives the distinction between stars and fireworks five full minutes of thought.
A red spark keeps changing its identity. A street lamp takes personal offense.
The passenger remembers every detail of the ride except where he left himself.
Count the stars on the wall, then count the loaves.
At one in the morning the whole house sounds like a spring unwinding.
Allow exactly one second of lunar travel between the question and the reply.
A manhole cover stands ajar. Listen for the odd address in the last line.
A pulley clinks behind a park bench and a red moon goes up.
Two walks end with one door slamming.
Laughter erupts from a cup of cocoa. The cup has another trick in store.
The apparition passes under a lamp. Terror takes five minutes to catch up.
Follow the mechanical horses through the canvas of a circus tent.
A motorcycle pursues white riders. Blank scraps of paper settle in the dew.
Only one cat’s eye shines on the roof. The street begins to spin.
The city has gone dark. A clockwork moth flutters at the power station.
A suspect on the tin roofs turns out to be surprisingly flat.
A tin bat flies in through a third-floor window. A ladder traces a quarter circle.
The narrator comes back from a walk that he has yet to take.
Plot the fortunes of a club against the orbit of a comet.
A tactless remark about the moon leaves sharp marks on the pavement.
A gentleman taps his cane. Look up into the mouth of an empty well.
An empty street answers a private thought.
A gold coin comes to reclaim itself.
A brass projectile delivers a letter. Look for a scarlet cap on the mountain.
Shoes glide over a polished floor. A silver bell signals the bride’s arrival.
In a familiar square house, a reader turns to answer a greeting.
A triangle slips through the door. An exquisite aroma lingers.
A photograph of Mars costs two dollars and fifty cents in fines.
An impossible number of guests step out of one sedan.
Measure the mouth of the well again once the singer is sober.
A green egg hatches on a walk and a bird fills the town.
The keys pile up. The client already knows what the detective will find.
Two glasses fill themselves. The flavor depends on the lunar calendar.
A comet catches on a clothes pole. Morning brings a red pencil.
Listen to a story go round and round until a third Saturn turns up.
An egg, a balloon or the moon? Even the source of the story has gone missing.
A scratch on a desk changes how a physics teacher sees the moon.
A rumor about a star in disguise gradually empties a bar.
Each time the listener hesitates, another glass of evidence disappears.
A boy sets out to see a triangular moon and acquires a silver cigarette case.
A crescent is fished from the sky. A little yellow soda remains. The final question is yours.`.split('\n')
export const english=typeof location!=='undefined'&&new URLSearchParams(location.search).get('lang')==='en'
export const pick=(zh,en)=>english?en:zh
export const titleCase=str=>str.toLowerCase().replace(/(^|[\s-])([a-zà-ÿ“])/g,(_,prefix,c)=>prefix+c.toUpperCase())
export function languageLink(en,hash){
 const u=new URL(location.href)
 if(en)u.searchParams.set('lang','en')
 else u.searchParams.delete('lang')
 if(hash)u.hash=hash
 return u.href
}
