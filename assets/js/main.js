// OBRYS landing — entry module. Later tasks add imports/behaviour here.
import { initTheme } from "./theme.js";
import { initNav } from "./nav.js";
import { initDatum } from "./datum.js";
import { initReveal } from "./reveal.js";
import { initForm } from "./form.js";
import { initStickyCta } from "./sticky-cta.js";

initTheme();
initNav();
initDatum();
initReveal();
initForm();
initStickyCta();
