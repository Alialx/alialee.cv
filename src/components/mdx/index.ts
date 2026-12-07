// Components available in every .mdx post or project without importing them.
import { Image } from "astro:assets"

import Assumption from "./Assumption.astro"
import Figure from "./Figure.astro"
import Gallery from "./Gallery.astro"
import KeyPoints from "./KeyPoints.astro"
import Limitation from "./Limitation.astro"
import Note from "./Note.astro"
import OpenQuestion from "./OpenQuestion.astro"
import Screenshot from "./Screenshot.astro"
import Video from "./Video.astro"

export const mdxComponents = {
  Assumption,
  Figure,
  Gallery,
  Image,
  KeyPoints,
  Limitation,
  Note,
  OpenQuestion,
  Screenshot,
  Video,
}
