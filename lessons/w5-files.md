Programs need to **persist** data beyond a single run, and real data comes in files: images, logs, saves. You'll learn to group data with **structs** and to read and write both text and **binary** files.

## structs: your own data types

```c
typedef struct
{
    char *name;
    int age;
    float gpa;
} Student;

Student s;
s.name = "Ana";
s.age = 20;

Student class[30];               // an array of structs
class[0].gpa = 3.8f;

Student *p = &s;
p->age = 21;                     // p->age is shorthand for (*p).age
```

A struct is like a class with only attributes and no methods. In memory its fields sit next to each other (sometimes with padding bytes in between for alignment).

## Text files

```c
#include <stdio.h>

FILE *f = fopen("phonebook.csv", "a");     // modes: "r" read, "w" write (truncates!), "a" append
if (f == NULL)
{
    printf("Could not open file\n");
    return 1;
}
fprintf(f, "%s,%s\n", name, number);
fclose(f);
```

Reading line by line:

```c
char line[256];
FILE *in = fopen("phonebook.csv", "r");
while (fgets(line, sizeof line, in) != NULL)
{
    printf("%s", line);
}
fclose(in);
```

`fgets` never writes more than `sizeof line` bytes, so it's safe from buffer overflow. Never use the old `gets` function, which has no limit at all.

## Binary files: fread and fwrite

Text files store characters. **Binary** files store raw bytes, the same bytes that sit in memory.

```c
#include <stdint.h>

typedef uint8_t BYTE;            // exactly 8 bits, unsigned: 0..255

BYTE buffer[512];
FILE *card = fopen("card.raw", "rb");
while (fread(buffer, sizeof(BYTE), 512, card) == 512)
{
    // process one 512-byte block
}
fclose(card);
```

`fread(where, size_of_each, how_many, file)` returns how many items it actually read. If that's fewer than you asked for, you've reached the end of the file.

## File formats are just agreed byte layouts

How does a program know a file is a JPEG? By its **signature**: the first bytes of every JPEG are:

```text
0xff 0xd8 0xff 0xe?        (the 4th byte's first 4 bits are 1110: e0, e1, … ef)
```

Checking for it in C:

```c
if (buffer[0] == 0xff && buffer[1] == 0xd8 && buffer[2] == 0xff &&
    (buffer[3] & 0xf0) == 0xe0)
{
    // start of a new JPEG
}
```

`& 0xf0` is a **bitwise AND** that keeps only the high 4 bits. That's week 1's binary coming back.

### The Recover exercise strategy

Digital cameras write photos to a memory card in 512-byte **blocks**, one JPEG right after another. To recover deleted photos from a raw card image:

1. Read the card 512 bytes at a time.
2. If a block starts with a JPEG signature: close the current output file (if any) and open a new one named `000.jpg`, `001.jpg`, … (use `sprintf(filename, "%03i.jpg", count)`).
3. If a JPEG file is open, write the block into it.
4. At the end of the file, close everything. Then run Valgrind!

## BMP images (for the Filter project)

A BMP file is: a **header** (structs describing width, height, etc.), followed by rows of **pixels**, each 3 bytes in the order **blue, green, red**. Rows are padded to a multiple of 4 bytes. Filters are loops over a 2-D array of pixel structs:

```c
typedef struct { BYTE rgbtBlue, rgbtGreen, rgbtRed; } RGBTRIPLE;

// grayscale: set each channel to the average of the three
int avg = round((p.rgbtRed + p.rgbtGreen + p.rgbtBlue) / 3.0);
```

For blur, compute each pixel from its neighbours in the **original** image. Make a copy first, otherwise you blur pixels that have already been blurred. That's the same aliasing lesson from week 3, now in C.

:::takeaways
- structs group related fields. `p->x` means `(*p).x`.
- `fopen` may return NULL. Always `fclose`.
- Use `fgets` (bounded), never `gets`.
- `fread`/`fwrite` move raw bytes. File formats are agreed byte layouts with signatures.
:::

## Check yourself

??? What does `fopen("data.txt", "w")` do to an existing data.txt?
Truncates it to empty. Use "a" to append instead.

??? How do you detect the end of a raw file while reading 512-byte blocks?
`fread` returns fewer than 512 items.

??? Why must the blur filter read from a copy of the image?
Otherwise pixels that have already been blurred feed into their neighbours' calculations and distort the result.
