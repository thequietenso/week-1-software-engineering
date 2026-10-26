import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is required");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  const genreNames = ["Fantasy", "Science Fiction", "Mystery", "Biography"];
  const genres = await Promise.all(
    genreNames.map((name) =>
      prisma.genre.upsert({
        where: { name },
        update: { slug: name.toLowerCase().replace(/\s+/g, "-") },
        create: { name, slug: name.toLowerCase().replace(/\s+/g, "-") },
      }),
    ),
  );
 
  const sampleBooks = [
    { isbn: "9780547928227", title: "The Hobbit", author: "J.R.R. Tolkien", genre: "Fantasy" },
    { isbn: "9780261103573", title: "The Fellowship of the Ring", author: "J.R.R. Tolkien", genre: "Fantasy" },
    { isbn: "9780553386790", title: "A Game of Thrones", author: "George R.R. Martin", genre: "Fantasy" },
    { isbn: "9780765326355", title: "The Way of Kings", author: "Brandon Sanderson", genre: "Fantasy" },
    { isbn: "9780441172719", title: "Dune", author: "Frank Herbert", genre: "Science Fiction" },
    { isbn: "9780441569595", title: "Neuromancer", author: "William Gibson", genre: "Science Fiction" },
    { isbn: "9780553293357", title: "Foundation", author: "Isaac Asimov", genre: "Science Fiction" },
    { isbn: "9780060850524", title: "Brave New World", author: "Aldous Huxley", genre: "Science Fiction" },
    { isbn: "9780394758282", title: "The Big Sleep", author: "Raymond Chandler", genre: "Mystery" },
    { isbn: "9780062073488", title: "And Then There Were None", author: "Agatha Christie", genre: "Mystery" },
    { isbn: "9780307743657", title: "The Girl with the Dragon Tattoo", author: "Stieg Larsson", genre: "Mystery" },
    { isbn: "9780307277671", title: "The Secret History", author: "Donna Tartt", genre: "Mystery" },
    { isbn: "9780399590504", title: "Educated", author: "Tara Westover", genre: "Biography" },
    { isbn: "9781451648539", title: "Steve Jobs", author: "Walter Isaacson", genre: "Biography" },
    { isbn: "9781524763138", title: "Becoming", author: "Michelle Obama", genre: "Biography" },
  ];
 
  for (const book of sampleBooks) {
    const genre = genres.find((g) => g.name === book.genre);
    if (!genre) {
      throw new Error(`Genre "${book.genre}" not found for book "${book.title}"`);
    }

    await prisma.book.upsert({
      where: { isbn: book.isbn },
      update: {
        title: book.title,
        author: book.author,
        description: `${book.title} by ${book.author}.`,
        totalCopies: 3,
        availableCopies: 3,
        genreId: genre.id,
      },
      create: {
        title: book.title,
        author: book.author,
        isbn: book.isbn,
        description: `${book.title} by ${book.author}.`,
        totalCopies: 3,
        availableCopies: 3,
        genreId: genre.id,
      },
    });
  }
}
 
main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
