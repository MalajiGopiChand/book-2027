# book-2027

Bethel Kids • Sunday School 2027

Serve the website with `python -m http.server 8000 --directory dist`, then visit http://localhost:8000. The published files are already built.

To rebuild the React and Three.js player, run `npm ci` and `npm run build`. The optional offline video renderer uses Python, Pillow, NumPy, Flite and FFmpeg on Linux.

The full 98-page book is stored in 11 lossless parts for transfer. The reader combines them automatically. To recover the original PDF manually, run `cat dist/book/part* > book.pdf`.
