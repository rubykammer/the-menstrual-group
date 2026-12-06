import { describe, expect, it } from "vitest";
import { svgMarkup } from "@/lib/svg-markup";

function Dot({ r }: { r: number }) {
  return <circle cx={5} cy={5} r={r} fill="red" />;
}

describe("svgMarkup", () => {
  it("writes elements, kebab-cases attributes and keeps SVG camelCase ones", () => {
    expect(
      svgMarkup(
        <svg viewBox="0 0 10 10" className="art">
          <path d="M0 0" strokeWidth={2} />
        </svg>,
      ),
    ).toBe(
      '<svg viewBox="0 0 10 10" class="art"><path d="M0 0" stroke-width="2"></path></svg>',
    );
  });

  it("expands components and fragments", () => {
    expect(
      svgMarkup(
        <>
          <Dot r={2} />
          {false}
          {null}
        </>,
      ),
    ).toBe('<circle cx="5" cy="5" r="2" fill="red"></circle>');
  });

  it("escapes text and attribute values", () => {
    expect(svgMarkup(<text data-x={'"><script>'}>{"a < b & c"}</text>)).toBe(
      '<text data-x="&quot;&gt;&lt;script&gt;">a &lt; b &amp; c</text>',
    );
  });

  it("drops event handlers and style objects", () => {
    expect(
      svgMarkup(<rect onClick={() => {}} style={{ color: "red" }} width={1} />),
    ).toBe('<rect width="1"></rect>');
  });
});
