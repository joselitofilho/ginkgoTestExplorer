'use strict';

/**
 * Converts a UTF-8 byte offset into a UTF-16 code unit offset within `text`.
 *
 * `ginkgo outline` reports node positions as UTF-8 byte offsets (Go
 * token.Pos from the AST), while `vscode.TextDocument.positionAt()` expects
 * UTF-16 code unit offsets. For non-ASCII characters (e.g. Cyrillic) the two
 * differ: a Cyrillic character takes 2 bytes in UTF-8 but 1 UTF-16 unit, so
 * passing raw byte offsets to positionAt() misplaces decorations and
 * CodeLenses.
 */
export function byteOffsetToUtf16Offset(text: string, byteOffset: number): number {
    let utf16 = 0;
    let utf8 = 0;
    for (const ch of text) {
        if (utf8 >= byteOffset) {
            break;
        }
        utf16 += ch.length;
        const cp = ch.codePointAt(0)!;
        utf8 += cp < 0x80 ? 1 : cp < 0x800 ? 2 : cp < 0x10000 ? 3 : 4;
    }
    return utf16;
}