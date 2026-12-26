// What friends and neighbours say in the cafe. Whole sentences that make sense by themselves, 12 words at most, and nobody
// shares a line with anybody else (tools/talk.js checks it).
// hour: when they like to come, as a part of the day (0 opens, 0.8 is closing time), give or take a little.
// hint: what a newcomer says before moving here, one for every visit it takes. They never say outright what decides it.
// tales: what they tell somebody at the next table: [the news, what the other asks about later, how it went on].
// hear: how they listen. ask: how they bring it up next time, {n} is the second part of a tale.
// slow: when the food takes long. sorry: when you look after them then. gone: when nobody came. mess: when the floor is dirty.
const GUESTS = {
  pell: {
    hour: 0.1,
    tales: [
      ['A goose chased me all the way up the hill today!', 'that angry goose', 'The goose carries my letters now. We made peace.'],
      ['I’m knitting myself a bigger mailbag.', 'your new mailbag', 'The mailbag is so big that I fell into it.'],
      ['Somebody sent a letter with only a drawing of a door.', 'that letter with the door', 'It was from a little boy. He wanted his old door back.'],
      ['I’m training to run my whole round in one hour.', 'your one-hour round', 'I did it in fifty-nine minutes! I dropped only one parcel.'],
    ],
    hear: ['Really? I must tell everyone on my round!', 'That beats anything in my mailbag today!', 'Hold on, let me write that down.'],
    ask: ['I’ve been wondering about {n} all week!', 'Quick, tell me about {n}!'],
    slow: ['My round starts again soon. Is my food coming?', 'I’ve counted every chair in here twice.'],
    sorry: 'Oh, thank you! I can wait a little longer.',
    gone: 'I have to run. The post won’t wait for me.',
    mess: 'I nearly slipped on something. Is that jam?',
  },
  bram: {
    hour: 0.4,
    hint: ['Peaceful harbour, this. A man could get used to it.'],
    tales: [
      ['I’m mending my old rowing boat this month.', 'that old rowing boat', 'She floats! Well, she floats for ten minutes.'],
      ['I found my first ship’s logbook in a drawer.', 'your old logbook', 'I wrote about cake on every page. I was a hungry sailor.'],
      ['A gull steals my breakfast every single morning.', 'that thieving gull', 'I make two breakfasts now. We eat together.'],
      ['I’m teaching myself to bake a ship’s biscuit.', 'your ship’s biscuits', 'They came out so hard that I fixed a window with one.'],
    ],
    hear: ['Well, I never. Forty years at sea, and that’s new.', 'Ha! That deserves another cup of tea.', 'Aye, I can picture it clearly.'],
    ask: ['Now then, what became of {n}?', 'I told the gulls about {n}. Any news?'],
    slow: ['I’ve crossed whole seas in less time than this.', 'The tide has turned, and still no plate.'],
    sorry: 'No harm done. A good captain is patient.',
    gone: 'I’ll try again another day. Fair winds to you.',
    mess: 'We’d have scrubbed a deck like this one twice.',
  },
  finlo: {
    hour: 0.22,
    hint: ['My gran fished here once. Her old hut’s still standing!'],
    tales: [
      ['Something huge keeps stealing my best bait!', 'that bait thief', 'It was a crab the size of a biscuit. Very clever crab.'],
      ['I’m building a raft out of old barrels.', 'your barrel raft', 'It went round in circles until supper. Best day ever!'],
      ['I caught the same fish three times this morning.', 'that silly fish', 'I’ve named him Gerald. He waves at me now.'],
      ['I’ve lost my lucky hat somewhere on the pier.', 'your lucky hat', 'A seal was wearing it. It looks better on her.'],
    ],
    hear: ['No way! I’d have fallen right in!', 'Ha! That’s nearly as good as a fish story!', 'You’re pulling my tail!'],
    ask: ['Hey, did anything else happen with {n}?', 'I was up at five, thinking about {n}!'],
    slow: ['My tummy’s louder than the foghorn now!', 'Fish bite quicker than this, you know!'],
    sorry: 'No worries! Fishing teaches you to wait.',
    gone: 'I’ll go and catch my own lunch then. Bye!',
    mess: 'It’s messier than my boat in here!',
  },
  thimble: {
    hour: 0.5,
    hint: ['I’m looking for somewhere snug, with room for a teapot.', 'This town has very good puddles. I checked.'],
    tales: [
      ['A snail knocked on my lid and asked for directions.', 'that lost snail', 'He came back! He only got as far as the gate.'],
      ['I’m saving up buttons to make a front path.', 'your button path', 'It’s finished! It is four buttons long and very grand.'],
      ['I heard singing inside my spout last night.', 'the singing in your spout', 'It was the wind. I sing along with it now.'],
      ['I entered a race against a beetle.', 'your race with the beetle', 'I came second. The beetle was very polite about it.'],
    ],
    hear: ['My goodness! I’d have hidden under my lid!', 'That sounds enormous. Everything is, to me.', 'Oh, I’d love to have seen that from a safe distance.'],
    ask: ['Excuse me, may I ask about {n}?', 'I told my best shell about {n}.'],
    slow: ['Has everyone forgotten me? I am rather small.', 'I waved a claw. Nobody saw it.'],
    sorry: 'You noticed me! That makes it all better.',
    gone: 'I’ll scuttle home. Perhaps I’m too small to see.',
    mess: 'That crumb over there is bigger than my bed!',
  },
  nim: {
    hour: 0.56,
    hint: ['Nobody has asked me to stop raining. That’s new!', 'Do clouds get to live in a town like this one?'],
    tales: [
      ['I tried to make a snowman, but I kept melting him.', 'your poor snowman', 'We built him in the shade. He lasted until Tuesday!'],
      ['I’m learning how to rain in a straight line.', 'your straight rain', 'I watered one single tulip! It was so pleased.'],
      ['A frog asked me to come to his birthday.', 'the frog’s birthday', 'I was the present! They all splashed until bedtime.'],
      ['I got stuck in a chimney yesterday.', 'that tight chimney', 'I came out as steam. It tickled a lot!'],
    ],
    hear: ['Oh, that’s lovely. I’ve gone all drippy!', 'Really? I wish I’d been floating by!', 'That makes me feel sunny inside!'],
    ask: ['Um, is everything all right with {n}?', 'I rained a little when I remembered {n}.'],
    slow: ['I’m trying not to cry on the table.', 'Maybe they don’t serve clouds here after all.'],
    sorry: 'You came! The puddle under me is a happy one.',
    gone: 'It’s all right. I’ll just drift off home.',
    mess: 'Is it because of my puddles? The floor looks sad.',
  },
  juniper: {
    hour: 0.6,
    hint: ['The wind here is brilliant! Who do I ask about lighthouses?'],
    tales: [
      ['I’m building a kite big enough to lift a cat!', 'the kite that lifts cats', 'The cat said no. So I lifted a cabbage instead!'],
      ['I’ve got a wobbly tooth. It’s been weeks!', 'your wobbly tooth', 'It came out in a sandwich! I kept the tooth.'],
      ['I’m writing a book about every cloud I see.', 'your cloud book', 'I’m on page ninety. Most of them look like sheep.'],
      ['I dared myself to eat a whole lemon.', 'that whole lemon', 'I did it! My face stayed funny for an hour!'],
    ],
    hear: ['That’s the best thing I’ve heard all day!', 'Can I come next time? Please?', 'Wait, start again! I want to draw it!'],
    ask: ['I’ve got nine questions about {n}!', 'Did you really mean it about {n}?'],
    slow: ['I’m so hungry I could eat a kite!', 'I counted to a thousand already!'],
    sorry: 'Yay! I knew you hadn’t forgotten me!',
    gone: 'I’m going to eat an apple up a tree instead!',
    mess: 'Even my bedroom is tidier than this!',
  },
  marlo: {
    hour: 0.66,
    hint: ['The echo in this bay! I could sing here for years.', 'Tell me, does that little beach belong to anyone?'],
    tales: [
      ['I’m writing an opera about a teaspoon.', 'your teaspoon opera', 'The teaspoon gets lost in act two. Everybody wept.'],
      ['A duck joined my concert last night, uninvited.', 'that musical duck', 'She sings the high notes now. We’re a duo!'],
      ['I sat on my concertina. It sounds different now.', 'your poor concertina', 'I kept the new sound. It is very fashionable.'],
      ['I’ve been asked to sing at a wedding for crabs.', 'the crab wedding', 'They danced sideways all night. It was magnificent.'],
    ],
    hear: ['Marvellous! There’s a chorus in that!', 'Stop, stop! I’m moved to tears!', 'What drama! What timing! What an ending!'],
    ask: ['Ah! The whole beach is asking about {n}!', 'I hummed a tune about {n} this morning.'],
    slow: ['An artist cannot sing on an empty stomach.', 'I’ve reached verse twelve of the hungry song.'],
    sorry: 'Forgiven! I’ll dedicate the next song to you!',
    gone: 'The audience is leaving the building. Farewell!',
    mess: 'This floor has had a rather wild concert.',
  },
  quill: {
    hour: 0.72,
    hint: ['...your lamps are warm. I saw them from far away.', '...the boats here have nobody to light their way.'],
    tales: [
      ['...a boat blew its horn to thank me.', 'that boat with the horn', '...they left me a tin of biscuits on the rocks.'],
      ['...I’m sewing a little coat for my lantern.', 'your lantern’s coat', '...it has pockets. The lantern looks proud.'],
      ['...a firefly slept in my lantern last night.', 'the sleepy firefly', '...she brought two friends. It is never dark now.'],
      ['...I’m trying to say good morning to three people daily.', 'your good mornings', '...I managed four. One of them was a goat.'],
    ],
    hear: ['...I would have liked to be there.', '...that is a good story. Thank you.', '...you tell it so well.'],
    ask: ['...I thought about {n} on my watch.', '...may I ask about {n}?'],
    slow: ['...perhaps I came at a bad time.', '...I could wait outside, if that helps.'],
    sorry: '...oh. You remembered me after all.',
    gone: '...it is all right. I have boats to watch.',
    mess: '...somebody could trip here in the dark.',
  },
  hush: {
    hour: 0.75,
    hint: ['your cafe is soft at the edges. i like that', 'is it always this gentle here at night?'],
    tales: [
      ['i’m learning the name of every snowflake', 'the snowflakes’ names', 'there were too many. i call them all darling'],
      ['a spider made me a scarf out of moonlight', 'your moonlight scarf', 'it melts at breakfast. she makes a new one each night'],
      ['i heard a mouse practising the violin', 'the violin mouse', 'she plays for me now, very softly'],
      ['i’m trying to be louder. was that loud?', 'your loud voice', 'i shouted once. a leaf turned round'],
    ],
    hear: ['how lovely. i’ll dream about that', 'tell it again, but slower', 'i held my breath the whole time'],
    ask: ['i’ve been thinking softly about {n}', 'may i hear more about {n}?'],
    slow: ['maybe i was too quiet to notice', 'my tummy made a noise. how embarrassing'],
    sorry: 'you heard me. hardly anyone does',
    gone: 'i’ll fly home now. good night, little cafe',
    mess: 'the crumbs are crunching. it’s a bit loud',
  },
  rusty: {
    hour: 0.72,
    hint: ['My machine beeped all the way down your road.', 'Good soil, good food. I’ve parked worse places.'],
    tales: [
      ['I dug up a door today. Just a door.', 'that buried door', 'I knocked on it, and a rabbit answered!'],
      ['I’m one spoon short of a full set.', 'your spoon collection', 'Got it! It was in my own cutlery drawer.'],
      ['I found a key that’s as long as my arm.', 'your enormous key', 'It opens the park gate. It was never locked.'],
      ['My machine keeps beeping at my own hat.', 'your beeping hat', 'There was a coin in the lining. Forty years!'],
    ],
    hear: ['Ha! I’d dig all night to hear that again!', 'Well, that rings a bell. A rusty one!', 'You couldn’t bury a story that good, mate.'],
    ask: ['I’ve been digging for news about {n}!', 'Beep beep! Tell me about {n}, mate.'],
    slow: ['I could have dug my own spuds by now, mate.', 'My belly’s beeping louder than my machine.'],
    sorry: 'Now that’s what I call a find! Cheers!',
    gone: 'I’ve a sandwich in the caravan, I think.',
    mess: 'I’m picking up something. Oh. It’s jam.',
  },
  iris: {
    hour: 0.44,
    hint: ['The light in this window is worth staying for.', 'I came for one photo. I’ve taken two hundred.'],
    tales: [
      ['I’ve been waiting to photograph a snail jumping.', 'your jumping snail', 'It jumped! I blinked. We’re trying again on Friday.'],
      ['I stood by the flower stall for an hour today.', 'your hour as a flower', 'Somebody bought me! I cost three coins.'],
      ['I took a lovely picture of my own thumb.', 'your thumb picture', 'It’s hanging in a gallery! They think it’s a sunset.'],
      ['A seagull keeps walking into all my photos.', 'your famous seagull', 'He wants his own album now. He’s very fussy.'],
    ],
    hear: ['Hold that face! Oh, that was perfect.', 'I went bright yellow when you said that!', 'I can see the whole picture now. Lovely!'],
    ask: ['I heard about {n}! I was the lamp.', 'I’d love a photo of {n}. May I?'],
    slow: ['Have I blended in too well? Hello?', 'I’ve been a menu for ten whole minutes.'],
    sorry: 'You spotted me! That’s made my day.',
    gone: 'Nobody saw me. That’s usually a compliment.',
    mess: 'I can’t match this floor. It has too many colours.',
  },
  rory: {
    hour: 0.72,
    hint: ['Good chairs, these. You can hear them hum.', 'Is there anywhere round here a guitar could live?'],
    tales: [
      ['I’m stuck on a song. Nothing rhymes with orange.', 'your orange song', 'I made it about pears instead. It took a minute!'],
      ['My guitar has a crab living in it.', 'the crab in your guitar', 'He pays rent now. He keeps the beat for me.'],
      ['I sang to a cloud, and it rained on me.', 'the cloud you sang to', 'It came back for another song! I brought a coat.'],
      ['I walked into a door today. I said sorry to it.', 'the door you walked into', 'We’re good friends now. I walked into it again.'],
    ],
    hear: ['That’s a chorus! Say it again, slowly.', 'Can I put that in a song? I’ll change the names.', 'Oh, that’s lovely. It’s in the key of G.'],
    ask: ['What’s this about {n}? I smell a song!', 'I dreamed a tune about {n} last night.'],
    slow: ['My tummy’s playing the drums down here.', 'I’ve sung the whole menu twice. Quietly.'],
    sorry: 'I didn’t mind. I got two verses out of it!',
    gone: 'I’ll go and sing to my supper instead.',
    mess: 'My hoof’s stuck to the floor. It goes twang!',
  },
  poppy: {
    hour: 0.18,
    hint: ['Have you seen the soil round here, petal? Gorgeous stuff!'],
    tales: [
      ['A mole keeps moving my carrots about!', 'that cheeky mole', 'He sorted them by size! I’ve given him a job.'],
      ['I’m growing a pumpkin for the big show.', 'your giant pumpkin', 'It won! We needed nine people to carry it home.'],
      ['I told my roses a joke, and they opened.', 'your laughing roses', 'They like the old jokes best. So do I, petal.'],
      ['I’ve planted something, and I can’t remember what.', 'that mystery plant', 'It was my trowel. No wonder it never came up!'],
    ],
    hear: ['Bless you, petal, that’s made my morning!', 'Goodness! My spikes stood right up!', 'I shall tell that one to the beans.'],
    ask: ['Now, petal, I must know about {n}.', 'I was digging, and I remembered {n}.'],
    slow: ['I’ve seen seeds sprout quicker, petal.', 'I’m wilting a bit over here.'],
    sorry: 'There you are, petal! I’ve perked right up.',
    gone: 'I’ll pop home and pull up a carrot instead.',
    mess: 'I love soil, petal, but not under the tables.',
  },
  tumble: {
    hour: 0.33,
    hint: ['I’ve walked past many towns. I might slow down here.', 'A gentle hill, and a warm stone. That’s all I need.'],
    tales: [
      ['I set off for the beach on Monday. I’m nearly there.', 'your walk to the beach', 'I arrived! The tide had gone out. Twice.'],
      ['I’m reading a very long book, one page a day.', 'your very long book', 'I reached the middle. The hero has just left the house.'],
      ['A butterfly fell asleep on my nose.', 'the butterfly on your nose', 'I didn’t move until supper. We both slept well.'],
      ['I’m polishing my shell for my birthday.', 'your birthday shell', 'It shone so brightly that a ship said hello.'],
    ],
    hear: ['Take your time. I like the slow bits.', 'Hm. Let me think about that. How wonderful.', 'In all my years, I’ve never heard that.'],
    ask: ['No hurry, but what about {n}?', 'I walked over slowly to ask about {n}.'],
    slow: ['Even I think this is slow. Oh dear.', 'I may take a nap until it comes.'],
    sorry: 'Thank you, friend. There was no need to rush.',
    gone: 'I had better start walking home before dark.',
    mess: 'I’d help you sweep, but it might take till spring.',
  },
  basil: {
    hour: 0.27,
    hint: ['What light you have here! I’ve missed my boat for it.', 'I asked about a house with a north window today.'],
    tales: [
      ['I painted a portrait of a very proud chicken.', 'the proud chicken', 'She wants another one, from her good side.'],
      ['I’ve run out of blue, so I’m painting at sunset.', 'your missing blue', 'I found it! I had been sitting on the tube.'],
      ['I’m making a painting as tiny as a stamp.', 'your tiny painting', 'I sneezed, and now it lives behind the bookcase.'],
      ['The baker’s wall asked me for a mural. I’m sure of it.', 'that mural', 'I painted a door on it. People keep knocking.'],
    ],
    hear: ['Don’t lose that look! I need my pencil!', 'I can see it now, in orange and gold!', 'What a picture! I’d hang it over my bed!'],
    ask: ['I tried to sketch {n} from memory!', 'What colour was it again? I mean {n}.'],
    slow: ['I’ve sketched the whole room. Twice.', 'I’ve started painting food to keep me going.'],
    sorry: 'Ah! You’ve brought the colour back to my cheeks!',
    gone: 'My paint is drying. I must dash, my friend.',
    mess: 'As art, I like it. As a floor, less so.',
  },
  olive: {
    hour: 0.7,
    hint: ['It gets properly dark here! That is so rare.', 'Is that hill over there taken? I’m asking for a telescope.'],
    tales: [
      ['I saw a comet with a crooked tail.', 'your crooked comet', 'It was a kite. I’ve never been so happy to be wrong.'],
      ['I fell asleep in the middle of counting stars.', 'your star count', 'I got to four thousand. Then I had to start again.'],
      ['I wrote a letter to the moon.', 'your letter to the moon', 'No answer yet. But it did look rounder last night.'],
      ['My telescope has a squeak that sounds like a duck.', 'that squeaky telescope', 'Real ducks come to it now. They like Saturn best.'],
    ],
    hear: ['Oh! That woke me right up!', 'Of all the stars, you had to see that one!', 'I’ll write that in my night book.'],
    ask: ['I dreamed about {n} at noon.', 'Before I nod off, tell me about {n}.'],
    slow: ['I think I dozed off. Did my food come?', 'I’ve seen stars rise in less time.'],
    sorry: 'Oh, how kind. I’m wide awake now.',
    gone: 'I’ll go back to bed. Good night. Or good morning.',
    mess: 'There’s a whole galaxy of crumbs down there.',
  },
  burl: {
    hour: 0.14,
    hint: ['One table, eh? Somebody ought to do something about that.'],
    tales: [
      ['I built a chair for a very fussy cat.', 'that fussy cat’s chair', 'She sleeps in the box it came in.'],
      ['I’m carving a spoon as tall as me.', 'your giant spoon', 'It’s done. Now I need a giant soup.'],
      ['I’ve lost my pencil again. I had it a minute ago.', 'your lost pencil', 'It was behind my ear. It’s always behind my ear.'],
    ],
    hear: ['Solid story, that. Well made.', 'Hah! That tickled my sawdust.', 'I’d like to build something about that.'],
    ask: ['I was sanding a table and remembered {n}.', 'Give me the latest on {n}, neighbour.'],
    slow: ['I could have built a kitchen by now.', 'My stomach’s growling, and I’m a bear. Careful.'],
    sorry: 'That’s all right. Good things take time.',
    gone: 'Back to work for me. The glue’s drying.',
    mess: 'Even my workshop gets swept, you know.',
  },
  mabel: {
    hour: 0.36,
    hint: ['Such charming people here, dear, and such holes in their sleeves!'],
    tales: [
      ['I’m sewing trousers for a scarecrow, dear.', 'the scarecrow’s trousers', 'The crows adore him now. He’s quite the gentleman, dear.'],
      ['Somebody ordered a hat with a hat on it.', 'that hat with a hat', 'He wore it to tea. The second hat fell in, dear.'],
      ['I dropped a whole jar of pins in the dark.', 'all those pins', 'I found every one, dear. My slippers found most.'],
    ],
    hear: ['Well, I dropped a stitch at that, dear!', 'How delicious! Do go on, dear.', 'You wear that story very well, dear.'],
    ask: ['Do tell me, dear, about {n}.', 'Any gossip about {n}, dear?'],
    slow: ['I’ve hemmed a napkin while I waited, dear.', 'I’m getting a little thin at the waist, dear.'],
    sorry: 'You’re an angel, dear. All mended.',
    gone: 'I must be off, dear. My iron is still hot.',
    mess: 'Mind the hems, dear! This floor is sticky.',
  },
  nutmeg: {
    hour: 0.45,
    hint: ['So many pets here, and nobody sells a single biscuit for them!'],
    tales: [
      ['A hamster has moved into my coat pocket.', 'your pocket hamster', 'There are six of them now. I need a bigger coat!'],
      ['I’m teaching a parrot to say please.', 'that rude parrot', 'He says please now. Then he shouts for cake!'],
      ['I hid a nut so well that I drew a map.', 'your hidden nut', 'I lost the map. I’ve hidden a second nut, though!'],
    ],
    hear: ['Eee! My tail’s gone all fluffy!', 'The puppies would love that one!', 'Oh, tell me it had a tail! Did it?'],
    ask: ['Ooh! Is there more about {n}?', 'I told all the kittens about {n}!'],
    slow: ['Even my tortoise eats sooner than this!', 'I’ve eaten the acorn I was saving!'],
    sorry: 'Aw, thank you! Who’s a good cook? You are!',
    gone: 'It’s feeding time at the shop! I’ve got to scamper!',
    mess: 'I’ve seen cleaner puppies than this floor!',
  },
  swatch: {
    hour: 0.52,
    hint: ['This whole town is begging for a splash of colour!'],
    tales: [
      ['I painted a fence, and a cow licked it all off.', 'that hungry cow', 'I made her a paint of her own. It’s mostly grass.'],
      ['I’m inventing a colour that nobody has seen.', 'your brand new colour', 'I’ve called it Tuesday. It’s a sort of excited grey.'],
      ['I bumped my head on a cloud this morning.', 'that low cloud', 'I left a pink spot on it. It looks better.'],
    ],
    hear: ['Ha! I felt that all the way up my neck!', 'That story is bright yellow! I love it!', 'I’m going to name a paint after that!'],
    ask: ['I stretched my neck to ask about {n}!', 'I mixed a colour called after {n}!'],
    slow: ['I’ve watched paint dry. It was faster.', 'My neck is long, and it’s hungry all the way down.'],
    sorry: 'You’ve painted a smile right on me!',
    gone: 'I’ve left a pot of paint open. I must gallop!',
    mess: 'So many spots! And I didn’t paint one of them!',
  },
  truffle: {
    hour: 0.5,
    hint: ['Is there anywhere here to buy a friend some chocolates? No?', 'What a friendly town! I bet people have lots of birthdays.'],
    tales: [
      ['I wrapped a bicycle once. Everybody guessed it was a bicycle.', 'the wrapped bicycle', 'I wrapped a football like a bicycle. Now nobody knows anything!'],
      ['I’ve swallowed a gift tag. It said “with love”.', 'that gift tag', 'I still feel all warm inside from that tag!'],
      ['My tail got tied into a bow this morning.', 'your tail bow', 'Somebody tried to buy my tail! I said it’s not wrapped.'],
    ],
    hear: ['Ooh! Tell me again, but slower!', 'That’s so good I want to put a ribbon on it!', 'I knew it! No, I didn’t. Go on!'],
    ask: ['I’ve been dying to hear about {n}!', 'Quick, unwrap the news about {n}!'],
    slow: ['I’ve folded my napkin into nine different presents.', 'Is my food a surprise? I’m very surprised so far.'],
    sorry: 'Best surprise all day! I forgive everybody!',
    gone: 'I’ve got forty bows to tie before supper!',
    mess: 'I’d wrap this floor up and give it back.',
  },
  curtis: {
    hour: 0.62,
    hint: ['Darling, the hair in this town! They need me, clearly.', 'I saw a sweet little corner with perfect mirrors, darling.'],
    tales: [
      ['I gave a hedge a haircut by mistake, darling.', 'that elegant hedge', 'The hedge has booked again, darling. For Thursday.'],
      ['My best comb has run away with a brush.', 'your runaway comb', 'They’re back, darling. With a tiny little comb!'],
      ['I’m planning a wig for a bald seagull.', 'the bald seagull', 'He looks like a film star, darling. He’s unbearable.'],
    ],
    hear: ['Darling, no! And in front of everyone?', 'I gasped, darling. My whole mane gasped!', 'You simply cannot make that up, darling!'],
    ask: ['Darling, I need every detail about {n}!', 'I told three customers about {n}, darling!'],
    slow: ['My curls are dropping, darling. Hurry!', 'I shall faint beautifully in a moment, darling.'],
    sorry: 'Darling, you’re a star. All is forgiven.',
    gone: 'There’s a perm waiting for me, darling. Farewell!',
    mess: 'Darling, my paws are sticking to the floor!',
  },
  penny: {
    hour: 0.4,
    hint: ['Do people here keep their savings under the bed? Goodness!', 'That meadow by the road is lovely. Such a sensible meadow.'],
    tales: [
      ['I found a coin that’s older than my grandmother.', 'your ancient coin', 'It’s framed now. My grandmother is a little jealous.'],
      ['A mouse opened an account with one crumb.', 'the mouse’s account', 'The mouse has a whole biscuit saved up now!'],
      ['I’ve lost the key to my smallest safe.', 'your smallest safe', 'The key was inside the safe. It’s quite safe there.'],
    ],
    hear: ['Remarkable! I shall write that in my ledger.', 'Well, that’s worth more than a coin!', 'How sensible. And how silly. Both at once!'],
    ask: ['I made a note to ask about {n}.', 'Now then, is there any interest in {n}?'],
    slow: ['I’ve counted my buttons four times now.', 'Time is money, and I’m spending rather a lot.'],
    sorry: 'Apology accepted, with interest!',
    gone: 'I must dash. The bank won’t run itself!',
    mess: 'I dropped a coin and the floor kept it!',
  },
};
// People passing through do not have names yet, but they have eyes too: each of these is said once a day at most.
const GRUMBLES = ['Goodness, is there a broom in this place?', 'I’ll just lift my feet, shall I?', 'My chair is stuck to the floor.', 'Did a storm come through here?', 'Somebody left half a lunch on this floor.', 'It smells good, but it looks a bit wild.'];
// Who talks to whom, and what they remember of it. G is kept in the save: { visits, told, open: [{ a, b, i, day }], last }.
const Gossip = {
  fresh: () => ({ visits: {}, told: {}, open: [], last: {} }),
  // a newcomer has been here often enough to think of moving
  ready: (G, id) => !GUESTS[id]?.hint || (G.visits[id] || 0) >= GUESTS[id].hint.length,
  // Both friends can look back at the last exchange. A pair of indices
  // selects the same authored lines, without storing the dialogue in a save.
  // A negative tale number is their later conversation about the first one.
  read(G, id) {
    const m = G.last[id];
    if (!m || !Number.isInteger(m.tale) || !Number.isInteger(m.line)) return null;
    const [a, b] = m.second ? [m.to, id] : [id, m.to];
    if (m.tale < 0) {
      const t = GUESTS[b]?.tales?.[-1 - m.tale], question = GUESTS[a]?.ask?.[m.line];
      if (t && question) return [[a, question.replace('{n}', t[1])], [b, t[2]]];
    } else {
      const t = GUESTS[a]?.tales?.[m.tale], answer = GUESTS[b]?.hear?.[m.line];
      if (t && answer) return [[a, t[0]], [b, answer]];
    }
    return null;
  },
  // Two at neighbouring tables: gives [[who, line], [who, line]], or null when they have talked today already.
  talk(G, x, y, day) {
    const both = (o) => (o.a === x && o.b === y) || (o.a === y && o.b === x);
    if (G.last[x]?.day === day || G.last[y]?.day === day) return null;
    const i = G.open.findIndex((o) => both(o) && o.day < day);
    let first, second, topic, tale, line;
    if (i >= 0) {
      // last time one of them had news: how did it go on?
      const o = G.open.splice(i, 1)[0],
        t = GUESTS[o.a].tales[o.i],
        ask = GUESTS[o.b].ask;
      topic = t[1];
      first = o.b;
      second = o.a;
      tale = -1 - o.i;
      line = (o.day + o.i) % ask.length;
    } else {
      const [a, b] = (G.told[x] || 0) <= (G.told[y] || 0) ? [x, y] : [y, x],
        n = G.told[a] || 0;
      first = a;
      second = b;
      tale = n % GUESTS[a].tales.length;
      line = n % GUESTS[b].hear.length;
      const t = GUESTS[a].tales[tale];
      G.told[a] = n + 1;
      G.open.push({ a, b, i: tale, day });
      if (G.open.length > 40) G.open.shift();
      topic = t[1];
    }
    G.last[first] = { to: second, day, tale, line };
    G.last[second] = { to: first, day, tale, line, second: true };
    return Object.assign(Gossip.read(G, first), { topic });
  },
  // the hour of the day as people say it; the cafe is open from seven in the morning
  hour: (id) => GUESTS[id].hour,
};
