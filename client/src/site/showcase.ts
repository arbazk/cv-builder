import { accents, sampleCv, templateIds, type Cv, type TemplateId } from "shared";

// A drawing, not a real person. Only pictures of designs use it. It is never saved in a CV.
const SAMPLE_PHOTO = "/sample-photo.jpg";

// The sample CV in one design, with a photo, and a colour that differs from its neighbours.
const showcase = (template: TemplateId): Cv => ({
  ...sampleCv,
  template,
  image: SAMPLE_PHOTO,
  accent: accents[templateIds.indexOf(template) % accents.length],
});

export default showcase;
