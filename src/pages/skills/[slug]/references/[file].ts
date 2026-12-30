import type { APIRoute, GetStaticPaths } from "astro";
import { skills } from "../../../../data/skills";

export const getStaticPaths: GetStaticPaths = () =>
  skills.flatMap((skill) =>
    skill.references.map((ref) => ({
      params: { slug: skill.slug, file: ref.filename },
      props: { content: ref.content },
    })),
  );

export const GET: APIRoute = ({ props }) =>
  new Response(props.content as string, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
    },
  });
