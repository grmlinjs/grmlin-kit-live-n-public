import { defineModule } from "~grmcore/modules/define"

export default defineModule({
  id: "blog",
  title: "Blog",
  description:
    "Posts from content/blog (MDX), at /blog, prerendered to static HTML.",
})
