# How it's made

Nobody modeled, photographed or recorded anything for this. It's all typed. Here is the short version, with the file to open if you want the long one.

**Shapes.** The spider's body is a tube. A list of points says how wide and how tall it is from face to tail, and the code pulls a skin over them. Legs and hats get the same treatment, just with other lists. [body.js](models/spider/body.js), [shapes.js](lib/shapes.js)

**Fur.** The fur is a picture, painted hair by hair when the page loads. Every dot knows where it sits on the body, so a stripe bends around the belly instead of looking stamped on. [fur.js](models/spider/fur.js), [markings.js](models/spider/markings.js)

**Other textures.** Wood, brass, velvet and knitting are painted the same way: smooth noise, a few colors, then scratches and dirt on top. Clean things looked wrong in this house. [textures.js](lib/textures.js)

**The old console look.** Three tricks. The picture is drawn at half size. Every corner of a shape jumps to the nearest pixel, and that's the wobble. And light only comes in 22 steps, with a pattern of dots hiding where one step ends. [look.js](lib/look.js)

**Walking.** There are no animations to play. The legs work in two teams of four. A foot stays stuck to the floor for about two thirds of a stride, then steps to where it will be needed next. Move the spider any way you like and the feet work out the rest. [walk.js](models/spider/walk.js)

**Sounds.** One second of noise and a handful of plain tones, shaped by filters. A thump is a tone that falls. Silk is a tone that climbs. [kit.js](sounds/kit.js), [effects.js](sounds/effects.js)

**Music.** The songs are written as letters, `D2 . A2 . D2`, and a small band of made-up instruments plays them live. That's why a song can speed up while it plays, and why you can't hear where it starts over. For the party games the chords come first, and the bass line follows from them. [songs.js](music/songs.js), [party.js](music/party.js), [player.js](music/player.js)
