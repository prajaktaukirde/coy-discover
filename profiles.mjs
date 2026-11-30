const rows = [
  ['Mira',24,'Pune','Usually planning a trek or looking for the best dosa in town.','Hiking,Photography,Coffee'],
  ['Arjun',25,'Mumbai','I make elaborate breakfasts and questionable playlists.','Cooking,Live music,Cycling'],
  ['Naina',23,'Bengaluru','Always up for an indie film and a long discussion afterward.','Cinema,Books,Pottery'],
  ['Kabir',26,'Delhi','Weekends are for bookstores, badminton, and street food.','Books,Badminton,Food'],
  ['Anika',24,'Pune','A museum afternoon beats almost anything.','Art,Museums,Coffee'],
  ['Rohan',27,'Hyderabad','Trying to make every recipe in my grandmother’s notebook.','Cooking,Cricket,Travel'],
  ['Isha',25,'Chennai','I collect postcards and love a sunrise by the sea.','Travel,Swimming,Art'],
  ['Dev',24,'Ahmedabad','Teach me your favorite board game and I’ll bring snacks.','Board games,Design,Cooking'],
  ['Tara',26,'Mumbai','A little jazz, a little running, and a lot of good food.','Running,Jazz,Food'],
  ['Vikram',28,'Pune','My ideal weekend involves a hill and a thermos.','Hiking,Camping,Coffee'],
  ['Leena',23,'Delhi','I sketch strangers’ dogs and make friends with their owners.','Dogs,Sketching,Design'],
  ['Neel',25,'Bengaluru','I will happily build a whole evening around a good gig.','Live music,Coffee,Cinema'],
  ['Asha',27,'Kochi','Looking for a partner for slow mornings and fast swims.','Swimming,Books,Travel'],
  ['Sameer',26,'Jaipur','I know a few quiet rooftops for watching the sunset.','Photography,Food,History'],
  ['Diya',24,'Chandigarh','Currently learning salsa and getting very good at laughing at myself.','Dance,Food,Cycling'],
  ['Karan',27,'Chennai','I play guitar and take my filter coffee seriously.','Guitar,Coffee,Running'],
  ['Riya',25,'Hyderabad','If there’s a new bakery in town, I’ve probably tried it.','Baking,Books,Travel'],
  ['Aditya',24,'Pune','Ask me about the time I got lost on a cycling trip.','Cycling,Hiking,Photography'],
  ['Meera',28,'Bengaluru','I host small dinners and grow more basil than I can use.','Cooking,Gardening,Design'],
  ['Rahul',26,'Mumbai','I take my friends to tiny cinemas with surprisingly good popcorn.','Cinema,Cricket,Food'],
  ['Sana',24,'Delhi','I like train journeys, short stories, and really long walks.','Travel,Books,Walking'],
  ['Nikhil',25,'Surat','I’m here for great conversations and terrible karaoke.','Karaoke,Food,Board games'],
  ['Priya',27,'Kolkata','I know where to find a good record and an even better chai.','Music,Photography,Art'],
  ['Aman',28,'Lucknow','I cook to relax and run so I can eat what I cook.','Running,Cooking,Travel'],
  ['Zoya',23,'Mumbai','A ceramics class is my favorite way to end the week.','Pottery,Art,Swimming'],
  ['Ishaan',24,'Bengaluru','I’d rather have a picnic than wait in line for brunch.','Outdoors,Books,Food'],
  ['Kavya',26,'Pune','I love picking a random neighborhood and exploring on foot.','Walking,Photography,Coffee'],
  ['Varun',27,'Delhi','I’m a quiz-night regular with a soft spot for old songs.','Trivia,Music,History'],
  ['Avni',25,'Goa','I can spend a whole morning looking for birds with my camera.','Birding,Photography,Hiking'],
  ['Yash',26,'Nagpur','I’m on a mission to perfect homemade pizza.','Cooking,Board games,Cycling'],
];

const women = new Set(['Mira', 'Naina', 'Anika', 'Isha', 'Tara', 'Leena', 'Asha', 'Diya',
  'Riya', 'Meera', 'Sana', 'Priya', 'Zoya', 'Kavya', 'Avni']);
const photoCounts = { women: 0, men: 0 };

export const profiles = rows.map(([name, age, city, bio, interests], index) => {
  const group = women.has(name) ? 'women' : 'men';
  const photoNumber = (photoCounts[group]++ % 10) + 1;
  return {
    id: index + 1, name, age, city, bio, interests: interests.split(','),
    photo: '/images/' + group + photoNumber + '.jpg',
  };
});
