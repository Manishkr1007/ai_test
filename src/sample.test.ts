import { expect } from "chai";
import { add, greet } from "./sample.js";

describe("add", function () {
  it("adds two numbers", function () {
    expect(add(1, 2)).to.equal(3);
  });
  it("handles negatives", function () {
    expect(add(-1, 1)).to.equal(0);
  });
});

describe("greet", function () {
  it("returns greeting with name", function () {
    expect(greet("World")).to.equal("Hello, World!");
  });
  it("trims whitespace", function () {
    expect(greet("  Alice  ")).to.equal("Hello, Alice!");
  });
  it("throws when name is empty", function () {
    expect(() => greet("")).to.throw("Name is required");
  });
});
