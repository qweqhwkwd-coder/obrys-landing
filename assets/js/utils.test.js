import { describe, it, expect } from "vitest";
import { formatLevel, validateLead } from "./utils.js";

describe("formatLevel", () => {
  it("renders origin as ±0.00", () => expect(formatLevel(0)).toBe("±0.00"));
  it("renders first level as +03.50", () => expect(formatLevel(1)).toBe("+03.50"));
  it("scales by index", () => expect(formatLevel(2)).toBe("+07.00"));
});

describe("validateLead", () => {
  const ok = { name:"A", email:"a@b.co", projectType:"residential", message:"Hi there" };
  it("accepts valid input", () => expect(validateLead(ok).valid).toBe(true));
  it("rejects empty name", () => expect(validateLead({...ok, name:""}).errors.name).toBeTruthy());
  it("rejects bad email", () => expect(validateLead({...ok, email:"nope"}).errors.email).toBeTruthy());
  it("rejects short message", () => expect(validateLead({...ok, message:"hi"}).errors.message).toBeTruthy());
});
