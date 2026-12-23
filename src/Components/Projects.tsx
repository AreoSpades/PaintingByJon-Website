// Projects.tsx
// Row of project cards ("Front Porch Restoration", etc.)
// Add or remove projects in siteData.ts. The grid adjusts by itself.

import { projects } from "../siteData";
import Photo from "./Photo";
import SwipeRow from "./SwipeRow";

function Projects() {
  return (
    <section id="projects" className="section section-light">
      <div className="container">
        <h2 className="text-center">Recent Projects</h2>

        <SwipeRow label="project" className="justify-content-center">
          {projects.map((project) => (
            <div key={project.title} className="col-12 col-sm-6 col-lg-4">
              <article className="project-card">
                <Photo src={project.photo} alt={project.title} ratio="1 / 1" />
                <div className="project-card-body">
                  <h3>{project.title}</h3>
                  <p>{project.text}</p>
                </div>
              </article>
            </div>
          ))}
        </SwipeRow>
      </div>
    </section>
  );
}

export default Projects;