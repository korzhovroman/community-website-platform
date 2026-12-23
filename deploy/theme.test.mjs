import test from "node:test";
import assert from "node:assert/strict";
import {defaultTheme,parseTheme,themeCssVariables,validateThemeForPublish} from "../app/theme/model.ts";
test("defaults pass CSS typing, contrast and publish validation",()=>{assert.deepEqual(parseTheme(defaultTheme),defaultTheme);assert.doesNotThrow(()=>validateThemeForPublish(defaultTheme));assert.equal(themeCssVariables(defaultTheme)["--theme-button-background"],defaultTheme.accent);});
test("rejects CSS injection, arbitrary fonts, unknown fields and out-of-range values",()=>{for(const patch of [{accent:"#fff;display:none"},{bodyFont:"url(https://example.invalid)"},{bodyFont:"toString"},{buttonSize:"18"},{sectionSpacing:73},{unknown:"x"},{buttonRadius:-1}])assert.throws(()=>parseTheme({...defaultTheme,...patch}));});
test("keeps inaccessible draft editable but prevents publishing it",()=>{const t=parseTheme({...defaultTheme,text:defaultTheme.background});assert.throws(()=>validateThemeForPublish(t),/kontrast/);});
test("outline and fill yield distinct typed styling",()=>{const t={...defaultTheme,buttonStyle:"outline",accent:"#16342f",buttonSize:20};assert.doesNotThrow(()=>validateThemeForPublish(t));const v=themeCssVariables(t);assert.equal(v["--theme-button-background"],"transparent");assert.equal(v["--theme-accent-text"],t.accent);assert.equal(v["--theme-button-size"],"20px");});
