'use strict';

import { describe, it } from "mocha";
import { expect } from "chai";
import { byteOffsetToUtf16Offset } from "./offsets";

describe('util.offsets.byteOffsetToUtf16Offset', function () {
    it('should be identity for ASCII text', function () {
        const text = 'It("works", func() {}';
        for (let i = 0; i <= text.length; i++) {
            expect(byteOffsetToUtf16Offset(text, i)).to.equal(i, `offset ${i}`);
        }
    });

    it('should convert byte offsets in Cyrillic text', function () {
        const text = 'Претензия не найдена';
        // 8 Cyrillic chars ("Претензи") = 16 UTF-8 bytes, 8 UTF-16 units.
        expect(byteOffsetToUtf16Offset(text, 16)).to.equal(8);
        // whole string: 20 Cyrillic chars = 40 bytes.
        expect(byteOffsetToUtf16Offset(text, 40)).to.equal(20);
    });

    it('should convert byte offsets around non-ASCII characters', function () {
        const text = 'Entry("претензия не найдена", "claim not found"';
        // Byte offset right after the opening quote of the Cyrillic string.
        const byteAfterQuote = Buffer.byteLength('Entry("', 'utf8');
        expect(byteOffsetToUtf16Offset(text, byteAfterQuote)).to.equal('Entry("'.length);
        // Byte offset after the Cyrillic word "претензия" (9 chars = 18 bytes).
        const byteAfterWord = Buffer.byteLength('Entry("претензия', 'utf8');
        expect(byteOffsetToUtf16Offset(text, byteAfterWord)).to.equal('Entry("претензия'.length);
    });

    it('should handle surrogate pairs (emoji)', function () {
        const text = 'It("🚀 ok"';
        // 🚀 is 4 UTF-8 bytes and 2 UTF-16 units.
        const byteAfterEmoji = Buffer.byteLength('It("🚀', 'utf8');
        expect(byteOffsetToUtf16Offset(text, byteAfterEmoji)).to.equal('It("🚀'.length);
    });

    it('should clamp byte offsets beyond the text length', function () {
        const text = 'It("ok"';
        expect(byteOffsetToUtf16Offset(text, 1000)).to.equal(text.length);
    });
});