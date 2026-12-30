import type { APIRoute, GetStaticPaths } from "astro";
import { skills } from "../../../data/skills";

export const getStaticPaths: GetStaticPaths = () =>
  skills.map((skill) => ({
    params: { slug: skill.slug },
    props: { content: skill.skillMd },
  }));

export const GET: APIRoute = ({ props }) =>
  new Response(props.content as string, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
    },
  });
