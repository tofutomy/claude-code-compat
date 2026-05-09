// @bun
// src/config/file-config.ts
import { existsSync as existsSync2, readFileSync } from "fs";
import { join as join3 } from "path";

// node_modules/jsonc-parser/lib/esm/impl/scanner.js
function createScanner(text, ignoreTrivia = false) {
  const len = text.length;
  let pos = 0, value = "", tokenOffset = 0, token = 16, lineNumber = 0, lineStartOffset = 0, tokenLineStartOffset = 0, prevTokenLineStartOffset = 0, scanError = 0;
  function scanHexDigits(count, exact) {
    let digits = 0;
    let value2 = 0;
    while (digits < count || !exact) {
      let ch = text.charCodeAt(pos);
      if (ch >= 48 && ch <= 57) {
        value2 = value2 * 16 + ch - 48;
      } else if (ch >= 65 && ch <= 70) {
        value2 = value2 * 16 + ch - 65 + 10;
      } else if (ch >= 97 && ch <= 102) {
        value2 = value2 * 16 + ch - 97 + 10;
      } else {
        break;
      }
      pos++;
      digits++;
    }
    if (digits < count) {
      value2 = -1;
    }
    return value2;
  }
  function setPosition(newPosition) {
    pos = newPosition;
    value = "";
    tokenOffset = 0;
    token = 16;
    scanError = 0;
  }
  function scanNumber() {
    let start = pos;
    if (text.charCodeAt(pos) === 48) {
      pos++;
    } else {
      pos++;
      while (pos < text.length && isDigit(text.charCodeAt(pos))) {
        pos++;
      }
    }
    if (pos < text.length && text.charCodeAt(pos) === 46) {
      pos++;
      if (pos < text.length && isDigit(text.charCodeAt(pos))) {
        pos++;
        while (pos < text.length && isDigit(text.charCodeAt(pos))) {
          pos++;
        }
      } else {
        scanError = 3;
        return text.substring(start, pos);
      }
    }
    let end = pos;
    if (pos < text.length && (text.charCodeAt(pos) === 69 || text.charCodeAt(pos) === 101)) {
      pos++;
      if (pos < text.length && text.charCodeAt(pos) === 43 || text.charCodeAt(pos) === 45) {
        pos++;
      }
      if (pos < text.length && isDigit(text.charCodeAt(pos))) {
        pos++;
        while (pos < text.length && isDigit(text.charCodeAt(pos))) {
          pos++;
        }
        end = pos;
      } else {
        scanError = 3;
      }
    }
    return text.substring(start, end);
  }
  function scanString() {
    let result = "", start = pos;
    while (true) {
      if (pos >= len) {
        result += text.substring(start, pos);
        scanError = 2;
        break;
      }
      const ch = text.charCodeAt(pos);
      if (ch === 34) {
        result += text.substring(start, pos);
        pos++;
        break;
      }
      if (ch === 92) {
        result += text.substring(start, pos);
        pos++;
        if (pos >= len) {
          scanError = 2;
          break;
        }
        const ch2 = text.charCodeAt(pos++);
        switch (ch2) {
          case 34:
            result += '"';
            break;
          case 92:
            result += "\\";
            break;
          case 47:
            result += "/";
            break;
          case 98:
            result += "\b";
            break;
          case 102:
            result += "\f";
            break;
          case 110:
            result += `
`;
            break;
          case 114:
            result += "\r";
            break;
          case 116:
            result += "\t";
            break;
          case 117:
            const ch3 = scanHexDigits(4, true);
            if (ch3 >= 0) {
              result += String.fromCharCode(ch3);
            } else {
              scanError = 4;
            }
            break;
          default:
            scanError = 5;
        }
        start = pos;
        continue;
      }
      if (ch >= 0 && ch <= 31) {
        if (isLineBreak(ch)) {
          result += text.substring(start, pos);
          scanError = 2;
          break;
        } else {
          scanError = 6;
        }
      }
      pos++;
    }
    return result;
  }
  function scanNext() {
    value = "";
    scanError = 0;
    tokenOffset = pos;
    lineStartOffset = lineNumber;
    prevTokenLineStartOffset = tokenLineStartOffset;
    if (pos >= len) {
      tokenOffset = len;
      return token = 17;
    }
    let code = text.charCodeAt(pos);
    if (isWhiteSpace(code)) {
      do {
        pos++;
        value += String.fromCharCode(code);
        code = text.charCodeAt(pos);
      } while (isWhiteSpace(code));
      return token = 15;
    }
    if (isLineBreak(code)) {
      pos++;
      value += String.fromCharCode(code);
      if (code === 13 && text.charCodeAt(pos) === 10) {
        pos++;
        value += `
`;
      }
      lineNumber++;
      tokenLineStartOffset = pos;
      return token = 14;
    }
    switch (code) {
      case 123:
        pos++;
        return token = 1;
      case 125:
        pos++;
        return token = 2;
      case 91:
        pos++;
        return token = 3;
      case 93:
        pos++;
        return token = 4;
      case 58:
        pos++;
        return token = 6;
      case 44:
        pos++;
        return token = 5;
      case 34:
        pos++;
        value = scanString();
        return token = 10;
      case 47:
        const start = pos - 1;
        if (text.charCodeAt(pos + 1) === 47) {
          pos += 2;
          while (pos < len) {
            if (isLineBreak(text.charCodeAt(pos))) {
              break;
            }
            pos++;
          }
          value = text.substring(start, pos);
          return token = 12;
        }
        if (text.charCodeAt(pos + 1) === 42) {
          pos += 2;
          const safeLength = len - 1;
          let commentClosed = false;
          while (pos < safeLength) {
            const ch = text.charCodeAt(pos);
            if (ch === 42 && text.charCodeAt(pos + 1) === 47) {
              pos += 2;
              commentClosed = true;
              break;
            }
            pos++;
            if (isLineBreak(ch)) {
              if (ch === 13 && text.charCodeAt(pos) === 10) {
                pos++;
              }
              lineNumber++;
              tokenLineStartOffset = pos;
            }
          }
          if (!commentClosed) {
            pos++;
            scanError = 1;
          }
          value = text.substring(start, pos);
          return token = 13;
        }
        value += String.fromCharCode(code);
        pos++;
        return token = 16;
      case 45:
        value += String.fromCharCode(code);
        pos++;
        if (pos === len || !isDigit(text.charCodeAt(pos))) {
          return token = 16;
        }
      case 48:
      case 49:
      case 50:
      case 51:
      case 52:
      case 53:
      case 54:
      case 55:
      case 56:
      case 57:
        value += scanNumber();
        return token = 11;
      default:
        while (pos < len && isUnknownContentCharacter(code)) {
          pos++;
          code = text.charCodeAt(pos);
        }
        if (tokenOffset !== pos) {
          value = text.substring(tokenOffset, pos);
          switch (value) {
            case "true":
              return token = 8;
            case "false":
              return token = 9;
            case "null":
              return token = 7;
          }
          return token = 16;
        }
        value += String.fromCharCode(code);
        pos++;
        return token = 16;
    }
  }
  function isUnknownContentCharacter(code) {
    if (isWhiteSpace(code) || isLineBreak(code)) {
      return false;
    }
    switch (code) {
      case 125:
      case 93:
      case 123:
      case 91:
      case 34:
      case 58:
      case 44:
      case 47:
        return false;
    }
    return true;
  }
  function scanNextNonTrivia() {
    let result;
    do {
      result = scanNext();
    } while (result >= 12 && result <= 15);
    return result;
  }
  return {
    setPosition,
    getPosition: () => pos,
    scan: ignoreTrivia ? scanNextNonTrivia : scanNext,
    getToken: () => token,
    getTokenValue: () => value,
    getTokenOffset: () => tokenOffset,
    getTokenLength: () => pos - tokenOffset,
    getTokenStartLine: () => lineStartOffset,
    getTokenStartCharacter: () => tokenOffset - prevTokenLineStartOffset,
    getTokenError: () => scanError
  };
}
function isWhiteSpace(ch) {
  return ch === 32 || ch === 9;
}
function isLineBreak(ch) {
  return ch === 10 || ch === 13;
}
function isDigit(ch) {
  return ch >= 48 && ch <= 57;
}
var CharacterCodes;
(function(CharacterCodes2) {
  CharacterCodes2[CharacterCodes2["lineFeed"] = 10] = "lineFeed";
  CharacterCodes2[CharacterCodes2["carriageReturn"] = 13] = "carriageReturn";
  CharacterCodes2[CharacterCodes2["space"] = 32] = "space";
  CharacterCodes2[CharacterCodes2["_0"] = 48] = "_0";
  CharacterCodes2[CharacterCodes2["_1"] = 49] = "_1";
  CharacterCodes2[CharacterCodes2["_2"] = 50] = "_2";
  CharacterCodes2[CharacterCodes2["_3"] = 51] = "_3";
  CharacterCodes2[CharacterCodes2["_4"] = 52] = "_4";
  CharacterCodes2[CharacterCodes2["_5"] = 53] = "_5";
  CharacterCodes2[CharacterCodes2["_6"] = 54] = "_6";
  CharacterCodes2[CharacterCodes2["_7"] = 55] = "_7";
  CharacterCodes2[CharacterCodes2["_8"] = 56] = "_8";
  CharacterCodes2[CharacterCodes2["_9"] = 57] = "_9";
  CharacterCodes2[CharacterCodes2["a"] = 97] = "a";
  CharacterCodes2[CharacterCodes2["b"] = 98] = "b";
  CharacterCodes2[CharacterCodes2["c"] = 99] = "c";
  CharacterCodes2[CharacterCodes2["d"] = 100] = "d";
  CharacterCodes2[CharacterCodes2["e"] = 101] = "e";
  CharacterCodes2[CharacterCodes2["f"] = 102] = "f";
  CharacterCodes2[CharacterCodes2["g"] = 103] = "g";
  CharacterCodes2[CharacterCodes2["h"] = 104] = "h";
  CharacterCodes2[CharacterCodes2["i"] = 105] = "i";
  CharacterCodes2[CharacterCodes2["j"] = 106] = "j";
  CharacterCodes2[CharacterCodes2["k"] = 107] = "k";
  CharacterCodes2[CharacterCodes2["l"] = 108] = "l";
  CharacterCodes2[CharacterCodes2["m"] = 109] = "m";
  CharacterCodes2[CharacterCodes2["n"] = 110] = "n";
  CharacterCodes2[CharacterCodes2["o"] = 111] = "o";
  CharacterCodes2[CharacterCodes2["p"] = 112] = "p";
  CharacterCodes2[CharacterCodes2["q"] = 113] = "q";
  CharacterCodes2[CharacterCodes2["r"] = 114] = "r";
  CharacterCodes2[CharacterCodes2["s"] = 115] = "s";
  CharacterCodes2[CharacterCodes2["t"] = 116] = "t";
  CharacterCodes2[CharacterCodes2["u"] = 117] = "u";
  CharacterCodes2[CharacterCodes2["v"] = 118] = "v";
  CharacterCodes2[CharacterCodes2["w"] = 119] = "w";
  CharacterCodes2[CharacterCodes2["x"] = 120] = "x";
  CharacterCodes2[CharacterCodes2["y"] = 121] = "y";
  CharacterCodes2[CharacterCodes2["z"] = 122] = "z";
  CharacterCodes2[CharacterCodes2["A"] = 65] = "A";
  CharacterCodes2[CharacterCodes2["B"] = 66] = "B";
  CharacterCodes2[CharacterCodes2["C"] = 67] = "C";
  CharacterCodes2[CharacterCodes2["D"] = 68] = "D";
  CharacterCodes2[CharacterCodes2["E"] = 69] = "E";
  CharacterCodes2[CharacterCodes2["F"] = 70] = "F";
  CharacterCodes2[CharacterCodes2["G"] = 71] = "G";
  CharacterCodes2[CharacterCodes2["H"] = 72] = "H";
  CharacterCodes2[CharacterCodes2["I"] = 73] = "I";
  CharacterCodes2[CharacterCodes2["J"] = 74] = "J";
  CharacterCodes2[CharacterCodes2["K"] = 75] = "K";
  CharacterCodes2[CharacterCodes2["L"] = 76] = "L";
  CharacterCodes2[CharacterCodes2["M"] = 77] = "M";
  CharacterCodes2[CharacterCodes2["N"] = 78] = "N";
  CharacterCodes2[CharacterCodes2["O"] = 79] = "O";
  CharacterCodes2[CharacterCodes2["P"] = 80] = "P";
  CharacterCodes2[CharacterCodes2["Q"] = 81] = "Q";
  CharacterCodes2[CharacterCodes2["R"] = 82] = "R";
  CharacterCodes2[CharacterCodes2["S"] = 83] = "S";
  CharacterCodes2[CharacterCodes2["T"] = 84] = "T";
  CharacterCodes2[CharacterCodes2["U"] = 85] = "U";
  CharacterCodes2[CharacterCodes2["V"] = 86] = "V";
  CharacterCodes2[CharacterCodes2["W"] = 87] = "W";
  CharacterCodes2[CharacterCodes2["X"] = 88] = "X";
  CharacterCodes2[CharacterCodes2["Y"] = 89] = "Y";
  CharacterCodes2[CharacterCodes2["Z"] = 90] = "Z";
  CharacterCodes2[CharacterCodes2["asterisk"] = 42] = "asterisk";
  CharacterCodes2[CharacterCodes2["backslash"] = 92] = "backslash";
  CharacterCodes2[CharacterCodes2["closeBrace"] = 125] = "closeBrace";
  CharacterCodes2[CharacterCodes2["closeBracket"] = 93] = "closeBracket";
  CharacterCodes2[CharacterCodes2["colon"] = 58] = "colon";
  CharacterCodes2[CharacterCodes2["comma"] = 44] = "comma";
  CharacterCodes2[CharacterCodes2["dot"] = 46] = "dot";
  CharacterCodes2[CharacterCodes2["doubleQuote"] = 34] = "doubleQuote";
  CharacterCodes2[CharacterCodes2["minus"] = 45] = "minus";
  CharacterCodes2[CharacterCodes2["openBrace"] = 123] = "openBrace";
  CharacterCodes2[CharacterCodes2["openBracket"] = 91] = "openBracket";
  CharacterCodes2[CharacterCodes2["plus"] = 43] = "plus";
  CharacterCodes2[CharacterCodes2["slash"] = 47] = "slash";
  CharacterCodes2[CharacterCodes2["formFeed"] = 12] = "formFeed";
  CharacterCodes2[CharacterCodes2["tab"] = 9] = "tab";
})(CharacterCodes || (CharacterCodes = {}));

// node_modules/jsonc-parser/lib/esm/impl/string-intern.js
var cachedSpaces = new Array(20).fill(0).map((_, index) => {
  return " ".repeat(index);
});
var maxCachedValues = 200;
var cachedBreakLinesWithSpaces = {
  " ": {
    "\n": new Array(maxCachedValues).fill(0).map((_, index) => {
      return `
` + " ".repeat(index);
    }),
    "\r": new Array(maxCachedValues).fill(0).map((_, index) => {
      return "\r" + " ".repeat(index);
    }),
    "\r\n": new Array(maxCachedValues).fill(0).map((_, index) => {
      return `\r
` + " ".repeat(index);
    })
  },
  "\t": {
    "\n": new Array(maxCachedValues).fill(0).map((_, index) => {
      return `
` + "\t".repeat(index);
    }),
    "\r": new Array(maxCachedValues).fill(0).map((_, index) => {
      return "\r" + "\t".repeat(index);
    }),
    "\r\n": new Array(maxCachedValues).fill(0).map((_, index) => {
      return `\r
` + "\t".repeat(index);
    })
  }
};

// node_modules/jsonc-parser/lib/esm/impl/parser.js
var ParseOptions;
(function(ParseOptions2) {
  ParseOptions2.DEFAULT = {
    allowTrailingComma: false
  };
})(ParseOptions || (ParseOptions = {}));
function parse(text, errors = [], options = ParseOptions.DEFAULT) {
  let currentProperty = null;
  let currentParent = [];
  const previousParents = [];
  function onValue(value) {
    if (Array.isArray(currentParent)) {
      currentParent.push(value);
    } else if (currentProperty !== null) {
      currentParent[currentProperty] = value;
    }
  }
  const visitor = {
    onObjectBegin: () => {
      const object = {};
      onValue(object);
      previousParents.push(currentParent);
      currentParent = object;
      currentProperty = null;
    },
    onObjectProperty: (name) => {
      currentProperty = name;
    },
    onObjectEnd: () => {
      currentParent = previousParents.pop();
    },
    onArrayBegin: () => {
      const array = [];
      onValue(array);
      previousParents.push(currentParent);
      currentParent = array;
      currentProperty = null;
    },
    onArrayEnd: () => {
      currentParent = previousParents.pop();
    },
    onLiteralValue: onValue,
    onError: (error, offset, length) => {
      errors.push({ error, offset, length });
    }
  };
  visit(text, visitor, options);
  return currentParent[0];
}
function visit(text, visitor, options = ParseOptions.DEFAULT) {
  const _scanner = createScanner(text, false);
  const _jsonPath = [];
  let suppressedCallbacks = 0;
  function toNoArgVisit(visitFunction) {
    return visitFunction ? () => suppressedCallbacks === 0 && visitFunction(_scanner.getTokenOffset(), _scanner.getTokenLength(), _scanner.getTokenStartLine(), _scanner.getTokenStartCharacter()) : () => true;
  }
  function toOneArgVisit(visitFunction) {
    return visitFunction ? (arg) => suppressedCallbacks === 0 && visitFunction(arg, _scanner.getTokenOffset(), _scanner.getTokenLength(), _scanner.getTokenStartLine(), _scanner.getTokenStartCharacter()) : () => true;
  }
  function toOneArgVisitWithPath(visitFunction) {
    return visitFunction ? (arg) => suppressedCallbacks === 0 && visitFunction(arg, _scanner.getTokenOffset(), _scanner.getTokenLength(), _scanner.getTokenStartLine(), _scanner.getTokenStartCharacter(), () => _jsonPath.slice()) : () => true;
  }
  function toBeginVisit(visitFunction) {
    return visitFunction ? () => {
      if (suppressedCallbacks > 0) {
        suppressedCallbacks++;
      } else {
        let cbReturn = visitFunction(_scanner.getTokenOffset(), _scanner.getTokenLength(), _scanner.getTokenStartLine(), _scanner.getTokenStartCharacter(), () => _jsonPath.slice());
        if (cbReturn === false) {
          suppressedCallbacks = 1;
        }
      }
    } : () => true;
  }
  function toEndVisit(visitFunction) {
    return visitFunction ? () => {
      if (suppressedCallbacks > 0) {
        suppressedCallbacks--;
      }
      if (suppressedCallbacks === 0) {
        visitFunction(_scanner.getTokenOffset(), _scanner.getTokenLength(), _scanner.getTokenStartLine(), _scanner.getTokenStartCharacter());
      }
    } : () => true;
  }
  const onObjectBegin = toBeginVisit(visitor.onObjectBegin), onObjectProperty = toOneArgVisitWithPath(visitor.onObjectProperty), onObjectEnd = toEndVisit(visitor.onObjectEnd), onArrayBegin = toBeginVisit(visitor.onArrayBegin), onArrayEnd = toEndVisit(visitor.onArrayEnd), onLiteralValue = toOneArgVisitWithPath(visitor.onLiteralValue), onSeparator = toOneArgVisit(visitor.onSeparator), onComment = toNoArgVisit(visitor.onComment), onError = toOneArgVisit(visitor.onError);
  const disallowComments = options && options.disallowComments;
  const allowTrailingComma = options && options.allowTrailingComma;
  function scanNext() {
    while (true) {
      const token = _scanner.scan();
      switch (_scanner.getTokenError()) {
        case 4:
          handleError(14);
          break;
        case 5:
          handleError(15);
          break;
        case 3:
          handleError(13);
          break;
        case 1:
          if (!disallowComments) {
            handleError(11);
          }
          break;
        case 2:
          handleError(12);
          break;
        case 6:
          handleError(16);
          break;
      }
      switch (token) {
        case 12:
        case 13:
          if (disallowComments) {
            handleError(10);
          } else {
            onComment();
          }
          break;
        case 16:
          handleError(1);
          break;
        case 15:
        case 14:
          break;
        default:
          return token;
      }
    }
  }
  function handleError(error, skipUntilAfter = [], skipUntil = []) {
    onError(error);
    if (skipUntilAfter.length + skipUntil.length > 0) {
      let token = _scanner.getToken();
      while (token !== 17) {
        if (skipUntilAfter.indexOf(token) !== -1) {
          scanNext();
          break;
        } else if (skipUntil.indexOf(token) !== -1) {
          break;
        }
        token = scanNext();
      }
    }
  }
  function parseString(isValue) {
    const value = _scanner.getTokenValue();
    if (isValue) {
      onLiteralValue(value);
    } else {
      onObjectProperty(value);
      _jsonPath.push(value);
    }
    scanNext();
    return true;
  }
  function parseLiteral() {
    switch (_scanner.getToken()) {
      case 11:
        const tokenValue = _scanner.getTokenValue();
        let value = Number(tokenValue);
        if (isNaN(value)) {
          handleError(2);
          value = 0;
        }
        onLiteralValue(value);
        break;
      case 7:
        onLiteralValue(null);
        break;
      case 8:
        onLiteralValue(true);
        break;
      case 9:
        onLiteralValue(false);
        break;
      default:
        return false;
    }
    scanNext();
    return true;
  }
  function parseProperty() {
    if (_scanner.getToken() !== 10) {
      handleError(3, [], [2, 5]);
      return false;
    }
    parseString(false);
    if (_scanner.getToken() === 6) {
      onSeparator(":");
      scanNext();
      if (!parseValue()) {
        handleError(4, [], [2, 5]);
      }
    } else {
      handleError(5, [], [2, 5]);
    }
    _jsonPath.pop();
    return true;
  }
  function parseObject() {
    onObjectBegin();
    scanNext();
    let needsComma = false;
    while (_scanner.getToken() !== 2 && _scanner.getToken() !== 17) {
      if (_scanner.getToken() === 5) {
        if (!needsComma) {
          handleError(4, [], []);
        }
        onSeparator(",");
        scanNext();
        if (_scanner.getToken() === 2 && allowTrailingComma) {
          break;
        }
      } else if (needsComma) {
        handleError(6, [], []);
      }
      if (!parseProperty()) {
        handleError(4, [], [2, 5]);
      }
      needsComma = true;
    }
    onObjectEnd();
    if (_scanner.getToken() !== 2) {
      handleError(7, [2], []);
    } else {
      scanNext();
    }
    return true;
  }
  function parseArray() {
    onArrayBegin();
    scanNext();
    let isFirstElement = true;
    let needsComma = false;
    while (_scanner.getToken() !== 4 && _scanner.getToken() !== 17) {
      if (_scanner.getToken() === 5) {
        if (!needsComma) {
          handleError(4, [], []);
        }
        onSeparator(",");
        scanNext();
        if (_scanner.getToken() === 4 && allowTrailingComma) {
          break;
        }
      } else if (needsComma) {
        handleError(6, [], []);
      }
      if (isFirstElement) {
        _jsonPath.push(0);
        isFirstElement = false;
      } else {
        _jsonPath[_jsonPath.length - 1]++;
      }
      if (!parseValue()) {
        handleError(4, [], [4, 5]);
      }
      needsComma = true;
    }
    onArrayEnd();
    if (!isFirstElement) {
      _jsonPath.pop();
    }
    if (_scanner.getToken() !== 4) {
      handleError(8, [4], []);
    } else {
      scanNext();
    }
    return true;
  }
  function parseValue() {
    switch (_scanner.getToken()) {
      case 3:
        return parseArray();
      case 1:
        return parseObject();
      case 10:
        return parseString(true);
      default:
        return parseLiteral();
    }
  }
  scanNext();
  if (_scanner.getToken() === 17) {
    if (options.allowEmptyContent) {
      return true;
    }
    handleError(4, [], []);
    return false;
  }
  if (!parseValue()) {
    handleError(4, [], []);
    return false;
  }
  if (_scanner.getToken() !== 17) {
    handleError(9, [], []);
  }
  return true;
}

// node_modules/jsonc-parser/lib/esm/main.js
var ScanError;
(function(ScanError2) {
  ScanError2[ScanError2["None"] = 0] = "None";
  ScanError2[ScanError2["UnexpectedEndOfComment"] = 1] = "UnexpectedEndOfComment";
  ScanError2[ScanError2["UnexpectedEndOfString"] = 2] = "UnexpectedEndOfString";
  ScanError2[ScanError2["UnexpectedEndOfNumber"] = 3] = "UnexpectedEndOfNumber";
  ScanError2[ScanError2["InvalidUnicode"] = 4] = "InvalidUnicode";
  ScanError2[ScanError2["InvalidEscapeCharacter"] = 5] = "InvalidEscapeCharacter";
  ScanError2[ScanError2["InvalidCharacter"] = 6] = "InvalidCharacter";
})(ScanError || (ScanError = {}));
var SyntaxKind;
(function(SyntaxKind2) {
  SyntaxKind2[SyntaxKind2["OpenBraceToken"] = 1] = "OpenBraceToken";
  SyntaxKind2[SyntaxKind2["CloseBraceToken"] = 2] = "CloseBraceToken";
  SyntaxKind2[SyntaxKind2["OpenBracketToken"] = 3] = "OpenBracketToken";
  SyntaxKind2[SyntaxKind2["CloseBracketToken"] = 4] = "CloseBracketToken";
  SyntaxKind2[SyntaxKind2["CommaToken"] = 5] = "CommaToken";
  SyntaxKind2[SyntaxKind2["ColonToken"] = 6] = "ColonToken";
  SyntaxKind2[SyntaxKind2["NullKeyword"] = 7] = "NullKeyword";
  SyntaxKind2[SyntaxKind2["TrueKeyword"] = 8] = "TrueKeyword";
  SyntaxKind2[SyntaxKind2["FalseKeyword"] = 9] = "FalseKeyword";
  SyntaxKind2[SyntaxKind2["StringLiteral"] = 10] = "StringLiteral";
  SyntaxKind2[SyntaxKind2["NumericLiteral"] = 11] = "NumericLiteral";
  SyntaxKind2[SyntaxKind2["LineCommentTrivia"] = 12] = "LineCommentTrivia";
  SyntaxKind2[SyntaxKind2["BlockCommentTrivia"] = 13] = "BlockCommentTrivia";
  SyntaxKind2[SyntaxKind2["LineBreakTrivia"] = 14] = "LineBreakTrivia";
  SyntaxKind2[SyntaxKind2["Trivia"] = 15] = "Trivia";
  SyntaxKind2[SyntaxKind2["Unknown"] = 16] = "Unknown";
  SyntaxKind2[SyntaxKind2["EOF"] = 17] = "EOF";
})(SyntaxKind || (SyntaxKind = {}));
var parse2 = parse;
var ParseErrorCode;
(function(ParseErrorCode2) {
  ParseErrorCode2[ParseErrorCode2["InvalidSymbol"] = 1] = "InvalidSymbol";
  ParseErrorCode2[ParseErrorCode2["InvalidNumberFormat"] = 2] = "InvalidNumberFormat";
  ParseErrorCode2[ParseErrorCode2["PropertyNameExpected"] = 3] = "PropertyNameExpected";
  ParseErrorCode2[ParseErrorCode2["ValueExpected"] = 4] = "ValueExpected";
  ParseErrorCode2[ParseErrorCode2["ColonExpected"] = 5] = "ColonExpected";
  ParseErrorCode2[ParseErrorCode2["CommaExpected"] = 6] = "CommaExpected";
  ParseErrorCode2[ParseErrorCode2["CloseBraceExpected"] = 7] = "CloseBraceExpected";
  ParseErrorCode2[ParseErrorCode2["CloseBracketExpected"] = 8] = "CloseBracketExpected";
  ParseErrorCode2[ParseErrorCode2["EndOfFileExpected"] = 9] = "EndOfFileExpected";
  ParseErrorCode2[ParseErrorCode2["InvalidCommentToken"] = 10] = "InvalidCommentToken";
  ParseErrorCode2[ParseErrorCode2["UnexpectedEndOfComment"] = 11] = "UnexpectedEndOfComment";
  ParseErrorCode2[ParseErrorCode2["UnexpectedEndOfString"] = 12] = "UnexpectedEndOfString";
  ParseErrorCode2[ParseErrorCode2["UnexpectedEndOfNumber"] = 13] = "UnexpectedEndOfNumber";
  ParseErrorCode2[ParseErrorCode2["InvalidUnicode"] = 14] = "InvalidUnicode";
  ParseErrorCode2[ParseErrorCode2["InvalidEscapeCharacter"] = 15] = "InvalidEscapeCharacter";
  ParseErrorCode2[ParseErrorCode2["InvalidCharacter"] = 16] = "InvalidCharacter";
})(ParseErrorCode || (ParseErrorCode = {}));
function printParseErrorCode(code) {
  switch (code) {
    case 1:
      return "InvalidSymbol";
    case 2:
      return "InvalidNumberFormat";
    case 3:
      return "PropertyNameExpected";
    case 4:
      return "ValueExpected";
    case 5:
      return "ColonExpected";
    case 6:
      return "CommaExpected";
    case 7:
      return "CloseBraceExpected";
    case 8:
      return "CloseBracketExpected";
    case 9:
      return "EndOfFileExpected";
    case 10:
      return "InvalidCommentToken";
    case 11:
      return "UnexpectedEndOfComment";
    case 12:
      return "UnexpectedEndOfString";
    case 13:
      return "UnexpectedEndOfNumber";
    case 14:
      return "InvalidUnicode";
    case 15:
      return "InvalidEscapeCharacter";
    case 16:
      return "InvalidCharacter";
  }
  return "<unknown ParseErrorCode>";
}

// src/shared/jsonc-parser.ts
function stripBom(content) {
  return content.charCodeAt(0) === 65279 ? content.slice(1) : content;
}
function parseJsoncSafe(content) {
  const errors = [];
  const data = parse2(stripBom(content), errors, {
    allowTrailingComma: true,
    disallowComments: false
  });
  return {
    data: errors.length > 0 ? null : data,
    errors: errors.map((error) => ({
      message: printParseErrorCode(error.error),
      offset: error.offset,
      length: error.length
    }))
  };
}

// src/shared/logger.ts
import { appendFileSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";
var LOG_FILENAME = "claude-code-compat.log";
var logFile = join(tmpdir(), LOG_FILENAME);
var buffer = [];
var flushTimer = null;
var FLUSH_INTERVAL_MS = 500;
var BUFFER_SIZE_LIMIT = 50;
function flush() {
  if (buffer.length === 0) {
    return;
  }
  const data = buffer.join("");
  buffer = [];
  try {
    appendFileSync(logFile, data);
  } catch {}
}
function scheduleFlush() {
  if (flushTimer) {
    return;
  }
  flushTimer = setTimeout(() => {
    flushTimer = null;
    flush();
  }, FLUSH_INTERVAL_MS);
}
function log(message, data) {
  try {
    const timestamp = new Date().toISOString();
    const logEntry = `[${timestamp}] ${message} ${data ? JSON.stringify(data) : ""}
`;
    buffer.push(logEntry);
    if (buffer.length >= BUFFER_SIZE_LIMIT) {
      flush();
      return;
    }
    scheduleFlush();
  } catch {}
}

// src/shared/opencode-config-dir.ts
import { existsSync, realpathSync } from "fs";
import { homedir } from "os";
import { join as join2, resolve, win32 } from "path";
var TAURI_APP_IDENTIFIER = "ai.opencode.desktop";
var TAURI_APP_IDENTIFIER_DEV = "ai.opencode.desktop.dev";
function isDevBuild(version) {
  if (!version) {
    return false;
  }
  return version.includes("-dev") || version.includes(".dev");
}
function getTauriConfigDir(identifier) {
  const platform = process.platform;
  switch (platform) {
    case "darwin":
      return join2(homedir(), "Library", "Application Support", identifier);
    case "win32": {
      const appData = process.env.APPDATA || join2(homedir(), "AppData", "Roaming");
      return win32.join(appData, identifier);
    }
    case "linux":
    default: {
      const xdgConfig = process.env.XDG_CONFIG_HOME || join2(homedir(), ".config");
      return join2(xdgConfig, identifier);
    }
  }
}
function resolveConfigPath(pathValue) {
  const resolvedPath = resolve(pathValue);
  if (!existsSync(resolvedPath)) {
    return resolvedPath;
  }
  try {
    return realpathSync(resolvedPath);
  } catch {
    return resolvedPath;
  }
}
function getCliConfigDir() {
  const envConfigDir = process.env.OPENCODE_CONFIG_DIR?.trim();
  if (envConfigDir) {
    return resolveConfigPath(envConfigDir);
  }
  const xdgConfig = process.env.XDG_CONFIG_HOME || join2(homedir(), ".config");
  return resolveConfigPath(join2(xdgConfig, "opencode"));
}
function getOpenCodeConfigDir(options) {
  const { binary, version, checkExisting = true } = options;
  if (binary === "opencode") {
    return getCliConfigDir();
  }
  const identifier = isDevBuild(version) ? TAURI_APP_IDENTIFIER_DEV : TAURI_APP_IDENTIFIER;
  const tauriDirBase = getTauriConfigDir(identifier);
  const tauriDir = process.platform === "win32" ? win32.isAbsolute(tauriDirBase) ? win32.normalize(tauriDirBase) : win32.resolve(tauriDirBase) : resolveConfigPath(tauriDirBase);
  if (checkExisting) {
    const legacyDir = getCliConfigDir();
    const legacyConfig = join2(legacyDir, "opencode.json");
    const legacyConfigC = join2(legacyDir, "opencode.jsonc");
    if (existsSync(legacyConfig) || existsSync(legacyConfigC)) {
      return legacyDir;
    }
  }
  return tauriDir;
}

// src/config/schema.ts
import { z } from "zod";
var ClaudeCodeCompatConfigSchema = z.object({
  mcp: z.boolean().optional(),
  mcp_override: z.record(z.string(), z.boolean()).optional(),
  commands: z.boolean().optional(),
  skills: z.boolean().optional(),
  agents: z.boolean().optional(),
  hooks: z.boolean().optional(),
  plugins: z.boolean().optional(),
  plugins_override: z.record(z.string(), z.boolean()).optional()
});

// src/config/load-config.ts
function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function parseClaudeCodeCompatConfig(rawConfig, source = "claude-code-compat config") {
  const result = ClaudeCodeCompatConfigSchema.safeParse(rawConfig);
  if (!result.success) {
    log("[config] invalid claude-code-compat config", {
      source,
      issues: result.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message
      }))
    });
    return {};
  }
  return result.data;
}
function getClaudeCodeCompatConfig(rawConfig) {
  if (!isRecord(rawConfig)) {
    return {};
  }
  if (isRecord(rawConfig.claude_code)) {
    return parseClaudeCodeCompatConfig(rawConfig.claude_code, "host config claude_code");
  }
  return parseClaudeCodeCompatConfig(rawConfig, "host config");
}

// src/config/file-config.ts
var CONFIG_BASENAME = "claude-code-compat";
function detectConfigFile(basePath) {
  const jsoncPath = `${basePath}.jsonc`;
  const jsonPath = `${basePath}.json`;
  if (existsSync2(jsoncPath)) {
    return { path: jsoncPath, format: "jsonc" };
  }
  if (existsSync2(jsonPath)) {
    return { path: jsonPath, format: "json" };
  }
  return { path: jsonPath, format: "none" };
}
function readConfigFile(configPath) {
  if (!existsSync2(configPath)) {
    return {};
  }
  try {
    const content = readFileSync(configPath, "utf-8");
    const parseResult = parseJsoncSafe(content);
    if (!parseResult.data) {
      log("[config] failed to parse claude-code-compat config file", {
        path: configPath,
        errors: parseResult.errors
      });
      return {};
    }
    return parseClaudeCodeCompatConfig(parseResult.data, `config file ${configPath}`);
  } catch (error) {
    log("[config] failed to read claude-code-compat config file", {
      path: configPath,
      error
    });
    return {};
  }
}
function getClaudeCodeCompatConfigPaths(directory) {
  const userConfigDir = getOpenCodeConfigDir({ binary: "opencode" });
  return {
    user: detectConfigFile(join3(userConfigDir, CONFIG_BASENAME)),
    project: detectConfigFile(join3(directory, ".opencode", CONFIG_BASENAME))
  };
}
function loadClaudeCodeCompatFileConfig(directory) {
  const configPaths = getClaudeCodeCompatConfigPaths(directory);
  const userConfig = readConfigFile(configPaths.user.path);
  const projectConfig = readConfigFile(configPaths.project.path);
  return {
    ...userConfig,
    ...projectConfig
  };
}

// src/plugin/server.ts
function createClaudeCodeCompatPlugin(args) {
  return async (input, _options) => {
    const fileConfig = loadClaudeCodeCompatFileConfig(input.directory);
    const resolvedConfig = args.resolveConfig?.(input) ?? {};
    const config = getClaudeCodeCompatConfig({
      ...fileConfig,
      ...resolvedConfig
    });
    return args.createHooks(input, config);
  };
}
function createClaudeCodeCompatPluginModule(args) {
  const server = createClaudeCodeCompatPlugin(args);
  return {
    id: args.id ?? "claude-code-compat",
    server
  };
}

// src/loaders/mcp/loader.ts
import { existsSync as existsSync4, readFileSync as readFileSync2 } from "fs";
import { readFile } from "fs/promises";
import { homedir as homedir3 } from "os";
import { join as join6 } from "path";

// src/shared/claude-config-dir.ts
import { homedir as homedir2 } from "os";
import { join as join4 } from "path";
function getClaudeConfigDir() {
  const envConfigDir = process.env.CLAUDE_CONFIG_DIR;
  if (envConfigDir) {
    return envConfigDir;
  }
  return join4(homedir2(), ".claude");
}

// src/shared/contains-path.ts
import { existsSync as existsSync3, realpathSync as realpathSync2 } from "fs";
import {
  basename,
  dirname,
  isAbsolute,
  join as join5,
  normalize,
  relative,
  resolve as resolve2
} from "path";
function findNearestExistingAncestor(resolvedPath) {
  let candidatePath = resolvedPath;
  while (!existsSync3(candidatePath)) {
    const parentPath = dirname(candidatePath);
    if (parentPath === candidatePath) {
      return candidatePath;
    }
    candidatePath = parentPath;
  }
  return candidatePath;
}
function toCanonicalPath(pathToNormalize) {
  const resolvedPath = resolve2(pathToNormalize);
  if (existsSync3(resolvedPath)) {
    try {
      return normalize(realpathSync2.native(resolvedPath));
    } catch {
      return normalize(resolvedPath);
    }
  }
  const nearestExistingAncestor = findNearestExistingAncestor(resolvedPath);
  const canonicalAncestor = existsSync3(nearestExistingAncestor) ? realpathSync2.native(nearestExistingAncestor) : nearestExistingAncestor;
  const relativePathFromAncestor = relative(nearestExistingAncestor, resolvedPath);
  return normalize(join5(canonicalAncestor, relativePathFromAncestor || basename(resolvedPath)));
}
function containsPath(rootPath, candidatePath) {
  const canonicalRootPath = toCanonicalPath(rootPath);
  const canonicalCandidatePath = toCanonicalPath(candidatePath);
  const relativePath = relative(canonicalRootPath, canonicalCandidatePath);
  return relativePath === "" || !relativePath.startsWith("..") && !isAbsolute(relativePath);
}

// src/loaders/mcp/scope-filter.ts
function shouldLoadMcpServer(server, cwd = process.cwd()) {
  if (server.scope !== "local") {
    return true;
  }
  if (!server.projectPath) {
    return false;
  }
  return containsPath(server.projectPath, cwd);
}

// src/loaders/mcp/configure-allowed-env-vars.ts
var BUILTIN_ALLOWED_MCP_ENV_VARS = [
  "PATH",
  "HOME",
  "USER",
  "SHELL",
  "TERM",
  "TMPDIR",
  "TMP",
  "TEMP",
  "PWD",
  "OLDPWD",
  "LANG",
  "LC_ALL",
  "LC_CTYPE",
  "EDITOR",
  "VISUAL",
  "XDG_CONFIG_HOME",
  "XDG_DATA_HOME",
  "XDG_CACHE_HOME",
  "HOSTNAME",
  "LOGNAME",
  "USERPROFILE",
  "APPDATA",
  "LOCALAPPDATA"
];
var SENSITIVE_MCP_ENV_VAR_PATTERN = /KEY|TOKEN|SECRET|PASSWORD|AUTH|CREDENTIAL/i;
var additionalAllowedMcpEnvVars = new Set;
function getAllowedMcpEnvVars() {
  return new Set([...BUILTIN_ALLOWED_MCP_ENV_VARS, ...additionalAllowedMcpEnvVars]);
}
function isSensitiveMcpEnvVar(varName) {
  return SENSITIVE_MCP_ENV_VAR_PATTERN.test(varName);
}
function isAllowedMcpEnvVar(varName) {
  return getAllowedMcpEnvVars().has(varName);
}

// src/loaders/mcp/env-expander.ts
function expandEnvVars(value, options = {}) {
  const { trusted = false } = options;
  return value.replace(/\$\{([^}:]+)(?::-([^}]*))?\}/g, (_, varName, defaultValue) => {
    if (!trusted && !isAllowedMcpEnvVar(varName)) {
      const isSensitive = isSensitiveMcpEnvVar(varName);
      const reason = isSensitive ? "sensitive variable" : "not in allowlist";
      log(`Blocked MCP env var expansion for ${reason} "${varName}"`, {
        varName,
        sensitive: isSensitive
      });
      if (defaultValue !== undefined) {
        return defaultValue;
      }
      return "";
    }
    const envValue = process.env[varName];
    if (envValue !== undefined) {
      return envValue;
    }
    if (defaultValue !== undefined) {
      return defaultValue;
    }
    return "";
  });
}
function expandEnvVarsInObject(obj, options = {}) {
  if (obj == null) {
    return obj;
  }
  if (typeof obj === "string") {
    return expandEnvVars(obj, options);
  }
  if (Array.isArray(obj)) {
    return obj.map((item) => expandEnvVarsInObject(item, options));
  }
  if (typeof obj === "object") {
    const result = {};
    for (const [key, value] of Object.entries(obj)) {
      result[key] = expandEnvVarsInObject(value, options);
    }
    return result;
  }
  return obj;
}

// src/loaders/mcp/transformer.ts
function transformMcpServer(name, server) {
  const expanded = expandEnvVarsInObject(server);
  const serverType = expanded.type ?? "stdio";
  if (serverType === "http" || serverType === "sse") {
    if (!expanded.url) {
      throw new Error(`MCP server "${name}" requires url for type "${serverType}"`);
    }
    const config2 = {
      type: "remote",
      url: expanded.url,
      enabled: true
    };
    if (expanded.headers && Object.keys(expanded.headers).length > 0) {
      config2.headers = expanded.headers;
    }
    if (expanded.oauth && Object.keys(expanded.oauth).length > 0) {
      config2.oauth = expanded.oauth;
    }
    return config2;
  }
  if (!expanded.command) {
    throw new Error(`MCP server "${name}" requires command for stdio type`);
  }
  const commandArray = [expanded.command, ...expanded.args ?? []];
  const config = {
    type: "local",
    command: commandArray,
    enabled: true
  };
  if (expanded.env && Object.keys(expanded.env).length > 0) {
    config.environment = expanded.env;
  }
  return config;
}

// src/loaders/mcp/loader.ts
function getMcpConfigPaths() {
  const claudeConfigDir = getClaudeConfigDir();
  const cwd = process.cwd();
  return [
    { path: join6(homedir3(), ".claude.json"), scope: "user" },
    { path: join6(claudeConfigDir, ".mcp.json"), scope: "user" },
    { path: join6(cwd, ".mcp.json"), scope: "project" },
    { path: join6(cwd, ".claude", ".mcp.json"), scope: "local" }
  ];
}
async function loadMcpConfigFile(filePath) {
  if (!existsSync4(filePath)) {
    return null;
  }
  try {
    const content = await readFile(filePath, "utf-8");
    return JSON.parse(content);
  } catch (error) {
    log(`Failed to load MCP config from ${filePath}`, error);
    return null;
  }
}
function getSystemMcpServerNames() {
  const names = new Set;
  const paths = getMcpConfigPaths();
  const cwd = process.cwd();
  for (const { path } of paths) {
    if (!existsSync4(path)) {
      continue;
    }
    try {
      const content = readFileSync2(path, "utf-8");
      const config = JSON.parse(content);
      if (!config?.mcpServers) {
        continue;
      }
      for (const [name, serverConfig] of Object.entries(config.mcpServers)) {
        if (serverConfig.disabled) {
          names.delete(name);
          continue;
        }
        if (!shouldLoadMcpServer(serverConfig, cwd)) {
          continue;
        }
        names.add(name);
      }
    } catch {
      continue;
    }
  }
  return names;
}
async function loadMcpConfigs(options) {
  const servers = {};
  const loadedServers = [];
  const paths = getMcpConfigPaths();
  const defaultMcpEnabled = options?.defaultMcpEnabled ?? true;
  const mcpOverride = options?.mcpOverride;
  const cwd = process.cwd();
  for (const { path, scope } of paths) {
    const config = await loadMcpConfigFile(path);
    if (!config?.mcpServers) {
      continue;
    }
    for (const [name, serverConfig] of Object.entries(config.mcpServers)) {
      const overrideValue = mcpOverride?.[name];
      const isEnabled = overrideValue ?? defaultMcpEnabled;
      if (!isEnabled) {
        log(`Skipping MCP "${name}" (disabled by default or mcp_override)`, { path });
        continue;
      }
      if (!shouldLoadMcpServer(serverConfig, cwd)) {
        log(`Skipping MCP server "${name}" because local scope does not match cwd`, {
          path,
          projectPath: serverConfig.projectPath,
          cwd
        });
        continue;
      }
      if (serverConfig.disabled && overrideValue !== true) {
        log(`Disabling MCP server "${name}"`, { path });
        delete servers[name];
        const existingIndex = loadedServers.findIndex((server) => server.name === name);
        if (existingIndex !== -1) {
          loadedServers.splice(existingIndex, 1);
          log(`Removed previously loaded MCP server "${name}"`, { path });
        }
        continue;
      }
      try {
        const transformed = transformMcpServer(name, serverConfig);
        servers[name] = transformed;
        const existingIndex = loadedServers.findIndex((server) => server.name === name);
        if (existingIndex !== -1) {
          loadedServers.splice(existingIndex, 1);
        }
        loadedServers.push({ name, scope, config: transformed });
        log(`Loaded MCP server "${name}" from ${scope}`, { path });
      } catch (error) {
        log(`Failed to transform MCP server "${name}"`, error);
      }
    }
  }
  return { servers, loadedServers };
}
// src/loaders/plugins/scope-filter.ts
import { homedir as homedir4 } from "os";
import { join as join7 } from "path";
function expandTilde(inputPath) {
  if (inputPath === "~") {
    return homedir4();
  }
  if (inputPath.startsWith("~/") || inputPath.startsWith("~\\")) {
    return join7(homedir4(), inputPath.slice(2));
  }
  return inputPath;
}
function shouldLoadPluginForCwd(installation, cwd = process.cwd()) {
  if (installation.scope !== "project" && installation.scope !== "local") {
    return true;
  }
  if (!installation.projectPath) {
    return false;
  }
  return containsPath(expandTilde(installation.projectPath), cwd);
}
// src/loaders/plugins/discovery.ts
import { existsSync as existsSync5, readdirSync, readFileSync as readFileSync3 } from "fs";
import { homedir as homedir5 } from "os";
import { basename as basename2, dirname as dirname2, join as join8 } from "path";
import { fileURLToPath } from "url";
function getPluginsBaseDir() {
  if (process.env.CLAUDE_PLUGINS_HOME) {
    return process.env.CLAUDE_PLUGINS_HOME;
  }
  return join8(homedir5(), ".claude", "plugins");
}
function getInstalledPluginsPath(pluginsBaseDir) {
  return join8(pluginsBaseDir ?? getPluginsBaseDir(), "installed_plugins.json");
}
function loadInstalledPlugins(pluginsBaseDir) {
  const dbPath = getInstalledPluginsPath(pluginsBaseDir);
  if (!existsSync5(dbPath)) {
    return null;
  }
  try {
    const content = readFileSync3(dbPath, "utf-8");
    return JSON.parse(content);
  } catch (error) {
    log("Failed to load installed plugins database", error);
    return null;
  }
}
function getClaudeSettingsPath() {
  if (process.env.CLAUDE_SETTINGS_PATH) {
    return process.env.CLAUDE_SETTINGS_PATH;
  }
  return join8(homedir5(), ".claude", "settings.json");
}
function loadClaudeSettings() {
  const settingsPath = getClaudeSettingsPath();
  if (!existsSync5(settingsPath)) {
    return null;
  }
  try {
    const content = readFileSync3(settingsPath, "utf-8");
    return JSON.parse(content);
  } catch (error) {
    log("Failed to load Claude settings", error);
    return null;
  }
}
function findPluginManifestPath(installPath) {
  const candidates = [
    join8(installPath, ".claude-plugin", "plugin.json"),
    join8(installPath, "plugin.json")
  ];
  for (const candidate of candidates) {
    if (existsSync5(candidate)) {
      return candidate;
    }
  }
  return null;
}
function loadPluginManifest(installPath) {
  const manifestPath = findPluginManifestPath(installPath);
  if (!manifestPath) {
    return null;
  }
  try {
    const content = readFileSync3(manifestPath, "utf-8");
    return JSON.parse(content);
  } catch (error) {
    log(`Failed to load plugin manifest from ${manifestPath}`, error);
    return null;
  }
}
function derivePluginNameFromKey(pluginKey) {
  const keyWithoutSource = pluginKey.startsWith("npm:") ? pluginKey.slice(4) : pluginKey;
  let versionSeparator;
  if (keyWithoutSource.startsWith("@")) {
    const scopeEnd = keyWithoutSource.indexOf("/");
    versionSeparator = scopeEnd > 0 ? keyWithoutSource.indexOf("@", scopeEnd) : -1;
  } else {
    versionSeparator = keyWithoutSource.lastIndexOf("@");
  }
  const keyWithoutVersion = versionSeparator > 0 ? keyWithoutSource.slice(0, versionSeparator) : keyWithoutSource;
  if (keyWithoutVersion.startsWith("file://")) {
    try {
      return basename2(fileURLToPath(keyWithoutVersion));
    } catch {
      return basename2(keyWithoutVersion);
    }
  }
  if (keyWithoutVersion.startsWith("@") && keyWithoutVersion.includes("/")) {
    return keyWithoutVersion;
  }
  if (keyWithoutVersion.includes("/") || keyWithoutVersion.includes("\\")) {
    return basename2(keyWithoutVersion);
  }
  return keyWithoutVersion;
}
function isPluginEnabled(pluginKey, settingsEnabledPlugins, overrideEnabledPlugins, defaultEnabled) {
  if (overrideEnabledPlugins && pluginKey in overrideEnabledPlugins) {
    return overrideEnabledPlugins[pluginKey];
  }
  if (settingsEnabledPlugins && pluginKey in settingsEnabledPlugins) {
    return settingsEnabledPlugins[pluginKey];
  }
  return defaultEnabled;
}
function v3EntryToInstallation(entry) {
  return {
    scope: entry.scope,
    installPath: entry.installPath,
    version: entry.version,
    installedAt: entry.lastUpdated,
    lastUpdated: entry.lastUpdated,
    gitCommitSha: entry.gitCommitSha,
    projectPath: entry.projectPath
  };
}
function isValidV3Entry(entry) {
  return entry != null && typeof entry === "object" && typeof entry.name === "string" && typeof entry.marketplace === "string" && typeof entry.installPath === "string";
}
function extractPluginEntries(db) {
  if (Array.isArray(db)) {
    return db.filter(isValidV3Entry).map((entry) => [`${entry.name}@${entry.marketplace}`, v3EntryToInstallation(entry)]);
  }
  if (db.version === 1) {
    return Object.entries(db.plugins).map(([key, installation]) => [key, installation]);
  }
  return Object.entries(db.plugins).map(([key, installations]) => [key, installations[0]]);
}
function readManifestFromPath(manifestPath) {
  try {
    const content = readFileSync3(manifestPath, "utf-8");
    return JSON.parse(content);
  } catch {
    return null;
  }
}
function parseSemverPrefix(name) {
  const match = name.match(/^(\d+)\.(\d+)\.(\d+)/);
  if (!match) {
    return null;
  }
  return [parseInt(match[1], 10), parseInt(match[2], 10), parseInt(match[3], 10)];
}
var SEMVER_SUFFIX_MARKER = /^\d+\.\d+\.\d+[-+]/;
function compareCandidatePriority(a, b) {
  const aIsUnknown = a.name === "unknown";
  const bIsUnknown = b.name === "unknown";
  if (aIsUnknown && !bIsUnknown)
    return 1;
  if (!aIsUnknown && bIsUnknown)
    return -1;
  const aVer = parseSemverPrefix(a.name);
  const bVer = parseSemverPrefix(b.name);
  if (aVer && bVer) {
    if (aVer[0] !== bVer[0])
      return bVer[0] - aVer[0];
    if (aVer[1] !== bVer[1])
      return bVer[1] - aVer[1];
    if (aVer[2] !== bVer[2])
      return bVer[2] - aVer[2];
    const aHasSuffix = SEMVER_SUFFIX_MARKER.test(a.name);
    const bHasSuffix = SEMVER_SUFFIX_MARKER.test(b.name);
    if (!aHasSuffix && bHasSuffix)
      return -1;
    if (aHasSuffix && !bHasSuffix)
      return 1;
    return a.name.localeCompare(b.name);
  }
  if (aVer && !bVer)
    return -1;
  if (!aVer && bVer)
    return 1;
  return a.name.localeCompare(b.name);
}
function resolveActualInstallPath(configuredInstallPath, pluginKey) {
  if (existsSync5(configuredInstallPath)) {
    return configuredInstallPath;
  }
  const parentDir = dirname2(configuredInstallPath);
  if (!existsSync5(parentDir)) {
    return null;
  }
  let entries;
  try {
    entries = readdirSync(parentDir);
  } catch (error) {
    log("Failed to scan plugin parent directory for fallback version", {
      parentDir,
      error
    });
    return null;
  }
  const expectedName = pluginKey ? derivePluginNameFromKey(pluginKey) : null;
  const candidates = entries.map((name) => ({ name, path: join8(parentDir, name) })).filter(({ path }) => {
    const manifestPath = findPluginManifestPath(path);
    if (!manifestPath) {
      return false;
    }
    if (expectedName === null) {
      return true;
    }
    const manifest = readManifestFromPath(manifestPath);
    if (!manifest?.name) {
      return false;
    }
    return manifest.name === expectedName;
  }).sort(compareCandidatePriority);
  return candidates[0]?.path ?? null;
}
function discoverInstalledPlugins(options) {
  const pluginsBaseDir = options?.pluginsHomeOverride ?? getPluginsBaseDir();
  const db = loadInstalledPlugins(pluginsBaseDir);
  const settings = loadClaudeSettings();
  const plugins = [];
  const errors = [];
  if (!db || !Array.isArray(db) && !db.plugins) {
    return { plugins, errors };
  }
  const settingsEnabledPlugins = settings?.enabledPlugins;
  const overrideEnabledPlugins = options?.enabledPluginsOverride;
  const defaultPluginEnabled = options?.defaultPluginEnabled ?? true;
  const pluginManifestLoader = options?.loadPluginManifestOverride ?? loadPluginManifest;
  const cwd = process.cwd();
  for (const [pluginKey, installation] of extractPluginEntries(db)) {
    if (!installation) {
      continue;
    }
    if (!isPluginEnabled(pluginKey, settingsEnabledPlugins, overrideEnabledPlugins, defaultPluginEnabled)) {
      log(`Plugin disabled: ${pluginKey}`);
      continue;
    }
    if (!shouldLoadPluginForCwd(installation, cwd)) {
      log(`Skipping ${installation.scope}-scoped plugin outside current cwd: ${pluginKey}`, {
        projectPath: installation.projectPath,
        cwd
      });
      continue;
    }
    const { installPath: configuredInstallPath, scope, version } = installation;
    const installPath = resolveActualInstallPath(configuredInstallPath, pluginKey);
    if (!installPath) {
      errors.push({
        pluginKey,
        installPath: configuredInstallPath,
        error: "Plugin installation path does not exist"
      });
      continue;
    }
    if (installPath !== configuredInstallPath) {
      log(`Recovered plugin install path for ${pluginKey}`, {
        configured: configuredInstallPath,
        resolved: installPath
      });
    }
    const manifest = pluginManifestLoader(installPath);
    const pluginName = manifest?.name || derivePluginNameFromKey(pluginKey);
    const installationVersionTrim = typeof version === "string" ? version.trim() : "";
    const installationVersion = installationVersionTrim !== "" && installationVersionTrim !== "unknown" ? version : null;
    const manifestVersionTrim = typeof manifest?.version === "string" ? manifest.version.trim() : "";
    const manifestVersion = manifestVersionTrim !== "" ? manifest?.version : null;
    const rawVersion = installationVersionTrim !== "" ? version : null;
    const resolvedVersion = installationVersion ?? manifestVersion ?? rawVersion ?? "unknown";
    const loadedPlugin = {
      name: pluginName,
      version: resolvedVersion,
      scope,
      installPath,
      pluginKey,
      manifest: manifest ?? undefined
    };
    if (existsSync5(join8(installPath, "commands"))) {
      loadedPlugin.commandsDir = join8(installPath, "commands");
    }
    if (existsSync5(join8(installPath, "agents"))) {
      loadedPlugin.agentsDir = join8(installPath, "agents");
    }
    if (existsSync5(join8(installPath, "skills"))) {
      loadedPlugin.skillsDir = join8(installPath, "skills");
    }
    const hooksPath = join8(installPath, "hooks", "hooks.json");
    if (existsSync5(hooksPath)) {
      loadedPlugin.hooksPath = hooksPath;
    }
    const mcpPath = join8(installPath, ".mcp.json");
    if (existsSync5(mcpPath)) {
      loadedPlugin.mcpPath = mcpPath;
    }
    plugins.push(loadedPlugin);
    log(`Discovered plugin: ${pluginName}@${version} (${scope})`, {
      installPath,
      hasManifest: !!manifest
    });
  }
  return { plugins, errors };
}
// src/loaders/plugins/command-loader.ts
import { existsSync as existsSync6, readdirSync as readdirSync2, readFileSync as readFileSync4 } from "fs";
import { basename as basename3, join as join9 } from "path";

// src/shared/file-utils.ts
import { lstatSync, realpathSync as realpathSync3 } from "fs";
function normalizeDarwinRealpath(filePath) {
  return filePath.startsWith("/private/var/") ? filePath.slice("/private".length) : filePath;
}
function isMarkdownFile(entry) {
  return !entry.name.startsWith(".") && entry.name.endsWith(".md") && entry.isFile();
}
function resolveSymlink(filePath) {
  try {
    return normalizeDarwinRealpath(realpathSync3(filePath));
  } catch {
    return filePath;
  }
}

// node_modules/js-yaml/dist/js-yaml.mjs
/*! js-yaml 4.1.1 https://github.com/nodeca/js-yaml @license MIT */
function isNothing(subject) {
  return typeof subject === "undefined" || subject === null;
}
function isObject(subject) {
  return typeof subject === "object" && subject !== null;
}
function toArray(sequence) {
  if (Array.isArray(sequence))
    return sequence;
  else if (isNothing(sequence))
    return [];
  return [sequence];
}
function extend(target, source) {
  var index, length, key, sourceKeys;
  if (source) {
    sourceKeys = Object.keys(source);
    for (index = 0, length = sourceKeys.length;index < length; index += 1) {
      key = sourceKeys[index];
      target[key] = source[key];
    }
  }
  return target;
}
function repeat(string, count) {
  var result = "", cycle;
  for (cycle = 0;cycle < count; cycle += 1) {
    result += string;
  }
  return result;
}
function isNegativeZero(number) {
  return number === 0 && Number.NEGATIVE_INFINITY === 1 / number;
}
var isNothing_1 = isNothing;
var isObject_1 = isObject;
var toArray_1 = toArray;
var repeat_1 = repeat;
var isNegativeZero_1 = isNegativeZero;
var extend_1 = extend;
var common = {
  isNothing: isNothing_1,
  isObject: isObject_1,
  toArray: toArray_1,
  repeat: repeat_1,
  isNegativeZero: isNegativeZero_1,
  extend: extend_1
};
function formatError(exception, compact) {
  var where = "", message = exception.reason || "(unknown reason)";
  if (!exception.mark)
    return message;
  if (exception.mark.name) {
    where += 'in "' + exception.mark.name + '" ';
  }
  where += "(" + (exception.mark.line + 1) + ":" + (exception.mark.column + 1) + ")";
  if (!compact && exception.mark.snippet) {
    where += `

` + exception.mark.snippet;
  }
  return message + " " + where;
}
function YAMLException$1(reason, mark) {
  Error.call(this);
  this.name = "YAMLException";
  this.reason = reason;
  this.mark = mark;
  this.message = formatError(this, false);
  if (Error.captureStackTrace) {
    Error.captureStackTrace(this, this.constructor);
  } else {
    this.stack = new Error().stack || "";
  }
}
YAMLException$1.prototype = Object.create(Error.prototype);
YAMLException$1.prototype.constructor = YAMLException$1;
YAMLException$1.prototype.toString = function toString(compact) {
  return this.name + ": " + formatError(this, compact);
};
var exception = YAMLException$1;
function getLine(buffer2, lineStart, lineEnd, position, maxLineLength) {
  var head = "";
  var tail = "";
  var maxHalfLength = Math.floor(maxLineLength / 2) - 1;
  if (position - lineStart > maxHalfLength) {
    head = " ... ";
    lineStart = position - maxHalfLength + head.length;
  }
  if (lineEnd - position > maxHalfLength) {
    tail = " ...";
    lineEnd = position + maxHalfLength - tail.length;
  }
  return {
    str: head + buffer2.slice(lineStart, lineEnd).replace(/\t/g, "\u2192") + tail,
    pos: position - lineStart + head.length
  };
}
function padStart(string, max) {
  return common.repeat(" ", max - string.length) + string;
}
function makeSnippet(mark, options) {
  options = Object.create(options || null);
  if (!mark.buffer)
    return null;
  if (!options.maxLength)
    options.maxLength = 79;
  if (typeof options.indent !== "number")
    options.indent = 1;
  if (typeof options.linesBefore !== "number")
    options.linesBefore = 3;
  if (typeof options.linesAfter !== "number")
    options.linesAfter = 2;
  var re = /\r?\n|\r|\0/g;
  var lineStarts = [0];
  var lineEnds = [];
  var match;
  var foundLineNo = -1;
  while (match = re.exec(mark.buffer)) {
    lineEnds.push(match.index);
    lineStarts.push(match.index + match[0].length);
    if (mark.position <= match.index && foundLineNo < 0) {
      foundLineNo = lineStarts.length - 2;
    }
  }
  if (foundLineNo < 0)
    foundLineNo = lineStarts.length - 1;
  var result = "", i, line;
  var lineNoLength = Math.min(mark.line + options.linesAfter, lineEnds.length).toString().length;
  var maxLineLength = options.maxLength - (options.indent + lineNoLength + 3);
  for (i = 1;i <= options.linesBefore; i++) {
    if (foundLineNo - i < 0)
      break;
    line = getLine(mark.buffer, lineStarts[foundLineNo - i], lineEnds[foundLineNo - i], mark.position - (lineStarts[foundLineNo] - lineStarts[foundLineNo - i]), maxLineLength);
    result = common.repeat(" ", options.indent) + padStart((mark.line - i + 1).toString(), lineNoLength) + " | " + line.str + `
` + result;
  }
  line = getLine(mark.buffer, lineStarts[foundLineNo], lineEnds[foundLineNo], mark.position, maxLineLength);
  result += common.repeat(" ", options.indent) + padStart((mark.line + 1).toString(), lineNoLength) + " | " + line.str + `
`;
  result += common.repeat("-", options.indent + lineNoLength + 3 + line.pos) + "^" + `
`;
  for (i = 1;i <= options.linesAfter; i++) {
    if (foundLineNo + i >= lineEnds.length)
      break;
    line = getLine(mark.buffer, lineStarts[foundLineNo + i], lineEnds[foundLineNo + i], mark.position - (lineStarts[foundLineNo] - lineStarts[foundLineNo + i]), maxLineLength);
    result += common.repeat(" ", options.indent) + padStart((mark.line + i + 1).toString(), lineNoLength) + " | " + line.str + `
`;
  }
  return result.replace(/\n$/, "");
}
var snippet = makeSnippet;
var TYPE_CONSTRUCTOR_OPTIONS = [
  "kind",
  "multi",
  "resolve",
  "construct",
  "instanceOf",
  "predicate",
  "represent",
  "representName",
  "defaultStyle",
  "styleAliases"
];
var YAML_NODE_KINDS = [
  "scalar",
  "sequence",
  "mapping"
];
function compileStyleAliases(map) {
  var result = {};
  if (map !== null) {
    Object.keys(map).forEach(function(style) {
      map[style].forEach(function(alias) {
        result[String(alias)] = style;
      });
    });
  }
  return result;
}
function Type$1(tag, options) {
  options = options || {};
  Object.keys(options).forEach(function(name) {
    if (TYPE_CONSTRUCTOR_OPTIONS.indexOf(name) === -1) {
      throw new exception('Unknown option "' + name + '" is met in definition of "' + tag + '" YAML type.');
    }
  });
  this.options = options;
  this.tag = tag;
  this.kind = options["kind"] || null;
  this.resolve = options["resolve"] || function() {
    return true;
  };
  this.construct = options["construct"] || function(data) {
    return data;
  };
  this.instanceOf = options["instanceOf"] || null;
  this.predicate = options["predicate"] || null;
  this.represent = options["represent"] || null;
  this.representName = options["representName"] || null;
  this.defaultStyle = options["defaultStyle"] || null;
  this.multi = options["multi"] || false;
  this.styleAliases = compileStyleAliases(options["styleAliases"] || null);
  if (YAML_NODE_KINDS.indexOf(this.kind) === -1) {
    throw new exception('Unknown kind "' + this.kind + '" is specified for "' + tag + '" YAML type.');
  }
}
var type = Type$1;
function compileList(schema, name) {
  var result = [];
  schema[name].forEach(function(currentType) {
    var newIndex = result.length;
    result.forEach(function(previousType, previousIndex) {
      if (previousType.tag === currentType.tag && previousType.kind === currentType.kind && previousType.multi === currentType.multi) {
        newIndex = previousIndex;
      }
    });
    result[newIndex] = currentType;
  });
  return result;
}
function compileMap() {
  var result = {
    scalar: {},
    sequence: {},
    mapping: {},
    fallback: {},
    multi: {
      scalar: [],
      sequence: [],
      mapping: [],
      fallback: []
    }
  }, index, length;
  function collectType(type2) {
    if (type2.multi) {
      result.multi[type2.kind].push(type2);
      result.multi["fallback"].push(type2);
    } else {
      result[type2.kind][type2.tag] = result["fallback"][type2.tag] = type2;
    }
  }
  for (index = 0, length = arguments.length;index < length; index += 1) {
    arguments[index].forEach(collectType);
  }
  return result;
}
function Schema$1(definition) {
  return this.extend(definition);
}
Schema$1.prototype.extend = function extend2(definition) {
  var implicit = [];
  var explicit = [];
  if (definition instanceof type) {
    explicit.push(definition);
  } else if (Array.isArray(definition)) {
    explicit = explicit.concat(definition);
  } else if (definition && (Array.isArray(definition.implicit) || Array.isArray(definition.explicit))) {
    if (definition.implicit)
      implicit = implicit.concat(definition.implicit);
    if (definition.explicit)
      explicit = explicit.concat(definition.explicit);
  } else {
    throw new exception("Schema.extend argument should be a Type, [ Type ], " + "or a schema definition ({ implicit: [...], explicit: [...] })");
  }
  implicit.forEach(function(type$1) {
    if (!(type$1 instanceof type)) {
      throw new exception("Specified list of YAML types (or a single Type object) contains a non-Type object.");
    }
    if (type$1.loadKind && type$1.loadKind !== "scalar") {
      throw new exception("There is a non-scalar type in the implicit list of a schema. Implicit resolving of such types is not supported.");
    }
    if (type$1.multi) {
      throw new exception("There is a multi type in the implicit list of a schema. Multi tags can only be listed as explicit.");
    }
  });
  explicit.forEach(function(type$1) {
    if (!(type$1 instanceof type)) {
      throw new exception("Specified list of YAML types (or a single Type object) contains a non-Type object.");
    }
  });
  var result = Object.create(Schema$1.prototype);
  result.implicit = (this.implicit || []).concat(implicit);
  result.explicit = (this.explicit || []).concat(explicit);
  result.compiledImplicit = compileList(result, "implicit");
  result.compiledExplicit = compileList(result, "explicit");
  result.compiledTypeMap = compileMap(result.compiledImplicit, result.compiledExplicit);
  return result;
};
var schema = Schema$1;
var str = new type("tag:yaml.org,2002:str", {
  kind: "scalar",
  construct: function(data) {
    return data !== null ? data : "";
  }
});
var seq = new type("tag:yaml.org,2002:seq", {
  kind: "sequence",
  construct: function(data) {
    return data !== null ? data : [];
  }
});
var map = new type("tag:yaml.org,2002:map", {
  kind: "mapping",
  construct: function(data) {
    return data !== null ? data : {};
  }
});
var failsafe = new schema({
  explicit: [
    str,
    seq,
    map
  ]
});
function resolveYamlNull(data) {
  if (data === null)
    return true;
  var max = data.length;
  return max === 1 && data === "~" || max === 4 && (data === "null" || data === "Null" || data === "NULL");
}
function constructYamlNull() {
  return null;
}
function isNull(object) {
  return object === null;
}
var _null = new type("tag:yaml.org,2002:null", {
  kind: "scalar",
  resolve: resolveYamlNull,
  construct: constructYamlNull,
  predicate: isNull,
  represent: {
    canonical: function() {
      return "~";
    },
    lowercase: function() {
      return "null";
    },
    uppercase: function() {
      return "NULL";
    },
    camelcase: function() {
      return "Null";
    },
    empty: function() {
      return "";
    }
  },
  defaultStyle: "lowercase"
});
function resolveYamlBoolean(data) {
  if (data === null)
    return false;
  var max = data.length;
  return max === 4 && (data === "true" || data === "True" || data === "TRUE") || max === 5 && (data === "false" || data === "False" || data === "FALSE");
}
function constructYamlBoolean(data) {
  return data === "true" || data === "True" || data === "TRUE";
}
function isBoolean(object) {
  return Object.prototype.toString.call(object) === "[object Boolean]";
}
var bool = new type("tag:yaml.org,2002:bool", {
  kind: "scalar",
  resolve: resolveYamlBoolean,
  construct: constructYamlBoolean,
  predicate: isBoolean,
  represent: {
    lowercase: function(object) {
      return object ? "true" : "false";
    },
    uppercase: function(object) {
      return object ? "TRUE" : "FALSE";
    },
    camelcase: function(object) {
      return object ? "True" : "False";
    }
  },
  defaultStyle: "lowercase"
});
function isHexCode(c) {
  return 48 <= c && c <= 57 || 65 <= c && c <= 70 || 97 <= c && c <= 102;
}
function isOctCode(c) {
  return 48 <= c && c <= 55;
}
function isDecCode(c) {
  return 48 <= c && c <= 57;
}
function resolveYamlInteger(data) {
  if (data === null)
    return false;
  var max = data.length, index = 0, hasDigits = false, ch;
  if (!max)
    return false;
  ch = data[index];
  if (ch === "-" || ch === "+") {
    ch = data[++index];
  }
  if (ch === "0") {
    if (index + 1 === max)
      return true;
    ch = data[++index];
    if (ch === "b") {
      index++;
      for (;index < max; index++) {
        ch = data[index];
        if (ch === "_")
          continue;
        if (ch !== "0" && ch !== "1")
          return false;
        hasDigits = true;
      }
      return hasDigits && ch !== "_";
    }
    if (ch === "x") {
      index++;
      for (;index < max; index++) {
        ch = data[index];
        if (ch === "_")
          continue;
        if (!isHexCode(data.charCodeAt(index)))
          return false;
        hasDigits = true;
      }
      return hasDigits && ch !== "_";
    }
    if (ch === "o") {
      index++;
      for (;index < max; index++) {
        ch = data[index];
        if (ch === "_")
          continue;
        if (!isOctCode(data.charCodeAt(index)))
          return false;
        hasDigits = true;
      }
      return hasDigits && ch !== "_";
    }
  }
  if (ch === "_")
    return false;
  for (;index < max; index++) {
    ch = data[index];
    if (ch === "_")
      continue;
    if (!isDecCode(data.charCodeAt(index))) {
      return false;
    }
    hasDigits = true;
  }
  if (!hasDigits || ch === "_")
    return false;
  return true;
}
function constructYamlInteger(data) {
  var value = data, sign = 1, ch;
  if (value.indexOf("_") !== -1) {
    value = value.replace(/_/g, "");
  }
  ch = value[0];
  if (ch === "-" || ch === "+") {
    if (ch === "-")
      sign = -1;
    value = value.slice(1);
    ch = value[0];
  }
  if (value === "0")
    return 0;
  if (ch === "0") {
    if (value[1] === "b")
      return sign * parseInt(value.slice(2), 2);
    if (value[1] === "x")
      return sign * parseInt(value.slice(2), 16);
    if (value[1] === "o")
      return sign * parseInt(value.slice(2), 8);
  }
  return sign * parseInt(value, 10);
}
function isInteger(object) {
  return Object.prototype.toString.call(object) === "[object Number]" && (object % 1 === 0 && !common.isNegativeZero(object));
}
var int = new type("tag:yaml.org,2002:int", {
  kind: "scalar",
  resolve: resolveYamlInteger,
  construct: constructYamlInteger,
  predicate: isInteger,
  represent: {
    binary: function(obj) {
      return obj >= 0 ? "0b" + obj.toString(2) : "-0b" + obj.toString(2).slice(1);
    },
    octal: function(obj) {
      return obj >= 0 ? "0o" + obj.toString(8) : "-0o" + obj.toString(8).slice(1);
    },
    decimal: function(obj) {
      return obj.toString(10);
    },
    hexadecimal: function(obj) {
      return obj >= 0 ? "0x" + obj.toString(16).toUpperCase() : "-0x" + obj.toString(16).toUpperCase().slice(1);
    }
  },
  defaultStyle: "decimal",
  styleAliases: {
    binary: [2, "bin"],
    octal: [8, "oct"],
    decimal: [10, "dec"],
    hexadecimal: [16, "hex"]
  }
});
var YAML_FLOAT_PATTERN = new RegExp("^(?:[-+]?(?:[0-9][0-9_]*)(?:\\.[0-9_]*)?(?:[eE][-+]?[0-9]+)?" + "|\\.[0-9_]+(?:[eE][-+]?[0-9]+)?" + "|[-+]?\\.(?:inf|Inf|INF)" + "|\\.(?:nan|NaN|NAN))$");
function resolveYamlFloat(data) {
  if (data === null)
    return false;
  if (!YAML_FLOAT_PATTERN.test(data) || data[data.length - 1] === "_") {
    return false;
  }
  return true;
}
function constructYamlFloat(data) {
  var value, sign;
  value = data.replace(/_/g, "").toLowerCase();
  sign = value[0] === "-" ? -1 : 1;
  if ("+-".indexOf(value[0]) >= 0) {
    value = value.slice(1);
  }
  if (value === ".inf") {
    return sign === 1 ? Number.POSITIVE_INFINITY : Number.NEGATIVE_INFINITY;
  } else if (value === ".nan") {
    return NaN;
  }
  return sign * parseFloat(value, 10);
}
var SCIENTIFIC_WITHOUT_DOT = /^[-+]?[0-9]+e/;
function representYamlFloat(object, style) {
  var res;
  if (isNaN(object)) {
    switch (style) {
      case "lowercase":
        return ".nan";
      case "uppercase":
        return ".NAN";
      case "camelcase":
        return ".NaN";
    }
  } else if (Number.POSITIVE_INFINITY === object) {
    switch (style) {
      case "lowercase":
        return ".inf";
      case "uppercase":
        return ".INF";
      case "camelcase":
        return ".Inf";
    }
  } else if (Number.NEGATIVE_INFINITY === object) {
    switch (style) {
      case "lowercase":
        return "-.inf";
      case "uppercase":
        return "-.INF";
      case "camelcase":
        return "-.Inf";
    }
  } else if (common.isNegativeZero(object)) {
    return "-0.0";
  }
  res = object.toString(10);
  return SCIENTIFIC_WITHOUT_DOT.test(res) ? res.replace("e", ".e") : res;
}
function isFloat(object) {
  return Object.prototype.toString.call(object) === "[object Number]" && (object % 1 !== 0 || common.isNegativeZero(object));
}
var float = new type("tag:yaml.org,2002:float", {
  kind: "scalar",
  resolve: resolveYamlFloat,
  construct: constructYamlFloat,
  predicate: isFloat,
  represent: representYamlFloat,
  defaultStyle: "lowercase"
});
var json = failsafe.extend({
  implicit: [
    _null,
    bool,
    int,
    float
  ]
});
var core = json;
var YAML_DATE_REGEXP = new RegExp("^([0-9][0-9][0-9][0-9])" + "-([0-9][0-9])" + "-([0-9][0-9])$");
var YAML_TIMESTAMP_REGEXP = new RegExp("^([0-9][0-9][0-9][0-9])" + "-([0-9][0-9]?)" + "-([0-9][0-9]?)" + "(?:[Tt]|[ \\t]+)" + "([0-9][0-9]?)" + ":([0-9][0-9])" + ":([0-9][0-9])" + "(?:\\.([0-9]*))?" + "(?:[ \\t]*(Z|([-+])([0-9][0-9]?)" + "(?::([0-9][0-9]))?))?$");
function resolveYamlTimestamp(data) {
  if (data === null)
    return false;
  if (YAML_DATE_REGEXP.exec(data) !== null)
    return true;
  if (YAML_TIMESTAMP_REGEXP.exec(data) !== null)
    return true;
  return false;
}
function constructYamlTimestamp(data) {
  var match, year, month, day, hour, minute, second, fraction = 0, delta = null, tz_hour, tz_minute, date;
  match = YAML_DATE_REGEXP.exec(data);
  if (match === null)
    match = YAML_TIMESTAMP_REGEXP.exec(data);
  if (match === null)
    throw new Error("Date resolve error");
  year = +match[1];
  month = +match[2] - 1;
  day = +match[3];
  if (!match[4]) {
    return new Date(Date.UTC(year, month, day));
  }
  hour = +match[4];
  minute = +match[5];
  second = +match[6];
  if (match[7]) {
    fraction = match[7].slice(0, 3);
    while (fraction.length < 3) {
      fraction += "0";
    }
    fraction = +fraction;
  }
  if (match[9]) {
    tz_hour = +match[10];
    tz_minute = +(match[11] || 0);
    delta = (tz_hour * 60 + tz_minute) * 60000;
    if (match[9] === "-")
      delta = -delta;
  }
  date = new Date(Date.UTC(year, month, day, hour, minute, second, fraction));
  if (delta)
    date.setTime(date.getTime() - delta);
  return date;
}
function representYamlTimestamp(object) {
  return object.toISOString();
}
var timestamp = new type("tag:yaml.org,2002:timestamp", {
  kind: "scalar",
  resolve: resolveYamlTimestamp,
  construct: constructYamlTimestamp,
  instanceOf: Date,
  represent: representYamlTimestamp
});
function resolveYamlMerge(data) {
  return data === "<<" || data === null;
}
var merge = new type("tag:yaml.org,2002:merge", {
  kind: "scalar",
  resolve: resolveYamlMerge
});
var BASE64_MAP = `ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=
\r`;
function resolveYamlBinary(data) {
  if (data === null)
    return false;
  var code, idx, bitlen = 0, max = data.length, map2 = BASE64_MAP;
  for (idx = 0;idx < max; idx++) {
    code = map2.indexOf(data.charAt(idx));
    if (code > 64)
      continue;
    if (code < 0)
      return false;
    bitlen += 6;
  }
  return bitlen % 8 === 0;
}
function constructYamlBinary(data) {
  var idx, tailbits, input = data.replace(/[\r\n=]/g, ""), max = input.length, map2 = BASE64_MAP, bits = 0, result = [];
  for (idx = 0;idx < max; idx++) {
    if (idx % 4 === 0 && idx) {
      result.push(bits >> 16 & 255);
      result.push(bits >> 8 & 255);
      result.push(bits & 255);
    }
    bits = bits << 6 | map2.indexOf(input.charAt(idx));
  }
  tailbits = max % 4 * 6;
  if (tailbits === 0) {
    result.push(bits >> 16 & 255);
    result.push(bits >> 8 & 255);
    result.push(bits & 255);
  } else if (tailbits === 18) {
    result.push(bits >> 10 & 255);
    result.push(bits >> 2 & 255);
  } else if (tailbits === 12) {
    result.push(bits >> 4 & 255);
  }
  return new Uint8Array(result);
}
function representYamlBinary(object) {
  var result = "", bits = 0, idx, tail, max = object.length, map2 = BASE64_MAP;
  for (idx = 0;idx < max; idx++) {
    if (idx % 3 === 0 && idx) {
      result += map2[bits >> 18 & 63];
      result += map2[bits >> 12 & 63];
      result += map2[bits >> 6 & 63];
      result += map2[bits & 63];
    }
    bits = (bits << 8) + object[idx];
  }
  tail = max % 3;
  if (tail === 0) {
    result += map2[bits >> 18 & 63];
    result += map2[bits >> 12 & 63];
    result += map2[bits >> 6 & 63];
    result += map2[bits & 63];
  } else if (tail === 2) {
    result += map2[bits >> 10 & 63];
    result += map2[bits >> 4 & 63];
    result += map2[bits << 2 & 63];
    result += map2[64];
  } else if (tail === 1) {
    result += map2[bits >> 2 & 63];
    result += map2[bits << 4 & 63];
    result += map2[64];
    result += map2[64];
  }
  return result;
}
function isBinary(obj) {
  return Object.prototype.toString.call(obj) === "[object Uint8Array]";
}
var binary = new type("tag:yaml.org,2002:binary", {
  kind: "scalar",
  resolve: resolveYamlBinary,
  construct: constructYamlBinary,
  predicate: isBinary,
  represent: representYamlBinary
});
var _hasOwnProperty$3 = Object.prototype.hasOwnProperty;
var _toString$2 = Object.prototype.toString;
function resolveYamlOmap(data) {
  if (data === null)
    return true;
  var objectKeys = [], index, length, pair, pairKey, pairHasKey, object = data;
  for (index = 0, length = object.length;index < length; index += 1) {
    pair = object[index];
    pairHasKey = false;
    if (_toString$2.call(pair) !== "[object Object]")
      return false;
    for (pairKey in pair) {
      if (_hasOwnProperty$3.call(pair, pairKey)) {
        if (!pairHasKey)
          pairHasKey = true;
        else
          return false;
      }
    }
    if (!pairHasKey)
      return false;
    if (objectKeys.indexOf(pairKey) === -1)
      objectKeys.push(pairKey);
    else
      return false;
  }
  return true;
}
function constructYamlOmap(data) {
  return data !== null ? data : [];
}
var omap = new type("tag:yaml.org,2002:omap", {
  kind: "sequence",
  resolve: resolveYamlOmap,
  construct: constructYamlOmap
});
var _toString$1 = Object.prototype.toString;
function resolveYamlPairs(data) {
  if (data === null)
    return true;
  var index, length, pair, keys, result, object = data;
  result = new Array(object.length);
  for (index = 0, length = object.length;index < length; index += 1) {
    pair = object[index];
    if (_toString$1.call(pair) !== "[object Object]")
      return false;
    keys = Object.keys(pair);
    if (keys.length !== 1)
      return false;
    result[index] = [keys[0], pair[keys[0]]];
  }
  return true;
}
function constructYamlPairs(data) {
  if (data === null)
    return [];
  var index, length, pair, keys, result, object = data;
  result = new Array(object.length);
  for (index = 0, length = object.length;index < length; index += 1) {
    pair = object[index];
    keys = Object.keys(pair);
    result[index] = [keys[0], pair[keys[0]]];
  }
  return result;
}
var pairs = new type("tag:yaml.org,2002:pairs", {
  kind: "sequence",
  resolve: resolveYamlPairs,
  construct: constructYamlPairs
});
var _hasOwnProperty$2 = Object.prototype.hasOwnProperty;
function resolveYamlSet(data) {
  if (data === null)
    return true;
  var key, object = data;
  for (key in object) {
    if (_hasOwnProperty$2.call(object, key)) {
      if (object[key] !== null)
        return false;
    }
  }
  return true;
}
function constructYamlSet(data) {
  return data !== null ? data : {};
}
var set = new type("tag:yaml.org,2002:set", {
  kind: "mapping",
  resolve: resolveYamlSet,
  construct: constructYamlSet
});
var _default = core.extend({
  implicit: [
    timestamp,
    merge
  ],
  explicit: [
    binary,
    omap,
    pairs,
    set
  ]
});
var _hasOwnProperty$1 = Object.prototype.hasOwnProperty;
var CONTEXT_FLOW_IN = 1;
var CONTEXT_FLOW_OUT = 2;
var CONTEXT_BLOCK_IN = 3;
var CONTEXT_BLOCK_OUT = 4;
var CHOMPING_CLIP = 1;
var CHOMPING_STRIP = 2;
var CHOMPING_KEEP = 3;
var PATTERN_NON_PRINTABLE = /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x84\x86-\x9F\uFFFE\uFFFF]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?:[^\uD800-\uDBFF]|^)[\uDC00-\uDFFF]/;
var PATTERN_NON_ASCII_LINE_BREAKS = /[\x85\u2028\u2029]/;
var PATTERN_FLOW_INDICATORS = /[,\[\]\{\}]/;
var PATTERN_TAG_HANDLE = /^(?:!|!!|![a-z\-]+!)$/i;
var PATTERN_TAG_URI = /^(?:!|[^,\[\]\{\}])(?:%[0-9a-f]{2}|[0-9a-z\-#;\/\?:@&=\+\$,_\.!~\*'\(\)\[\]])*$/i;
function _class(obj) {
  return Object.prototype.toString.call(obj);
}
function is_EOL(c) {
  return c === 10 || c === 13;
}
function is_WHITE_SPACE(c) {
  return c === 9 || c === 32;
}
function is_WS_OR_EOL(c) {
  return c === 9 || c === 32 || c === 10 || c === 13;
}
function is_FLOW_INDICATOR(c) {
  return c === 44 || c === 91 || c === 93 || c === 123 || c === 125;
}
function fromHexCode(c) {
  var lc;
  if (48 <= c && c <= 57) {
    return c - 48;
  }
  lc = c | 32;
  if (97 <= lc && lc <= 102) {
    return lc - 97 + 10;
  }
  return -1;
}
function escapedHexLen(c) {
  if (c === 120) {
    return 2;
  }
  if (c === 117) {
    return 4;
  }
  if (c === 85) {
    return 8;
  }
  return 0;
}
function fromDecimalCode(c) {
  if (48 <= c && c <= 57) {
    return c - 48;
  }
  return -1;
}
function simpleEscapeSequence(c) {
  return c === 48 ? "\x00" : c === 97 ? "\x07" : c === 98 ? "\b" : c === 116 ? "\t" : c === 9 ? "\t" : c === 110 ? `
` : c === 118 ? "\v" : c === 102 ? "\f" : c === 114 ? "\r" : c === 101 ? "\x1B" : c === 32 ? " " : c === 34 ? '"' : c === 47 ? "/" : c === 92 ? "\\" : c === 78 ? "\x85" : c === 95 ? "\xA0" : c === 76 ? "\u2028" : c === 80 ? "\u2029" : "";
}
function charFromCodepoint(c) {
  if (c <= 65535) {
    return String.fromCharCode(c);
  }
  return String.fromCharCode((c - 65536 >> 10) + 55296, (c - 65536 & 1023) + 56320);
}
function setProperty2(object, key, value) {
  if (key === "__proto__") {
    Object.defineProperty(object, key, {
      configurable: true,
      enumerable: true,
      writable: true,
      value
    });
  } else {
    object[key] = value;
  }
}
var simpleEscapeCheck = new Array(256);
var simpleEscapeMap = new Array(256);
for (i = 0;i < 256; i++) {
  simpleEscapeCheck[i] = simpleEscapeSequence(i) ? 1 : 0;
  simpleEscapeMap[i] = simpleEscapeSequence(i);
}
var i;
function State$1(input, options) {
  this.input = input;
  this.filename = options["filename"] || null;
  this.schema = options["schema"] || _default;
  this.onWarning = options["onWarning"] || null;
  this.legacy = options["legacy"] || false;
  this.json = options["json"] || false;
  this.listener = options["listener"] || null;
  this.implicitTypes = this.schema.compiledImplicit;
  this.typeMap = this.schema.compiledTypeMap;
  this.length = input.length;
  this.position = 0;
  this.line = 0;
  this.lineStart = 0;
  this.lineIndent = 0;
  this.firstTabInLine = -1;
  this.documents = [];
}
function generateError(state, message) {
  var mark = {
    name: state.filename,
    buffer: state.input.slice(0, -1),
    position: state.position,
    line: state.line,
    column: state.position - state.lineStart
  };
  mark.snippet = snippet(mark);
  return new exception(message, mark);
}
function throwError(state, message) {
  throw generateError(state, message);
}
function throwWarning(state, message) {
  if (state.onWarning) {
    state.onWarning.call(null, generateError(state, message));
  }
}
var directiveHandlers = {
  YAML: function handleYamlDirective(state, name, args) {
    var match, major, minor;
    if (state.version !== null) {
      throwError(state, "duplication of %YAML directive");
    }
    if (args.length !== 1) {
      throwError(state, "YAML directive accepts exactly one argument");
    }
    match = /^([0-9]+)\.([0-9]+)$/.exec(args[0]);
    if (match === null) {
      throwError(state, "ill-formed argument of the YAML directive");
    }
    major = parseInt(match[1], 10);
    minor = parseInt(match[2], 10);
    if (major !== 1) {
      throwError(state, "unacceptable YAML version of the document");
    }
    state.version = args[0];
    state.checkLineBreaks = minor < 2;
    if (minor !== 1 && minor !== 2) {
      throwWarning(state, "unsupported YAML version of the document");
    }
  },
  TAG: function handleTagDirective(state, name, args) {
    var handle, prefix;
    if (args.length !== 2) {
      throwError(state, "TAG directive accepts exactly two arguments");
    }
    handle = args[0];
    prefix = args[1];
    if (!PATTERN_TAG_HANDLE.test(handle)) {
      throwError(state, "ill-formed tag handle (first argument) of the TAG directive");
    }
    if (_hasOwnProperty$1.call(state.tagMap, handle)) {
      throwError(state, 'there is a previously declared suffix for "' + handle + '" tag handle');
    }
    if (!PATTERN_TAG_URI.test(prefix)) {
      throwError(state, "ill-formed tag prefix (second argument) of the TAG directive");
    }
    try {
      prefix = decodeURIComponent(prefix);
    } catch (err) {
      throwError(state, "tag prefix is malformed: " + prefix);
    }
    state.tagMap[handle] = prefix;
  }
};
function captureSegment(state, start, end, checkJson) {
  var _position, _length, _character, _result;
  if (start < end) {
    _result = state.input.slice(start, end);
    if (checkJson) {
      for (_position = 0, _length = _result.length;_position < _length; _position += 1) {
        _character = _result.charCodeAt(_position);
        if (!(_character === 9 || 32 <= _character && _character <= 1114111)) {
          throwError(state, "expected valid JSON character");
        }
      }
    } else if (PATTERN_NON_PRINTABLE.test(_result)) {
      throwError(state, "the stream contains non-printable characters");
    }
    state.result += _result;
  }
}
function mergeMappings(state, destination, source, overridableKeys) {
  var sourceKeys, key, index, quantity;
  if (!common.isObject(source)) {
    throwError(state, "cannot merge mappings; the provided source object is unacceptable");
  }
  sourceKeys = Object.keys(source);
  for (index = 0, quantity = sourceKeys.length;index < quantity; index += 1) {
    key = sourceKeys[index];
    if (!_hasOwnProperty$1.call(destination, key)) {
      setProperty2(destination, key, source[key]);
      overridableKeys[key] = true;
    }
  }
}
function storeMappingPair(state, _result, overridableKeys, keyTag, keyNode, valueNode, startLine, startLineStart, startPos) {
  var index, quantity;
  if (Array.isArray(keyNode)) {
    keyNode = Array.prototype.slice.call(keyNode);
    for (index = 0, quantity = keyNode.length;index < quantity; index += 1) {
      if (Array.isArray(keyNode[index])) {
        throwError(state, "nested arrays are not supported inside keys");
      }
      if (typeof keyNode === "object" && _class(keyNode[index]) === "[object Object]") {
        keyNode[index] = "[object Object]";
      }
    }
  }
  if (typeof keyNode === "object" && _class(keyNode) === "[object Object]") {
    keyNode = "[object Object]";
  }
  keyNode = String(keyNode);
  if (_result === null) {
    _result = {};
  }
  if (keyTag === "tag:yaml.org,2002:merge") {
    if (Array.isArray(valueNode)) {
      for (index = 0, quantity = valueNode.length;index < quantity; index += 1) {
        mergeMappings(state, _result, valueNode[index], overridableKeys);
      }
    } else {
      mergeMappings(state, _result, valueNode, overridableKeys);
    }
  } else {
    if (!state.json && !_hasOwnProperty$1.call(overridableKeys, keyNode) && _hasOwnProperty$1.call(_result, keyNode)) {
      state.line = startLine || state.line;
      state.lineStart = startLineStart || state.lineStart;
      state.position = startPos || state.position;
      throwError(state, "duplicated mapping key");
    }
    setProperty2(_result, keyNode, valueNode);
    delete overridableKeys[keyNode];
  }
  return _result;
}
function readLineBreak(state) {
  var ch;
  ch = state.input.charCodeAt(state.position);
  if (ch === 10) {
    state.position++;
  } else if (ch === 13) {
    state.position++;
    if (state.input.charCodeAt(state.position) === 10) {
      state.position++;
    }
  } else {
    throwError(state, "a line break is expected");
  }
  state.line += 1;
  state.lineStart = state.position;
  state.firstTabInLine = -1;
}
function skipSeparationSpace(state, allowComments, checkIndent) {
  var lineBreaks = 0, ch = state.input.charCodeAt(state.position);
  while (ch !== 0) {
    while (is_WHITE_SPACE(ch)) {
      if (ch === 9 && state.firstTabInLine === -1) {
        state.firstTabInLine = state.position;
      }
      ch = state.input.charCodeAt(++state.position);
    }
    if (allowComments && ch === 35) {
      do {
        ch = state.input.charCodeAt(++state.position);
      } while (ch !== 10 && ch !== 13 && ch !== 0);
    }
    if (is_EOL(ch)) {
      readLineBreak(state);
      ch = state.input.charCodeAt(state.position);
      lineBreaks++;
      state.lineIndent = 0;
      while (ch === 32) {
        state.lineIndent++;
        ch = state.input.charCodeAt(++state.position);
      }
    } else {
      break;
    }
  }
  if (checkIndent !== -1 && lineBreaks !== 0 && state.lineIndent < checkIndent) {
    throwWarning(state, "deficient indentation");
  }
  return lineBreaks;
}
function testDocumentSeparator(state) {
  var _position = state.position, ch;
  ch = state.input.charCodeAt(_position);
  if ((ch === 45 || ch === 46) && ch === state.input.charCodeAt(_position + 1) && ch === state.input.charCodeAt(_position + 2)) {
    _position += 3;
    ch = state.input.charCodeAt(_position);
    if (ch === 0 || is_WS_OR_EOL(ch)) {
      return true;
    }
  }
  return false;
}
function writeFoldedLines(state, count) {
  if (count === 1) {
    state.result += " ";
  } else if (count > 1) {
    state.result += common.repeat(`
`, count - 1);
  }
}
function readPlainScalar(state, nodeIndent, withinFlowCollection) {
  var preceding, following, captureStart, captureEnd, hasPendingContent, _line, _lineStart, _lineIndent, _kind = state.kind, _result = state.result, ch;
  ch = state.input.charCodeAt(state.position);
  if (is_WS_OR_EOL(ch) || is_FLOW_INDICATOR(ch) || ch === 35 || ch === 38 || ch === 42 || ch === 33 || ch === 124 || ch === 62 || ch === 39 || ch === 34 || ch === 37 || ch === 64 || ch === 96) {
    return false;
  }
  if (ch === 63 || ch === 45) {
    following = state.input.charCodeAt(state.position + 1);
    if (is_WS_OR_EOL(following) || withinFlowCollection && is_FLOW_INDICATOR(following)) {
      return false;
    }
  }
  state.kind = "scalar";
  state.result = "";
  captureStart = captureEnd = state.position;
  hasPendingContent = false;
  while (ch !== 0) {
    if (ch === 58) {
      following = state.input.charCodeAt(state.position + 1);
      if (is_WS_OR_EOL(following) || withinFlowCollection && is_FLOW_INDICATOR(following)) {
        break;
      }
    } else if (ch === 35) {
      preceding = state.input.charCodeAt(state.position - 1);
      if (is_WS_OR_EOL(preceding)) {
        break;
      }
    } else if (state.position === state.lineStart && testDocumentSeparator(state) || withinFlowCollection && is_FLOW_INDICATOR(ch)) {
      break;
    } else if (is_EOL(ch)) {
      _line = state.line;
      _lineStart = state.lineStart;
      _lineIndent = state.lineIndent;
      skipSeparationSpace(state, false, -1);
      if (state.lineIndent >= nodeIndent) {
        hasPendingContent = true;
        ch = state.input.charCodeAt(state.position);
        continue;
      } else {
        state.position = captureEnd;
        state.line = _line;
        state.lineStart = _lineStart;
        state.lineIndent = _lineIndent;
        break;
      }
    }
    if (hasPendingContent) {
      captureSegment(state, captureStart, captureEnd, false);
      writeFoldedLines(state, state.line - _line);
      captureStart = captureEnd = state.position;
      hasPendingContent = false;
    }
    if (!is_WHITE_SPACE(ch)) {
      captureEnd = state.position + 1;
    }
    ch = state.input.charCodeAt(++state.position);
  }
  captureSegment(state, captureStart, captureEnd, false);
  if (state.result) {
    return true;
  }
  state.kind = _kind;
  state.result = _result;
  return false;
}
function readSingleQuotedScalar(state, nodeIndent) {
  var ch, captureStart, captureEnd;
  ch = state.input.charCodeAt(state.position);
  if (ch !== 39) {
    return false;
  }
  state.kind = "scalar";
  state.result = "";
  state.position++;
  captureStart = captureEnd = state.position;
  while ((ch = state.input.charCodeAt(state.position)) !== 0) {
    if (ch === 39) {
      captureSegment(state, captureStart, state.position, true);
      ch = state.input.charCodeAt(++state.position);
      if (ch === 39) {
        captureStart = state.position;
        state.position++;
        captureEnd = state.position;
      } else {
        return true;
      }
    } else if (is_EOL(ch)) {
      captureSegment(state, captureStart, captureEnd, true);
      writeFoldedLines(state, skipSeparationSpace(state, false, nodeIndent));
      captureStart = captureEnd = state.position;
    } else if (state.position === state.lineStart && testDocumentSeparator(state)) {
      throwError(state, "unexpected end of the document within a single quoted scalar");
    } else {
      state.position++;
      captureEnd = state.position;
    }
  }
  throwError(state, "unexpected end of the stream within a single quoted scalar");
}
function readDoubleQuotedScalar(state, nodeIndent) {
  var captureStart, captureEnd, hexLength, hexResult, tmp, ch;
  ch = state.input.charCodeAt(state.position);
  if (ch !== 34) {
    return false;
  }
  state.kind = "scalar";
  state.result = "";
  state.position++;
  captureStart = captureEnd = state.position;
  while ((ch = state.input.charCodeAt(state.position)) !== 0) {
    if (ch === 34) {
      captureSegment(state, captureStart, state.position, true);
      state.position++;
      return true;
    } else if (ch === 92) {
      captureSegment(state, captureStart, state.position, true);
      ch = state.input.charCodeAt(++state.position);
      if (is_EOL(ch)) {
        skipSeparationSpace(state, false, nodeIndent);
      } else if (ch < 256 && simpleEscapeCheck[ch]) {
        state.result += simpleEscapeMap[ch];
        state.position++;
      } else if ((tmp = escapedHexLen(ch)) > 0) {
        hexLength = tmp;
        hexResult = 0;
        for (;hexLength > 0; hexLength--) {
          ch = state.input.charCodeAt(++state.position);
          if ((tmp = fromHexCode(ch)) >= 0) {
            hexResult = (hexResult << 4) + tmp;
          } else {
            throwError(state, "expected hexadecimal character");
          }
        }
        state.result += charFromCodepoint(hexResult);
        state.position++;
      } else {
        throwError(state, "unknown escape sequence");
      }
      captureStart = captureEnd = state.position;
    } else if (is_EOL(ch)) {
      captureSegment(state, captureStart, captureEnd, true);
      writeFoldedLines(state, skipSeparationSpace(state, false, nodeIndent));
      captureStart = captureEnd = state.position;
    } else if (state.position === state.lineStart && testDocumentSeparator(state)) {
      throwError(state, "unexpected end of the document within a double quoted scalar");
    } else {
      state.position++;
      captureEnd = state.position;
    }
  }
  throwError(state, "unexpected end of the stream within a double quoted scalar");
}
function readFlowCollection(state, nodeIndent) {
  var readNext = true, _line, _lineStart, _pos, _tag = state.tag, _result, _anchor = state.anchor, following, terminator, isPair, isExplicitPair, isMapping, overridableKeys = Object.create(null), keyNode, keyTag, valueNode, ch;
  ch = state.input.charCodeAt(state.position);
  if (ch === 91) {
    terminator = 93;
    isMapping = false;
    _result = [];
  } else if (ch === 123) {
    terminator = 125;
    isMapping = true;
    _result = {};
  } else {
    return false;
  }
  if (state.anchor !== null) {
    state.anchorMap[state.anchor] = _result;
  }
  ch = state.input.charCodeAt(++state.position);
  while (ch !== 0) {
    skipSeparationSpace(state, true, nodeIndent);
    ch = state.input.charCodeAt(state.position);
    if (ch === terminator) {
      state.position++;
      state.tag = _tag;
      state.anchor = _anchor;
      state.kind = isMapping ? "mapping" : "sequence";
      state.result = _result;
      return true;
    } else if (!readNext) {
      throwError(state, "missed comma between flow collection entries");
    } else if (ch === 44) {
      throwError(state, "expected the node content, but found ','");
    }
    keyTag = keyNode = valueNode = null;
    isPair = isExplicitPair = false;
    if (ch === 63) {
      following = state.input.charCodeAt(state.position + 1);
      if (is_WS_OR_EOL(following)) {
        isPair = isExplicitPair = true;
        state.position++;
        skipSeparationSpace(state, true, nodeIndent);
      }
    }
    _line = state.line;
    _lineStart = state.lineStart;
    _pos = state.position;
    composeNode(state, nodeIndent, CONTEXT_FLOW_IN, false, true);
    keyTag = state.tag;
    keyNode = state.result;
    skipSeparationSpace(state, true, nodeIndent);
    ch = state.input.charCodeAt(state.position);
    if ((isExplicitPair || state.line === _line) && ch === 58) {
      isPair = true;
      ch = state.input.charCodeAt(++state.position);
      skipSeparationSpace(state, true, nodeIndent);
      composeNode(state, nodeIndent, CONTEXT_FLOW_IN, false, true);
      valueNode = state.result;
    }
    if (isMapping) {
      storeMappingPair(state, _result, overridableKeys, keyTag, keyNode, valueNode, _line, _lineStart, _pos);
    } else if (isPair) {
      _result.push(storeMappingPair(state, null, overridableKeys, keyTag, keyNode, valueNode, _line, _lineStart, _pos));
    } else {
      _result.push(keyNode);
    }
    skipSeparationSpace(state, true, nodeIndent);
    ch = state.input.charCodeAt(state.position);
    if (ch === 44) {
      readNext = true;
      ch = state.input.charCodeAt(++state.position);
    } else {
      readNext = false;
    }
  }
  throwError(state, "unexpected end of the stream within a flow collection");
}
function readBlockScalar(state, nodeIndent) {
  var captureStart, folding, chomping = CHOMPING_CLIP, didReadContent = false, detectedIndent = false, textIndent = nodeIndent, emptyLines = 0, atMoreIndented = false, tmp, ch;
  ch = state.input.charCodeAt(state.position);
  if (ch === 124) {
    folding = false;
  } else if (ch === 62) {
    folding = true;
  } else {
    return false;
  }
  state.kind = "scalar";
  state.result = "";
  while (ch !== 0) {
    ch = state.input.charCodeAt(++state.position);
    if (ch === 43 || ch === 45) {
      if (CHOMPING_CLIP === chomping) {
        chomping = ch === 43 ? CHOMPING_KEEP : CHOMPING_STRIP;
      } else {
        throwError(state, "repeat of a chomping mode identifier");
      }
    } else if ((tmp = fromDecimalCode(ch)) >= 0) {
      if (tmp === 0) {
        throwError(state, "bad explicit indentation width of a block scalar; it cannot be less than one");
      } else if (!detectedIndent) {
        textIndent = nodeIndent + tmp - 1;
        detectedIndent = true;
      } else {
        throwError(state, "repeat of an indentation width identifier");
      }
    } else {
      break;
    }
  }
  if (is_WHITE_SPACE(ch)) {
    do {
      ch = state.input.charCodeAt(++state.position);
    } while (is_WHITE_SPACE(ch));
    if (ch === 35) {
      do {
        ch = state.input.charCodeAt(++state.position);
      } while (!is_EOL(ch) && ch !== 0);
    }
  }
  while (ch !== 0) {
    readLineBreak(state);
    state.lineIndent = 0;
    ch = state.input.charCodeAt(state.position);
    while ((!detectedIndent || state.lineIndent < textIndent) && ch === 32) {
      state.lineIndent++;
      ch = state.input.charCodeAt(++state.position);
    }
    if (!detectedIndent && state.lineIndent > textIndent) {
      textIndent = state.lineIndent;
    }
    if (is_EOL(ch)) {
      emptyLines++;
      continue;
    }
    if (state.lineIndent < textIndent) {
      if (chomping === CHOMPING_KEEP) {
        state.result += common.repeat(`
`, didReadContent ? 1 + emptyLines : emptyLines);
      } else if (chomping === CHOMPING_CLIP) {
        if (didReadContent) {
          state.result += `
`;
        }
      }
      break;
    }
    if (folding) {
      if (is_WHITE_SPACE(ch)) {
        atMoreIndented = true;
        state.result += common.repeat(`
`, didReadContent ? 1 + emptyLines : emptyLines);
      } else if (atMoreIndented) {
        atMoreIndented = false;
        state.result += common.repeat(`
`, emptyLines + 1);
      } else if (emptyLines === 0) {
        if (didReadContent) {
          state.result += " ";
        }
      } else {
        state.result += common.repeat(`
`, emptyLines);
      }
    } else {
      state.result += common.repeat(`
`, didReadContent ? 1 + emptyLines : emptyLines);
    }
    didReadContent = true;
    detectedIndent = true;
    emptyLines = 0;
    captureStart = state.position;
    while (!is_EOL(ch) && ch !== 0) {
      ch = state.input.charCodeAt(++state.position);
    }
    captureSegment(state, captureStart, state.position, false);
  }
  return true;
}
function readBlockSequence(state, nodeIndent) {
  var _line, _tag = state.tag, _anchor = state.anchor, _result = [], following, detected = false, ch;
  if (state.firstTabInLine !== -1)
    return false;
  if (state.anchor !== null) {
    state.anchorMap[state.anchor] = _result;
  }
  ch = state.input.charCodeAt(state.position);
  while (ch !== 0) {
    if (state.firstTabInLine !== -1) {
      state.position = state.firstTabInLine;
      throwError(state, "tab characters must not be used in indentation");
    }
    if (ch !== 45) {
      break;
    }
    following = state.input.charCodeAt(state.position + 1);
    if (!is_WS_OR_EOL(following)) {
      break;
    }
    detected = true;
    state.position++;
    if (skipSeparationSpace(state, true, -1)) {
      if (state.lineIndent <= nodeIndent) {
        _result.push(null);
        ch = state.input.charCodeAt(state.position);
        continue;
      }
    }
    _line = state.line;
    composeNode(state, nodeIndent, CONTEXT_BLOCK_IN, false, true);
    _result.push(state.result);
    skipSeparationSpace(state, true, -1);
    ch = state.input.charCodeAt(state.position);
    if ((state.line === _line || state.lineIndent > nodeIndent) && ch !== 0) {
      throwError(state, "bad indentation of a sequence entry");
    } else if (state.lineIndent < nodeIndent) {
      break;
    }
  }
  if (detected) {
    state.tag = _tag;
    state.anchor = _anchor;
    state.kind = "sequence";
    state.result = _result;
    return true;
  }
  return false;
}
function readBlockMapping(state, nodeIndent, flowIndent) {
  var following, allowCompact, _line, _keyLine, _keyLineStart, _keyPos, _tag = state.tag, _anchor = state.anchor, _result = {}, overridableKeys = Object.create(null), keyTag = null, keyNode = null, valueNode = null, atExplicitKey = false, detected = false, ch;
  if (state.firstTabInLine !== -1)
    return false;
  if (state.anchor !== null) {
    state.anchorMap[state.anchor] = _result;
  }
  ch = state.input.charCodeAt(state.position);
  while (ch !== 0) {
    if (!atExplicitKey && state.firstTabInLine !== -1) {
      state.position = state.firstTabInLine;
      throwError(state, "tab characters must not be used in indentation");
    }
    following = state.input.charCodeAt(state.position + 1);
    _line = state.line;
    if ((ch === 63 || ch === 58) && is_WS_OR_EOL(following)) {
      if (ch === 63) {
        if (atExplicitKey) {
          storeMappingPair(state, _result, overridableKeys, keyTag, keyNode, null, _keyLine, _keyLineStart, _keyPos);
          keyTag = keyNode = valueNode = null;
        }
        detected = true;
        atExplicitKey = true;
        allowCompact = true;
      } else if (atExplicitKey) {
        atExplicitKey = false;
        allowCompact = true;
      } else {
        throwError(state, "incomplete explicit mapping pair; a key node is missed; or followed by a non-tabulated empty line");
      }
      state.position += 1;
      ch = following;
    } else {
      _keyLine = state.line;
      _keyLineStart = state.lineStart;
      _keyPos = state.position;
      if (!composeNode(state, flowIndent, CONTEXT_FLOW_OUT, false, true)) {
        break;
      }
      if (state.line === _line) {
        ch = state.input.charCodeAt(state.position);
        while (is_WHITE_SPACE(ch)) {
          ch = state.input.charCodeAt(++state.position);
        }
        if (ch === 58) {
          ch = state.input.charCodeAt(++state.position);
          if (!is_WS_OR_EOL(ch)) {
            throwError(state, "a whitespace character is expected after the key-value separator within a block mapping");
          }
          if (atExplicitKey) {
            storeMappingPair(state, _result, overridableKeys, keyTag, keyNode, null, _keyLine, _keyLineStart, _keyPos);
            keyTag = keyNode = valueNode = null;
          }
          detected = true;
          atExplicitKey = false;
          allowCompact = false;
          keyTag = state.tag;
          keyNode = state.result;
        } else if (detected) {
          throwError(state, "can not read an implicit mapping pair; a colon is missed");
        } else {
          state.tag = _tag;
          state.anchor = _anchor;
          return true;
        }
      } else if (detected) {
        throwError(state, "can not read a block mapping entry; a multiline key may not be an implicit key");
      } else {
        state.tag = _tag;
        state.anchor = _anchor;
        return true;
      }
    }
    if (state.line === _line || state.lineIndent > nodeIndent) {
      if (atExplicitKey) {
        _keyLine = state.line;
        _keyLineStart = state.lineStart;
        _keyPos = state.position;
      }
      if (composeNode(state, nodeIndent, CONTEXT_BLOCK_OUT, true, allowCompact)) {
        if (atExplicitKey) {
          keyNode = state.result;
        } else {
          valueNode = state.result;
        }
      }
      if (!atExplicitKey) {
        storeMappingPair(state, _result, overridableKeys, keyTag, keyNode, valueNode, _keyLine, _keyLineStart, _keyPos);
        keyTag = keyNode = valueNode = null;
      }
      skipSeparationSpace(state, true, -1);
      ch = state.input.charCodeAt(state.position);
    }
    if ((state.line === _line || state.lineIndent > nodeIndent) && ch !== 0) {
      throwError(state, "bad indentation of a mapping entry");
    } else if (state.lineIndent < nodeIndent) {
      break;
    }
  }
  if (atExplicitKey) {
    storeMappingPair(state, _result, overridableKeys, keyTag, keyNode, null, _keyLine, _keyLineStart, _keyPos);
  }
  if (detected) {
    state.tag = _tag;
    state.anchor = _anchor;
    state.kind = "mapping";
    state.result = _result;
  }
  return detected;
}
function readTagProperty(state) {
  var _position, isVerbatim = false, isNamed = false, tagHandle, tagName, ch;
  ch = state.input.charCodeAt(state.position);
  if (ch !== 33)
    return false;
  if (state.tag !== null) {
    throwError(state, "duplication of a tag property");
  }
  ch = state.input.charCodeAt(++state.position);
  if (ch === 60) {
    isVerbatim = true;
    ch = state.input.charCodeAt(++state.position);
  } else if (ch === 33) {
    isNamed = true;
    tagHandle = "!!";
    ch = state.input.charCodeAt(++state.position);
  } else {
    tagHandle = "!";
  }
  _position = state.position;
  if (isVerbatim) {
    do {
      ch = state.input.charCodeAt(++state.position);
    } while (ch !== 0 && ch !== 62);
    if (state.position < state.length) {
      tagName = state.input.slice(_position, state.position);
      ch = state.input.charCodeAt(++state.position);
    } else {
      throwError(state, "unexpected end of the stream within a verbatim tag");
    }
  } else {
    while (ch !== 0 && !is_WS_OR_EOL(ch)) {
      if (ch === 33) {
        if (!isNamed) {
          tagHandle = state.input.slice(_position - 1, state.position + 1);
          if (!PATTERN_TAG_HANDLE.test(tagHandle)) {
            throwError(state, "named tag handle cannot contain such characters");
          }
          isNamed = true;
          _position = state.position + 1;
        } else {
          throwError(state, "tag suffix cannot contain exclamation marks");
        }
      }
      ch = state.input.charCodeAt(++state.position);
    }
    tagName = state.input.slice(_position, state.position);
    if (PATTERN_FLOW_INDICATORS.test(tagName)) {
      throwError(state, "tag suffix cannot contain flow indicator characters");
    }
  }
  if (tagName && !PATTERN_TAG_URI.test(tagName)) {
    throwError(state, "tag name cannot contain such characters: " + tagName);
  }
  try {
    tagName = decodeURIComponent(tagName);
  } catch (err) {
    throwError(state, "tag name is malformed: " + tagName);
  }
  if (isVerbatim) {
    state.tag = tagName;
  } else if (_hasOwnProperty$1.call(state.tagMap, tagHandle)) {
    state.tag = state.tagMap[tagHandle] + tagName;
  } else if (tagHandle === "!") {
    state.tag = "!" + tagName;
  } else if (tagHandle === "!!") {
    state.tag = "tag:yaml.org,2002:" + tagName;
  } else {
    throwError(state, 'undeclared tag handle "' + tagHandle + '"');
  }
  return true;
}
function readAnchorProperty(state) {
  var _position, ch;
  ch = state.input.charCodeAt(state.position);
  if (ch !== 38)
    return false;
  if (state.anchor !== null) {
    throwError(state, "duplication of an anchor property");
  }
  ch = state.input.charCodeAt(++state.position);
  _position = state.position;
  while (ch !== 0 && !is_WS_OR_EOL(ch) && !is_FLOW_INDICATOR(ch)) {
    ch = state.input.charCodeAt(++state.position);
  }
  if (state.position === _position) {
    throwError(state, "name of an anchor node must contain at least one character");
  }
  state.anchor = state.input.slice(_position, state.position);
  return true;
}
function readAlias(state) {
  var _position, alias, ch;
  ch = state.input.charCodeAt(state.position);
  if (ch !== 42)
    return false;
  ch = state.input.charCodeAt(++state.position);
  _position = state.position;
  while (ch !== 0 && !is_WS_OR_EOL(ch) && !is_FLOW_INDICATOR(ch)) {
    ch = state.input.charCodeAt(++state.position);
  }
  if (state.position === _position) {
    throwError(state, "name of an alias node must contain at least one character");
  }
  alias = state.input.slice(_position, state.position);
  if (!_hasOwnProperty$1.call(state.anchorMap, alias)) {
    throwError(state, 'unidentified alias "' + alias + '"');
  }
  state.result = state.anchorMap[alias];
  skipSeparationSpace(state, true, -1);
  return true;
}
function composeNode(state, parentIndent, nodeContext, allowToSeek, allowCompact) {
  var allowBlockStyles, allowBlockScalars, allowBlockCollections, indentStatus = 1, atNewLine = false, hasContent = false, typeIndex, typeQuantity, typeList, type2, flowIndent, blockIndent;
  if (state.listener !== null) {
    state.listener("open", state);
  }
  state.tag = null;
  state.anchor = null;
  state.kind = null;
  state.result = null;
  allowBlockStyles = allowBlockScalars = allowBlockCollections = CONTEXT_BLOCK_OUT === nodeContext || CONTEXT_BLOCK_IN === nodeContext;
  if (allowToSeek) {
    if (skipSeparationSpace(state, true, -1)) {
      atNewLine = true;
      if (state.lineIndent > parentIndent) {
        indentStatus = 1;
      } else if (state.lineIndent === parentIndent) {
        indentStatus = 0;
      } else if (state.lineIndent < parentIndent) {
        indentStatus = -1;
      }
    }
  }
  if (indentStatus === 1) {
    while (readTagProperty(state) || readAnchorProperty(state)) {
      if (skipSeparationSpace(state, true, -1)) {
        atNewLine = true;
        allowBlockCollections = allowBlockStyles;
        if (state.lineIndent > parentIndent) {
          indentStatus = 1;
        } else if (state.lineIndent === parentIndent) {
          indentStatus = 0;
        } else if (state.lineIndent < parentIndent) {
          indentStatus = -1;
        }
      } else {
        allowBlockCollections = false;
      }
    }
  }
  if (allowBlockCollections) {
    allowBlockCollections = atNewLine || allowCompact;
  }
  if (indentStatus === 1 || CONTEXT_BLOCK_OUT === nodeContext) {
    if (CONTEXT_FLOW_IN === nodeContext || CONTEXT_FLOW_OUT === nodeContext) {
      flowIndent = parentIndent;
    } else {
      flowIndent = parentIndent + 1;
    }
    blockIndent = state.position - state.lineStart;
    if (indentStatus === 1) {
      if (allowBlockCollections && (readBlockSequence(state, blockIndent) || readBlockMapping(state, blockIndent, flowIndent)) || readFlowCollection(state, flowIndent)) {
        hasContent = true;
      } else {
        if (allowBlockScalars && readBlockScalar(state, flowIndent) || readSingleQuotedScalar(state, flowIndent) || readDoubleQuotedScalar(state, flowIndent)) {
          hasContent = true;
        } else if (readAlias(state)) {
          hasContent = true;
          if (state.tag !== null || state.anchor !== null) {
            throwError(state, "alias node should not have any properties");
          }
        } else if (readPlainScalar(state, flowIndent, CONTEXT_FLOW_IN === nodeContext)) {
          hasContent = true;
          if (state.tag === null) {
            state.tag = "?";
          }
        }
        if (state.anchor !== null) {
          state.anchorMap[state.anchor] = state.result;
        }
      }
    } else if (indentStatus === 0) {
      hasContent = allowBlockCollections && readBlockSequence(state, blockIndent);
    }
  }
  if (state.tag === null) {
    if (state.anchor !== null) {
      state.anchorMap[state.anchor] = state.result;
    }
  } else if (state.tag === "?") {
    if (state.result !== null && state.kind !== "scalar") {
      throwError(state, 'unacceptable node kind for !<?> tag; it should be "scalar", not "' + state.kind + '"');
    }
    for (typeIndex = 0, typeQuantity = state.implicitTypes.length;typeIndex < typeQuantity; typeIndex += 1) {
      type2 = state.implicitTypes[typeIndex];
      if (type2.resolve(state.result)) {
        state.result = type2.construct(state.result);
        state.tag = type2.tag;
        if (state.anchor !== null) {
          state.anchorMap[state.anchor] = state.result;
        }
        break;
      }
    }
  } else if (state.tag !== "!") {
    if (_hasOwnProperty$1.call(state.typeMap[state.kind || "fallback"], state.tag)) {
      type2 = state.typeMap[state.kind || "fallback"][state.tag];
    } else {
      type2 = null;
      typeList = state.typeMap.multi[state.kind || "fallback"];
      for (typeIndex = 0, typeQuantity = typeList.length;typeIndex < typeQuantity; typeIndex += 1) {
        if (state.tag.slice(0, typeList[typeIndex].tag.length) === typeList[typeIndex].tag) {
          type2 = typeList[typeIndex];
          break;
        }
      }
    }
    if (!type2) {
      throwError(state, "unknown tag !<" + state.tag + ">");
    }
    if (state.result !== null && type2.kind !== state.kind) {
      throwError(state, "unacceptable node kind for !<" + state.tag + '> tag; it should be "' + type2.kind + '", not "' + state.kind + '"');
    }
    if (!type2.resolve(state.result, state.tag)) {
      throwError(state, "cannot resolve a node with !<" + state.tag + "> explicit tag");
    } else {
      state.result = type2.construct(state.result, state.tag);
      if (state.anchor !== null) {
        state.anchorMap[state.anchor] = state.result;
      }
    }
  }
  if (state.listener !== null) {
    state.listener("close", state);
  }
  return state.tag !== null || state.anchor !== null || hasContent;
}
function readDocument(state) {
  var documentStart = state.position, _position, directiveName, directiveArgs, hasDirectives = false, ch;
  state.version = null;
  state.checkLineBreaks = state.legacy;
  state.tagMap = Object.create(null);
  state.anchorMap = Object.create(null);
  while ((ch = state.input.charCodeAt(state.position)) !== 0) {
    skipSeparationSpace(state, true, -1);
    ch = state.input.charCodeAt(state.position);
    if (state.lineIndent > 0 || ch !== 37) {
      break;
    }
    hasDirectives = true;
    ch = state.input.charCodeAt(++state.position);
    _position = state.position;
    while (ch !== 0 && !is_WS_OR_EOL(ch)) {
      ch = state.input.charCodeAt(++state.position);
    }
    directiveName = state.input.slice(_position, state.position);
    directiveArgs = [];
    if (directiveName.length < 1) {
      throwError(state, "directive name must not be less than one character in length");
    }
    while (ch !== 0) {
      while (is_WHITE_SPACE(ch)) {
        ch = state.input.charCodeAt(++state.position);
      }
      if (ch === 35) {
        do {
          ch = state.input.charCodeAt(++state.position);
        } while (ch !== 0 && !is_EOL(ch));
        break;
      }
      if (is_EOL(ch))
        break;
      _position = state.position;
      while (ch !== 0 && !is_WS_OR_EOL(ch)) {
        ch = state.input.charCodeAt(++state.position);
      }
      directiveArgs.push(state.input.slice(_position, state.position));
    }
    if (ch !== 0)
      readLineBreak(state);
    if (_hasOwnProperty$1.call(directiveHandlers, directiveName)) {
      directiveHandlers[directiveName](state, directiveName, directiveArgs);
    } else {
      throwWarning(state, 'unknown document directive "' + directiveName + '"');
    }
  }
  skipSeparationSpace(state, true, -1);
  if (state.lineIndent === 0 && state.input.charCodeAt(state.position) === 45 && state.input.charCodeAt(state.position + 1) === 45 && state.input.charCodeAt(state.position + 2) === 45) {
    state.position += 3;
    skipSeparationSpace(state, true, -1);
  } else if (hasDirectives) {
    throwError(state, "directives end mark is expected");
  }
  composeNode(state, state.lineIndent - 1, CONTEXT_BLOCK_OUT, false, true);
  skipSeparationSpace(state, true, -1);
  if (state.checkLineBreaks && PATTERN_NON_ASCII_LINE_BREAKS.test(state.input.slice(documentStart, state.position))) {
    throwWarning(state, "non-ASCII line breaks are interpreted as content");
  }
  state.documents.push(state.result);
  if (state.position === state.lineStart && testDocumentSeparator(state)) {
    if (state.input.charCodeAt(state.position) === 46) {
      state.position += 3;
      skipSeparationSpace(state, true, -1);
    }
    return;
  }
  if (state.position < state.length - 1) {
    throwError(state, "end of the stream or a document separator is expected");
  } else {
    return;
  }
}
function loadDocuments(input, options) {
  input = String(input);
  options = options || {};
  if (input.length !== 0) {
    if (input.charCodeAt(input.length - 1) !== 10 && input.charCodeAt(input.length - 1) !== 13) {
      input += `
`;
    }
    if (input.charCodeAt(0) === 65279) {
      input = input.slice(1);
    }
  }
  var state = new State$1(input, options);
  var nullpos = input.indexOf("\x00");
  if (nullpos !== -1) {
    state.position = nullpos;
    throwError(state, "null byte is not allowed in input");
  }
  state.input += "\x00";
  while (state.input.charCodeAt(state.position) === 32) {
    state.lineIndent += 1;
    state.position += 1;
  }
  while (state.position < state.length - 1) {
    readDocument(state);
  }
  return state.documents;
}
function loadAll$1(input, iterator, options) {
  if (iterator !== null && typeof iterator === "object" && typeof options === "undefined") {
    options = iterator;
    iterator = null;
  }
  var documents = loadDocuments(input, options);
  if (typeof iterator !== "function") {
    return documents;
  }
  for (var index = 0, length = documents.length;index < length; index += 1) {
    iterator(documents[index]);
  }
}
function load$1(input, options) {
  var documents = loadDocuments(input, options);
  if (documents.length === 0) {
    return;
  } else if (documents.length === 1) {
    return documents[0];
  }
  throw new exception("expected a single document in the stream, but found more");
}
var loadAll_1 = loadAll$1;
var load_1 = load$1;
var loader = {
  loadAll: loadAll_1,
  load: load_1
};
var _toString = Object.prototype.toString;
var _hasOwnProperty = Object.prototype.hasOwnProperty;
var CHAR_BOM = 65279;
var CHAR_TAB = 9;
var CHAR_LINE_FEED = 10;
var CHAR_CARRIAGE_RETURN = 13;
var CHAR_SPACE = 32;
var CHAR_EXCLAMATION = 33;
var CHAR_DOUBLE_QUOTE = 34;
var CHAR_SHARP = 35;
var CHAR_PERCENT = 37;
var CHAR_AMPERSAND = 38;
var CHAR_SINGLE_QUOTE = 39;
var CHAR_ASTERISK = 42;
var CHAR_COMMA = 44;
var CHAR_MINUS = 45;
var CHAR_COLON = 58;
var CHAR_EQUALS = 61;
var CHAR_GREATER_THAN = 62;
var CHAR_QUESTION = 63;
var CHAR_COMMERCIAL_AT = 64;
var CHAR_LEFT_SQUARE_BRACKET = 91;
var CHAR_RIGHT_SQUARE_BRACKET = 93;
var CHAR_GRAVE_ACCENT = 96;
var CHAR_LEFT_CURLY_BRACKET = 123;
var CHAR_VERTICAL_LINE = 124;
var CHAR_RIGHT_CURLY_BRACKET = 125;
var ESCAPE_SEQUENCES = {};
ESCAPE_SEQUENCES[0] = "\\0";
ESCAPE_SEQUENCES[7] = "\\a";
ESCAPE_SEQUENCES[8] = "\\b";
ESCAPE_SEQUENCES[9] = "\\t";
ESCAPE_SEQUENCES[10] = "\\n";
ESCAPE_SEQUENCES[11] = "\\v";
ESCAPE_SEQUENCES[12] = "\\f";
ESCAPE_SEQUENCES[13] = "\\r";
ESCAPE_SEQUENCES[27] = "\\e";
ESCAPE_SEQUENCES[34] = "\\\"";
ESCAPE_SEQUENCES[92] = "\\\\";
ESCAPE_SEQUENCES[133] = "\\N";
ESCAPE_SEQUENCES[160] = "\\_";
ESCAPE_SEQUENCES[8232] = "\\L";
ESCAPE_SEQUENCES[8233] = "\\P";
var DEPRECATED_BOOLEANS_SYNTAX = [
  "y",
  "Y",
  "yes",
  "Yes",
  "YES",
  "on",
  "On",
  "ON",
  "n",
  "N",
  "no",
  "No",
  "NO",
  "off",
  "Off",
  "OFF"
];
var DEPRECATED_BASE60_SYNTAX = /^[-+]?[0-9_]+(?::[0-9_]+)+(?:\.[0-9_]*)?$/;
function compileStyleMap(schema2, map2) {
  var result, keys, index, length, tag, style, type2;
  if (map2 === null)
    return {};
  result = {};
  keys = Object.keys(map2);
  for (index = 0, length = keys.length;index < length; index += 1) {
    tag = keys[index];
    style = String(map2[tag]);
    if (tag.slice(0, 2) === "!!") {
      tag = "tag:yaml.org,2002:" + tag.slice(2);
    }
    type2 = schema2.compiledTypeMap["fallback"][tag];
    if (type2 && _hasOwnProperty.call(type2.styleAliases, style)) {
      style = type2.styleAliases[style];
    }
    result[tag] = style;
  }
  return result;
}
function encodeHex(character) {
  var string, handle, length;
  string = character.toString(16).toUpperCase();
  if (character <= 255) {
    handle = "x";
    length = 2;
  } else if (character <= 65535) {
    handle = "u";
    length = 4;
  } else if (character <= 4294967295) {
    handle = "U";
    length = 8;
  } else {
    throw new exception("code point within a string may not be greater than 0xFFFFFFFF");
  }
  return "\\" + handle + common.repeat("0", length - string.length) + string;
}
var QUOTING_TYPE_SINGLE = 1;
var QUOTING_TYPE_DOUBLE = 2;
function State(options) {
  this.schema = options["schema"] || _default;
  this.indent = Math.max(1, options["indent"] || 2);
  this.noArrayIndent = options["noArrayIndent"] || false;
  this.skipInvalid = options["skipInvalid"] || false;
  this.flowLevel = common.isNothing(options["flowLevel"]) ? -1 : options["flowLevel"];
  this.styleMap = compileStyleMap(this.schema, options["styles"] || null);
  this.sortKeys = options["sortKeys"] || false;
  this.lineWidth = options["lineWidth"] || 80;
  this.noRefs = options["noRefs"] || false;
  this.noCompatMode = options["noCompatMode"] || false;
  this.condenseFlow = options["condenseFlow"] || false;
  this.quotingType = options["quotingType"] === '"' ? QUOTING_TYPE_DOUBLE : QUOTING_TYPE_SINGLE;
  this.forceQuotes = options["forceQuotes"] || false;
  this.replacer = typeof options["replacer"] === "function" ? options["replacer"] : null;
  this.implicitTypes = this.schema.compiledImplicit;
  this.explicitTypes = this.schema.compiledExplicit;
  this.tag = null;
  this.result = "";
  this.duplicates = [];
  this.usedDuplicates = null;
}
function indentString(string, spaces) {
  var ind = common.repeat(" ", spaces), position = 0, next = -1, result = "", line, length = string.length;
  while (position < length) {
    next = string.indexOf(`
`, position);
    if (next === -1) {
      line = string.slice(position);
      position = length;
    } else {
      line = string.slice(position, next + 1);
      position = next + 1;
    }
    if (line.length && line !== `
`)
      result += ind;
    result += line;
  }
  return result;
}
function generateNextLine(state, level) {
  return `
` + common.repeat(" ", state.indent * level);
}
function testImplicitResolving(state, str2) {
  var index, length, type2;
  for (index = 0, length = state.implicitTypes.length;index < length; index += 1) {
    type2 = state.implicitTypes[index];
    if (type2.resolve(str2)) {
      return true;
    }
  }
  return false;
}
function isWhitespace(c) {
  return c === CHAR_SPACE || c === CHAR_TAB;
}
function isPrintable(c) {
  return 32 <= c && c <= 126 || 161 <= c && c <= 55295 && c !== 8232 && c !== 8233 || 57344 <= c && c <= 65533 && c !== CHAR_BOM || 65536 <= c && c <= 1114111;
}
function isNsCharOrWhitespace(c) {
  return isPrintable(c) && c !== CHAR_BOM && c !== CHAR_CARRIAGE_RETURN && c !== CHAR_LINE_FEED;
}
function isPlainSafe(c, prev, inblock) {
  var cIsNsCharOrWhitespace = isNsCharOrWhitespace(c);
  var cIsNsChar = cIsNsCharOrWhitespace && !isWhitespace(c);
  return (inblock ? cIsNsCharOrWhitespace : cIsNsCharOrWhitespace && c !== CHAR_COMMA && c !== CHAR_LEFT_SQUARE_BRACKET && c !== CHAR_RIGHT_SQUARE_BRACKET && c !== CHAR_LEFT_CURLY_BRACKET && c !== CHAR_RIGHT_CURLY_BRACKET) && c !== CHAR_SHARP && !(prev === CHAR_COLON && !cIsNsChar) || isNsCharOrWhitespace(prev) && !isWhitespace(prev) && c === CHAR_SHARP || prev === CHAR_COLON && cIsNsChar;
}
function isPlainSafeFirst(c) {
  return isPrintable(c) && c !== CHAR_BOM && !isWhitespace(c) && c !== CHAR_MINUS && c !== CHAR_QUESTION && c !== CHAR_COLON && c !== CHAR_COMMA && c !== CHAR_LEFT_SQUARE_BRACKET && c !== CHAR_RIGHT_SQUARE_BRACKET && c !== CHAR_LEFT_CURLY_BRACKET && c !== CHAR_RIGHT_CURLY_BRACKET && c !== CHAR_SHARP && c !== CHAR_AMPERSAND && c !== CHAR_ASTERISK && c !== CHAR_EXCLAMATION && c !== CHAR_VERTICAL_LINE && c !== CHAR_EQUALS && c !== CHAR_GREATER_THAN && c !== CHAR_SINGLE_QUOTE && c !== CHAR_DOUBLE_QUOTE && c !== CHAR_PERCENT && c !== CHAR_COMMERCIAL_AT && c !== CHAR_GRAVE_ACCENT;
}
function isPlainSafeLast(c) {
  return !isWhitespace(c) && c !== CHAR_COLON;
}
function codePointAt(string, pos) {
  var first = string.charCodeAt(pos), second;
  if (first >= 55296 && first <= 56319 && pos + 1 < string.length) {
    second = string.charCodeAt(pos + 1);
    if (second >= 56320 && second <= 57343) {
      return (first - 55296) * 1024 + second - 56320 + 65536;
    }
  }
  return first;
}
function needIndentIndicator(string) {
  var leadingSpaceRe = /^\n* /;
  return leadingSpaceRe.test(string);
}
var STYLE_PLAIN = 1;
var STYLE_SINGLE = 2;
var STYLE_LITERAL = 3;
var STYLE_FOLDED = 4;
var STYLE_DOUBLE = 5;
function chooseScalarStyle(string, singleLineOnly, indentPerLevel, lineWidth, testAmbiguousType, quotingType, forceQuotes, inblock) {
  var i2;
  var char = 0;
  var prevChar = null;
  var hasLineBreak = false;
  var hasFoldableLine = false;
  var shouldTrackWidth = lineWidth !== -1;
  var previousLineBreak = -1;
  var plain = isPlainSafeFirst(codePointAt(string, 0)) && isPlainSafeLast(codePointAt(string, string.length - 1));
  if (singleLineOnly || forceQuotes) {
    for (i2 = 0;i2 < string.length; char >= 65536 ? i2 += 2 : i2++) {
      char = codePointAt(string, i2);
      if (!isPrintable(char)) {
        return STYLE_DOUBLE;
      }
      plain = plain && isPlainSafe(char, prevChar, inblock);
      prevChar = char;
    }
  } else {
    for (i2 = 0;i2 < string.length; char >= 65536 ? i2 += 2 : i2++) {
      char = codePointAt(string, i2);
      if (char === CHAR_LINE_FEED) {
        hasLineBreak = true;
        if (shouldTrackWidth) {
          hasFoldableLine = hasFoldableLine || i2 - previousLineBreak - 1 > lineWidth && string[previousLineBreak + 1] !== " ";
          previousLineBreak = i2;
        }
      } else if (!isPrintable(char)) {
        return STYLE_DOUBLE;
      }
      plain = plain && isPlainSafe(char, prevChar, inblock);
      prevChar = char;
    }
    hasFoldableLine = hasFoldableLine || shouldTrackWidth && (i2 - previousLineBreak - 1 > lineWidth && string[previousLineBreak + 1] !== " ");
  }
  if (!hasLineBreak && !hasFoldableLine) {
    if (plain && !forceQuotes && !testAmbiguousType(string)) {
      return STYLE_PLAIN;
    }
    return quotingType === QUOTING_TYPE_DOUBLE ? STYLE_DOUBLE : STYLE_SINGLE;
  }
  if (indentPerLevel > 9 && needIndentIndicator(string)) {
    return STYLE_DOUBLE;
  }
  if (!forceQuotes) {
    return hasFoldableLine ? STYLE_FOLDED : STYLE_LITERAL;
  }
  return quotingType === QUOTING_TYPE_DOUBLE ? STYLE_DOUBLE : STYLE_SINGLE;
}
function writeScalar(state, string, level, iskey, inblock) {
  state.dump = function() {
    if (string.length === 0) {
      return state.quotingType === QUOTING_TYPE_DOUBLE ? '""' : "''";
    }
    if (!state.noCompatMode) {
      if (DEPRECATED_BOOLEANS_SYNTAX.indexOf(string) !== -1 || DEPRECATED_BASE60_SYNTAX.test(string)) {
        return state.quotingType === QUOTING_TYPE_DOUBLE ? '"' + string + '"' : "'" + string + "'";
      }
    }
    var indent = state.indent * Math.max(1, level);
    var lineWidth = state.lineWidth === -1 ? -1 : Math.max(Math.min(state.lineWidth, 40), state.lineWidth - indent);
    var singleLineOnly = iskey || state.flowLevel > -1 && level >= state.flowLevel;
    function testAmbiguity(string2) {
      return testImplicitResolving(state, string2);
    }
    switch (chooseScalarStyle(string, singleLineOnly, state.indent, lineWidth, testAmbiguity, state.quotingType, state.forceQuotes && !iskey, inblock)) {
      case STYLE_PLAIN:
        return string;
      case STYLE_SINGLE:
        return "'" + string.replace(/'/g, "''") + "'";
      case STYLE_LITERAL:
        return "|" + blockHeader(string, state.indent) + dropEndingNewline(indentString(string, indent));
      case STYLE_FOLDED:
        return ">" + blockHeader(string, state.indent) + dropEndingNewline(indentString(foldString(string, lineWidth), indent));
      case STYLE_DOUBLE:
        return '"' + escapeString(string) + '"';
      default:
        throw new exception("impossible error: invalid scalar style");
    }
  }();
}
function blockHeader(string, indentPerLevel) {
  var indentIndicator = needIndentIndicator(string) ? String(indentPerLevel) : "";
  var clip = string[string.length - 1] === `
`;
  var keep = clip && (string[string.length - 2] === `
` || string === `
`);
  var chomp = keep ? "+" : clip ? "" : "-";
  return indentIndicator + chomp + `
`;
}
function dropEndingNewline(string) {
  return string[string.length - 1] === `
` ? string.slice(0, -1) : string;
}
function foldString(string, width) {
  var lineRe = /(\n+)([^\n]*)/g;
  var result = function() {
    var nextLF = string.indexOf(`
`);
    nextLF = nextLF !== -1 ? nextLF : string.length;
    lineRe.lastIndex = nextLF;
    return foldLine(string.slice(0, nextLF), width);
  }();
  var prevMoreIndented = string[0] === `
` || string[0] === " ";
  var moreIndented;
  var match;
  while (match = lineRe.exec(string)) {
    var prefix = match[1], line = match[2];
    moreIndented = line[0] === " ";
    result += prefix + (!prevMoreIndented && !moreIndented && line !== "" ? `
` : "") + foldLine(line, width);
    prevMoreIndented = moreIndented;
  }
  return result;
}
function foldLine(line, width) {
  if (line === "" || line[0] === " ")
    return line;
  var breakRe = / [^ ]/g;
  var match;
  var start = 0, end, curr = 0, next = 0;
  var result = "";
  while (match = breakRe.exec(line)) {
    next = match.index;
    if (next - start > width) {
      end = curr > start ? curr : next;
      result += `
` + line.slice(start, end);
      start = end + 1;
    }
    curr = next;
  }
  result += `
`;
  if (line.length - start > width && curr > start) {
    result += line.slice(start, curr) + `
` + line.slice(curr + 1);
  } else {
    result += line.slice(start);
  }
  return result.slice(1);
}
function escapeString(string) {
  var result = "";
  var char = 0;
  var escapeSeq;
  for (var i2 = 0;i2 < string.length; char >= 65536 ? i2 += 2 : i2++) {
    char = codePointAt(string, i2);
    escapeSeq = ESCAPE_SEQUENCES[char];
    if (!escapeSeq && isPrintable(char)) {
      result += string[i2];
      if (char >= 65536)
        result += string[i2 + 1];
    } else {
      result += escapeSeq || encodeHex(char);
    }
  }
  return result;
}
function writeFlowSequence(state, level, object) {
  var _result = "", _tag = state.tag, index, length, value;
  for (index = 0, length = object.length;index < length; index += 1) {
    value = object[index];
    if (state.replacer) {
      value = state.replacer.call(object, String(index), value);
    }
    if (writeNode(state, level, value, false, false) || typeof value === "undefined" && writeNode(state, level, null, false, false)) {
      if (_result !== "")
        _result += "," + (!state.condenseFlow ? " " : "");
      _result += state.dump;
    }
  }
  state.tag = _tag;
  state.dump = "[" + _result + "]";
}
function writeBlockSequence(state, level, object, compact) {
  var _result = "", _tag = state.tag, index, length, value;
  for (index = 0, length = object.length;index < length; index += 1) {
    value = object[index];
    if (state.replacer) {
      value = state.replacer.call(object, String(index), value);
    }
    if (writeNode(state, level + 1, value, true, true, false, true) || typeof value === "undefined" && writeNode(state, level + 1, null, true, true, false, true)) {
      if (!compact || _result !== "") {
        _result += generateNextLine(state, level);
      }
      if (state.dump && CHAR_LINE_FEED === state.dump.charCodeAt(0)) {
        _result += "-";
      } else {
        _result += "- ";
      }
      _result += state.dump;
    }
  }
  state.tag = _tag;
  state.dump = _result || "[]";
}
function writeFlowMapping(state, level, object) {
  var _result = "", _tag = state.tag, objectKeyList = Object.keys(object), index, length, objectKey, objectValue, pairBuffer;
  for (index = 0, length = objectKeyList.length;index < length; index += 1) {
    pairBuffer = "";
    if (_result !== "")
      pairBuffer += ", ";
    if (state.condenseFlow)
      pairBuffer += '"';
    objectKey = objectKeyList[index];
    objectValue = object[objectKey];
    if (state.replacer) {
      objectValue = state.replacer.call(object, objectKey, objectValue);
    }
    if (!writeNode(state, level, objectKey, false, false)) {
      continue;
    }
    if (state.dump.length > 1024)
      pairBuffer += "? ";
    pairBuffer += state.dump + (state.condenseFlow ? '"' : "") + ":" + (state.condenseFlow ? "" : " ");
    if (!writeNode(state, level, objectValue, false, false)) {
      continue;
    }
    pairBuffer += state.dump;
    _result += pairBuffer;
  }
  state.tag = _tag;
  state.dump = "{" + _result + "}";
}
function writeBlockMapping(state, level, object, compact) {
  var _result = "", _tag = state.tag, objectKeyList = Object.keys(object), index, length, objectKey, objectValue, explicitPair, pairBuffer;
  if (state.sortKeys === true) {
    objectKeyList.sort();
  } else if (typeof state.sortKeys === "function") {
    objectKeyList.sort(state.sortKeys);
  } else if (state.sortKeys) {
    throw new exception("sortKeys must be a boolean or a function");
  }
  for (index = 0, length = objectKeyList.length;index < length; index += 1) {
    pairBuffer = "";
    if (!compact || _result !== "") {
      pairBuffer += generateNextLine(state, level);
    }
    objectKey = objectKeyList[index];
    objectValue = object[objectKey];
    if (state.replacer) {
      objectValue = state.replacer.call(object, objectKey, objectValue);
    }
    if (!writeNode(state, level + 1, objectKey, true, true, true)) {
      continue;
    }
    explicitPair = state.tag !== null && state.tag !== "?" || state.dump && state.dump.length > 1024;
    if (explicitPair) {
      if (state.dump && CHAR_LINE_FEED === state.dump.charCodeAt(0)) {
        pairBuffer += "?";
      } else {
        pairBuffer += "? ";
      }
    }
    pairBuffer += state.dump;
    if (explicitPair) {
      pairBuffer += generateNextLine(state, level);
    }
    if (!writeNode(state, level + 1, objectValue, true, explicitPair)) {
      continue;
    }
    if (state.dump && CHAR_LINE_FEED === state.dump.charCodeAt(0)) {
      pairBuffer += ":";
    } else {
      pairBuffer += ": ";
    }
    pairBuffer += state.dump;
    _result += pairBuffer;
  }
  state.tag = _tag;
  state.dump = _result || "{}";
}
function detectType(state, object, explicit) {
  var _result, typeList, index, length, type2, style;
  typeList = explicit ? state.explicitTypes : state.implicitTypes;
  for (index = 0, length = typeList.length;index < length; index += 1) {
    type2 = typeList[index];
    if ((type2.instanceOf || type2.predicate) && (!type2.instanceOf || typeof object === "object" && object instanceof type2.instanceOf) && (!type2.predicate || type2.predicate(object))) {
      if (explicit) {
        if (type2.multi && type2.representName) {
          state.tag = type2.representName(object);
        } else {
          state.tag = type2.tag;
        }
      } else {
        state.tag = "?";
      }
      if (type2.represent) {
        style = state.styleMap[type2.tag] || type2.defaultStyle;
        if (_toString.call(type2.represent) === "[object Function]") {
          _result = type2.represent(object, style);
        } else if (_hasOwnProperty.call(type2.represent, style)) {
          _result = type2.represent[style](object, style);
        } else {
          throw new exception("!<" + type2.tag + '> tag resolver accepts not "' + style + '" style');
        }
        state.dump = _result;
      }
      return true;
    }
  }
  return false;
}
function writeNode(state, level, object, block, compact, iskey, isblockseq) {
  state.tag = null;
  state.dump = object;
  if (!detectType(state, object, false)) {
    detectType(state, object, true);
  }
  var type2 = _toString.call(state.dump);
  var inblock = block;
  var tagStr;
  if (block) {
    block = state.flowLevel < 0 || state.flowLevel > level;
  }
  var objectOrArray = type2 === "[object Object]" || type2 === "[object Array]", duplicateIndex, duplicate;
  if (objectOrArray) {
    duplicateIndex = state.duplicates.indexOf(object);
    duplicate = duplicateIndex !== -1;
  }
  if (state.tag !== null && state.tag !== "?" || duplicate || state.indent !== 2 && level > 0) {
    compact = false;
  }
  if (duplicate && state.usedDuplicates[duplicateIndex]) {
    state.dump = "*ref_" + duplicateIndex;
  } else {
    if (objectOrArray && duplicate && !state.usedDuplicates[duplicateIndex]) {
      state.usedDuplicates[duplicateIndex] = true;
    }
    if (type2 === "[object Object]") {
      if (block && Object.keys(state.dump).length !== 0) {
        writeBlockMapping(state, level, state.dump, compact);
        if (duplicate) {
          state.dump = "&ref_" + duplicateIndex + state.dump;
        }
      } else {
        writeFlowMapping(state, level, state.dump);
        if (duplicate) {
          state.dump = "&ref_" + duplicateIndex + " " + state.dump;
        }
      }
    } else if (type2 === "[object Array]") {
      if (block && state.dump.length !== 0) {
        if (state.noArrayIndent && !isblockseq && level > 0) {
          writeBlockSequence(state, level - 1, state.dump, compact);
        } else {
          writeBlockSequence(state, level, state.dump, compact);
        }
        if (duplicate) {
          state.dump = "&ref_" + duplicateIndex + state.dump;
        }
      } else {
        writeFlowSequence(state, level, state.dump);
        if (duplicate) {
          state.dump = "&ref_" + duplicateIndex + " " + state.dump;
        }
      }
    } else if (type2 === "[object String]") {
      if (state.tag !== "?") {
        writeScalar(state, state.dump, level, iskey, inblock);
      }
    } else if (type2 === "[object Undefined]") {
      return false;
    } else {
      if (state.skipInvalid)
        return false;
      throw new exception("unacceptable kind of an object to dump " + type2);
    }
    if (state.tag !== null && state.tag !== "?") {
      tagStr = encodeURI(state.tag[0] === "!" ? state.tag.slice(1) : state.tag).replace(/!/g, "%21");
      if (state.tag[0] === "!") {
        tagStr = "!" + tagStr;
      } else if (tagStr.slice(0, 18) === "tag:yaml.org,2002:") {
        tagStr = "!!" + tagStr.slice(18);
      } else {
        tagStr = "!<" + tagStr + ">";
      }
      state.dump = tagStr + " " + state.dump;
    }
  }
  return true;
}
function getDuplicateReferences(object, state) {
  var objects = [], duplicatesIndexes = [], index, length;
  inspectNode(object, objects, duplicatesIndexes);
  for (index = 0, length = duplicatesIndexes.length;index < length; index += 1) {
    state.duplicates.push(objects[duplicatesIndexes[index]]);
  }
  state.usedDuplicates = new Array(length);
}
function inspectNode(object, objects, duplicatesIndexes) {
  var objectKeyList, index, length;
  if (object !== null && typeof object === "object") {
    index = objects.indexOf(object);
    if (index !== -1) {
      if (duplicatesIndexes.indexOf(index) === -1) {
        duplicatesIndexes.push(index);
      }
    } else {
      objects.push(object);
      if (Array.isArray(object)) {
        for (index = 0, length = object.length;index < length; index += 1) {
          inspectNode(object[index], objects, duplicatesIndexes);
        }
      } else {
        objectKeyList = Object.keys(object);
        for (index = 0, length = objectKeyList.length;index < length; index += 1) {
          inspectNode(object[objectKeyList[index]], objects, duplicatesIndexes);
        }
      }
    }
  }
}
function dump$1(input, options) {
  options = options || {};
  var state = new State(options);
  if (!state.noRefs)
    getDuplicateReferences(input, state);
  var value = input;
  if (state.replacer) {
    value = state.replacer.call({ "": value }, "", value);
  }
  if (writeNode(state, 0, value, true, true))
    return state.dump + `
`;
  return "";
}
var dump_1 = dump$1;
var dumper = {
  dump: dump_1
};
function renamed(from, to) {
  return function() {
    throw new Error("Function yaml." + from + " is removed in js-yaml 4. " + "Use yaml." + to + " instead, which is now safe by default.");
  };
}
var Type = type;
var Schema = schema;
var FAILSAFE_SCHEMA = failsafe;
var JSON_SCHEMA = json;
var CORE_SCHEMA = core;
var DEFAULT_SCHEMA = _default;
var load = loader.load;
var loadAll = loader.loadAll;
var dump = dumper.dump;
var YAMLException = exception;
var types = {
  binary,
  float,
  map,
  null: _null,
  pairs,
  set,
  timestamp,
  bool,
  int,
  merge,
  omap,
  seq,
  str
};
var safeLoad = renamed("safeLoad", "load");
var safeLoadAll = renamed("safeLoadAll", "loadAll");
var safeDump = renamed("safeDump", "dump");
var jsYaml = {
  Type,
  Schema,
  FAILSAFE_SCHEMA,
  JSON_SCHEMA,
  CORE_SCHEMA,
  DEFAULT_SCHEMA,
  load,
  loadAll,
  dump,
  YAMLException,
  types,
  safeLoad,
  safeLoadAll,
  safeDump
};

// src/shared/frontmatter.ts
function parseFrontmatter(content) {
  const frontmatterRegex = /^---\r?\n([\s\S]*?)\r?\n?---\r?\n([\s\S]*)$/;
  const match = content.match(frontmatterRegex);
  if (!match) {
    return { data: {}, body: content, hadFrontmatter: false, parseError: false };
  }
  const yamlContent = match[1];
  const body = match[2];
  try {
    const parsed = jsYaml.load(yamlContent, { schema: jsYaml.JSON_SCHEMA });
    const data = parsed ?? {};
    return { data, body, hadFrontmatter: true, parseError: false };
  } catch {
    return { data: {}, body, hadFrontmatter: true, parseError: true };
  }
}

// src/shared/model-sanitizer.ts
function sanitizeModelField(model, source = "claude-code") {
  if (source === "claude-code") {
    return;
  }
  if (typeof model === "string" && model.trim().length > 0) {
    return model.trim();
  }
  return;
}

// src/loaders/plugins/command-loader.ts
function loadPluginCommands(plugins) {
  const commands = {};
  for (const plugin of plugins) {
    if (!plugin.commandsDir || !existsSync6(plugin.commandsDir)) {
      continue;
    }
    const entries = readdirSync2(plugin.commandsDir, { withFileTypes: true });
    for (const entry of entries) {
      if (!isMarkdownFile(entry)) {
        continue;
      }
      const commandPath = join9(plugin.commandsDir, entry.name);
      const commandName = basename3(entry.name, ".md");
      const namespacedName = `${plugin.name}:${commandName}`;
      try {
        const content = readFileSync4(commandPath, "utf-8");
        const { data, body } = parseFrontmatter(content);
        const wrappedTemplate = `<command-instruction>
${body.trim()}
</command-instruction>

<user-request>
$ARGUMENTS
</user-request>`;
        const formattedDescription = `(plugin: ${plugin.name}) ${data.description || ""}`;
        const definition = {
          name: namespacedName,
          description: formattedDescription,
          template: wrappedTemplate,
          agent: data.agent,
          model: sanitizeModelField(data.model, "claude-code"),
          subtask: data.subtask,
          argumentHint: data["argument-hint"],
          handoffs: data.handoffs
        };
        const { name: _name, ...openCodeCompatible } = definition;
        commands[namespacedName] = openCodeCompatible;
        log(`Loaded plugin command: ${namespacedName}`, { path: commandPath });
      } catch (error) {
        log(`Failed to load plugin command: ${commandPath}`, error);
      }
    }
  }
  return commands;
}
// src/loaders/plugins/skill-loader.ts
import { existsSync as existsSync7, readdirSync as readdirSync3, readFileSync as readFileSync5 } from "fs";
import { join as join10 } from "path";

// src/shared/skill-path-resolver.ts
import { isAbsolute as isAbsolute2, relative as relative2, resolve as resolve3, sep } from "path";
function looksLikeFilePath(path) {
  if (path.endsWith("/"))
    return true;
  const lastSegment = path.split("/").pop() ?? "";
  return /\.[a-zA-Z0-9]+$/.test(lastSegment);
}
function resolveSkillPathReferences(content, basePath) {
  const normalizedBase = basePath.endsWith("/") ? basePath.slice(0, -1) : basePath;
  return content.replace(/(?<![a-zA-Z0-9="\(])@([a-zA-Z0-9_-]+\/[a-zA-Z0-9_.\-\/]*)/g, (match, relativePath) => {
    if (!looksLikeFilePath(relativePath))
      return match;
    const resolvedPath = resolve3(normalizedBase, relativePath);
    const relativePathFromBase = relative2(normalizedBase, resolvedPath);
    if (relativePathFromBase.startsWith("..") || isAbsolute2(relativePathFromBase)) {
      return match;
    }
    if (relativePath.endsWith("/") && !resolvedPath.endsWith(sep)) {
      return `${resolvedPath}/`;
    }
    return resolvedPath;
  });
}

// src/loaders/plugins/skill-loader.ts
function loadPluginSkillsAsCommands(plugins) {
  const skills = {};
  for (const plugin of plugins) {
    if (!plugin.skillsDir || !existsSync7(plugin.skillsDir)) {
      continue;
    }
    const entries = readdirSync3(plugin.skillsDir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.name.startsWith(".")) {
        continue;
      }
      const skillPath = join10(plugin.skillsDir, entry.name);
      if (!entry.isDirectory() && !entry.isSymbolicLink()) {
        continue;
      }
      const resolvedPath = resolveSymlink(skillPath);
      const skillMdPath = join10(resolvedPath, "SKILL.md");
      if (!existsSync7(skillMdPath)) {
        continue;
      }
      try {
        const content = readFileSync5(skillMdPath, "utf-8");
        const { data, body } = parseFrontmatter(content);
        const skillName = data.name || entry.name;
        const namespacedName = `${plugin.name}:${skillName}`;
        const formattedDescription = `(plugin: ${plugin.name} - Skill) ${data.description || ""}`;
        const resolvedBody = resolveSkillPathReferences(body.trim(), resolvedPath);
        const wrappedTemplate = `<skill-instruction>
Base directory for this skill: ${resolvedPath}/
File references (@path) in this skill are relative to this directory.

${resolvedBody}
</skill-instruction>

<user-request>
$ARGUMENTS
</user-request>`;
        const definition = {
          name: namespacedName,
          description: formattedDescription,
          template: wrappedTemplate,
          model: sanitizeModelField(data.model)
        };
        const { name: _name, ...openCodeCompatible } = definition;
        skills[namespacedName] = openCodeCompatible;
        log(`Loaded plugin skill: ${namespacedName}`, { path: resolvedPath });
      } catch (error) {
        log(`Failed to load plugin skill: ${skillPath}`, error);
      }
    }
  }
  return skills;
}
// src/loaders/plugins/agent-loader.ts
import { existsSync as existsSync8, readdirSync as readdirSync4, readFileSync as readFileSync6 } from "fs";
import { basename as basename4, join as join11 } from "path";

// src/shared/parse-tools-config.ts
function parseToolsConfig(toolsValue) {
  if (!toolsValue) {
    return;
  }
  let items;
  if (typeof toolsValue === "string") {
    items = toolsValue.split(",").map((tool) => tool.trim()).filter(Boolean);
  } else if (Array.isArray(toolsValue)) {
    items = toolsValue.filter((tool) => typeof tool === "string" && tool.trim().length > 0).map((tool) => tool.trim());
  } else {
    return;
  }
  if (items.length === 0) {
    return;
  }
  const result = {};
  for (const tool of items) {
    result[tool.toLowerCase()] = true;
  }
  return result;
}

// src/shared/model-format-normalizer.ts
function normalizeModelFormat(model) {
  if (!model) {
    return;
  }
  if (typeof model === "object" && "providerID" in model && "modelID" in model) {
    return { providerID: model.providerID, modelID: model.modelID };
  }
  if (typeof model === "string") {
    const parts = model.split("/");
    if (parts.length >= 2) {
      return { providerID: parts[0], modelID: parts.slice(1).join("/") };
    }
  }
  return;
}

// src/shared/model-normalization.ts
function normalizeModelID(modelID) {
  return modelID.replace(/\.(\d+)/g, "-$1");
}

// src/loaders/agents/claude-model-mapper.ts
var ANTHROPIC_PREFIX = "anthropic/";
var CLAUDE_CODE_ALIAS_MAP = new Map([
  ["sonnet", `${ANTHROPIC_PREFIX}claude-sonnet-4-6`],
  ["opus", `${ANTHROPIC_PREFIX}claude-opus-4-7`],
  ["haiku", `${ANTHROPIC_PREFIX}claude-haiku-4-5`]
]);
function mapClaudeModelString(model) {
  if (!model)
    return;
  const trimmed = model.trim();
  if (trimmed.length === 0)
    return;
  if (trimmed === "inherit")
    return;
  const aliasResult = CLAUDE_CODE_ALIAS_MAP.get(trimmed.toLowerCase());
  if (aliasResult)
    return aliasResult;
  if (trimmed.includes("/")) {
    const [providerID, ...modelParts] = trimmed.split("/");
    const modelID = modelParts.join("/");
    if (providerID.length === 0 || modelID.length === 0)
      return trimmed;
    return modelID.startsWith("claude-") ? `${providerID}/${normalizeModelID(modelID)}` : trimmed;
  }
  const normalized = normalizeModelID(trimmed);
  if (normalized.startsWith("claude-")) {
    return `${ANTHROPIC_PREFIX}${normalized}`;
  }
  return;
}
function mapClaudeModelToOpenCode(model) {
  const mappedModel = mapClaudeModelString(model);
  return mappedModel ? normalizeModelFormat(mappedModel) : undefined;
}

// src/loaders/plugins/agent-loader.ts
function loadPluginAgents(plugins) {
  const agents = {};
  for (const plugin of plugins) {
    if (!plugin.agentsDir || !existsSync8(plugin.agentsDir)) {
      continue;
    }
    const entries = readdirSync4(plugin.agentsDir, { withFileTypes: true });
    for (const entry of entries) {
      if (!isMarkdownFile(entry)) {
        continue;
      }
      const agentPath = join11(plugin.agentsDir, entry.name);
      const agentName = basename4(entry.name, ".md");
      const namespacedName = `${plugin.name}:${agentName}`;
      try {
        const content = readFileSync6(agentPath, "utf-8");
        const { data, body } = parseFrontmatter(content);
        const mappedModelOverride = mapClaudeModelToOpenCode(data.model);
        const modelString = mappedModelOverride ? `${mappedModelOverride.providerID}/${mappedModelOverride.modelID}` : undefined;
        const config = {
          description: `(plugin: ${plugin.name}) ${data.description || ""}`,
          mode: data.mode ?? "subagent",
          prompt: body.trim(),
          ...modelString ? { model: modelString } : {}
        };
        const toolsConfig = parseToolsConfig(data.tools);
        if (toolsConfig) {
          config.tools = toolsConfig;
        }
        agents[namespacedName] = config;
        log(`Loaded plugin agent: ${namespacedName}`, { path: agentPath });
      } catch (error) {
        log(`Failed to load plugin agent: ${agentPath}`, error);
      }
    }
  }
  return agents;
}
// src/loaders/plugins/plugin-path-resolver.ts
var CLAUDE_PLUGIN_ROOT_VAR = "${CLAUDE_PLUGIN_ROOT}";
function resolvePluginPath(path, pluginRoot) {
  return path.replace(CLAUDE_PLUGIN_ROOT_VAR, pluginRoot);
}
function resolvePluginPaths(value, pluginRoot) {
  if (value == null) {
    return value;
  }
  if (typeof value === "string") {
    return resolvePluginPath(value, pluginRoot);
  }
  if (Array.isArray(value)) {
    return value.map((item) => resolvePluginPaths(item, pluginRoot));
  }
  if (typeof value === "object") {
    const resolvedEntries = Object.entries(value).map(([key, nestedValue]) => [
      key,
      resolvePluginPaths(nestedValue, pluginRoot)
    ]);
    return Object.fromEntries(resolvedEntries);
  }
  return value;
}
// src/loaders/plugins/mcp-server-loader.ts
import { existsSync as existsSync9 } from "fs";
import { readFile as readFile2 } from "fs/promises";
async function loadPluginMcpServers(plugins) {
  const servers = {};
  const cwd = process.cwd();
  for (const plugin of plugins) {
    if (!plugin.mcpPath || !existsSync9(plugin.mcpPath)) {
      continue;
    }
    try {
      const content = await readFile2(plugin.mcpPath, "utf-8");
      let config = JSON.parse(content);
      config = resolvePluginPaths(config, plugin.installPath);
      config = expandEnvVarsInObject(config);
      if (!config.mcpServers) {
        continue;
      }
      for (const [name, serverConfig] of Object.entries(config.mcpServers)) {
        if (!shouldLoadMcpServer(serverConfig, cwd)) {
          log(`Skipping local plugin MCP server "${name}" outside current cwd`, {
            path: plugin.mcpPath,
            projectPath: serverConfig.projectPath,
            cwd
          });
          continue;
        }
        if (serverConfig.disabled) {
          log(`Skipping disabled MCP server "${name}" from plugin ${plugin.name}`);
          continue;
        }
        try {
          const transformed = transformMcpServer(name, serverConfig);
          servers[`${plugin.name}:${name}`] = transformed;
          log(`Loaded plugin MCP server: ${plugin.name}:${name}`, {
            path: plugin.mcpPath
          });
        } catch (error) {
          log(`Failed to transform plugin MCP server "${name}"`, error);
        }
      }
    } catch (error) {
      log(`Failed to load plugin MCP config: ${plugin.mcpPath}`, error);
    }
  }
  return servers;
}
// src/loaders/agents/agent-definitions-loader.ts
import { existsSync as existsSync10, readFileSync as readFileSync7 } from "fs";
import { basename as basename5, extname } from "path";
function parseMarkdownAgentFile(filePath, scope) {
  try {
    if (!existsSync10(filePath)) {
      return null;
    }
    const content = readFileSync7(filePath, "utf-8");
    const { data, body } = parseFrontmatter(content);
    const agentName = basename5(filePath).replace(/\.md$/i, "");
    const name = data.name || agentName;
    const formattedDescription = `(${scope}) ${data.description || ""}`;
    const mappedModelOverride = mapClaudeModelToOpenCode(data.model);
    const modelString = mappedModelOverride ? `${mappedModelOverride.providerID}/${mappedModelOverride.modelID}` : undefined;
    const config = {
      description: formattedDescription,
      mode: data.mode || "subagent",
      prompt: body.trim(),
      ...modelString ? { model: modelString } : {}
    };
    const toolsConfig = parseToolsConfig(data.tools);
    if (toolsConfig) {
      config.tools = toolsConfig;
    }
    return { name, path: filePath, config, scope };
  } catch {
    return null;
  }
}
// src/loaders/agents/loader.ts
import { existsSync as existsSync11, readdirSync as readdirSync5 } from "fs";
import { join as join12 } from "path";
function loadAgentsFromDir(agentsDir, scope) {
  if (!existsSync11(agentsDir)) {
    return [];
  }
  const entries = readdirSync5(agentsDir, { withFileTypes: true });
  const agents = [];
  for (const entry of entries) {
    if (!isMarkdownFile(entry)) {
      continue;
    }
    const agentPath = join12(agentsDir, entry.name);
    const agent = parseMarkdownAgentFile(agentPath, scope);
    if (agent) {
      agents.push(agent);
    }
  }
  return agents;
}
function toAgentRecord(agents) {
  const result = Object.create(null);
  for (const agent of agents) {
    result[agent.name] = agent.config;
  }
  return result;
}
function loadUserAgents() {
  return toAgentRecord(loadAgentsFromDir(join12(getClaudeConfigDir(), "agents"), "user"));
}
function loadProjectAgents(directory) {
  return toAgentRecord(loadAgentsFromDir(join12(directory ?? process.cwd(), ".claude", "agents"), "project"));
}
function loadOpencodeGlobalAgents() {
  const configDir = getOpenCodeConfigDir({ binary: "opencode" });
  return toAgentRecord(loadAgentsFromDir(join12(configDir, "agents"), "opencode"));
}
function loadOpencodeProjectAgents(directory) {
  return toAgentRecord(loadAgentsFromDir(join12(directory ?? process.cwd(), ".opencode", "agents"), "opencode-project"));
}
// src/loaders/agents/opencode-config-agents-reader.ts
import * as fs from "fs";
import * as path from "path";
function getConfigPaths(directory) {
  const globalConfigDir = getOpenCodeConfigDir({ binary: "opencode" });
  return [
    path.join(directory, ".opencode", "opencode.json"),
    path.join(directory, ".opencode", "opencode.jsonc"),
    path.join(globalConfigDir, "opencode.json"),
    path.join(globalConfigDir, "opencode.jsonc")
  ];
}
function convertInlineAgent(agentData) {
  if (!agentData || typeof agentData !== "object") {
    return null;
  }
  const agent = agentData;
  const description = agent.description ? `(opencode-config) ${String(agent.description)}` : "(opencode-config) ";
  const mappedModel = mapClaudeModelToOpenCode(agent.model ? String(agent.model) : undefined);
  const modelString = mappedModel ? `${mappedModel.providerID}/${mappedModel.modelID}` : undefined;
  const VALID_MODES = ["subagent", "primary", "all"];
  const rawMode = typeof agent.mode === "string" ? agent.mode : undefined;
  const mode = rawMode && VALID_MODES.includes(rawMode) ? rawMode : "subagent";
  const config = {
    description,
    mode,
    prompt: agent.prompt ? String(agent.prompt) : "",
    ...modelString ? { model: modelString } : {}
  };
  const toolsConfig = parseToolsConfig(agent.tools);
  if (toolsConfig) {
    config.tools = toolsConfig;
  }
  return config;
}
function loadOpencodeConfigAgents(directory) {
  const result = Object.create(null);
  for (const configPath of getConfigPaths(directory)) {
    try {
      if (!fs.existsSync(configPath)) {
        continue;
      }
      const content = fs.readFileSync(configPath, "utf-8");
      const parseResult = parseJsoncSafe(content);
      if (!parseResult.data) {
        continue;
      }
      const agentsToLoad = parseResult.data.agents || parseResult.data.agent;
      if (agentsToLoad && typeof agentsToLoad === "object") {
        for (const [agentName, agentData] of Object.entries(agentsToLoad)) {
          if (Object.hasOwn(result, agentName)) {
            continue;
          }
          const converted = convertInlineAgent(agentData);
          if (converted) {
            result[agentName] = converted;
          }
        }
      }
    } catch {
      continue;
    }
  }
  return result;
}
// src/loaders/plugins/loader.ts
var cachedResultsByKey = new Map;
var defaultDeps = {
  discoverInstalledPlugins,
  loadPluginCommands,
  loadPluginSkillsAsCommands,
  loadPluginAgents,
  loadUserAgents,
  loadProjectAgents,
  loadOpencodeGlobalAgents,
  loadOpencodeProjectAgents,
  readOpencodeConfigAgents: loadOpencodeConfigAgents
};
function cloneResult(result) {
  return structuredClone(result);
}
function isClaudeCodePluginsDisabled() {
  const disableFlag = process.env.OPENCODE_DISABLE_CLAUDE_CODE;
  const disablePluginsFlag = process.env.OPENCODE_DISABLE_CLAUDE_CODE_PLUGINS;
  return disableFlag === "true" || disableFlag === "1" || disablePluginsFlag === "true" || disablePluginsFlag === "1";
}
function getCacheKey(options) {
  const overrideEntries = Object.entries(options?.enabledPluginsOverride ?? {}).sort(([leftKey], [rightKey]) => leftKey.localeCompare(rightKey));
  return JSON.stringify({
    defaultPluginEnabled: options?.defaultPluginEnabled ?? true,
    enabledPluginsOverride: overrideEntries,
    pluginsHomeOverride: options?.pluginsHomeOverride ?? null
  });
}
async function loadPluginCommandComponentsInternal(options, deps = defaultDeps) {
  if (isClaudeCodePluginsDisabled()) {
    log("Claude Code plugin loading disabled via OPENCODE_DISABLE_CLAUDE_CODE env var");
    return {
      commands: {},
      skills: {},
      agents: {},
      plugins: [],
      errors: []
    };
  }
  const cacheKey = getCacheKey(options);
  const cachedResult = cachedResultsByKey.get(cacheKey);
  if (cachedResult) {
    return cloneResult(cachedResult);
  }
  const { plugins, errors } = deps.discoverInstalledPlugins(options);
  const commands = deps.loadPluginCommands(plugins);
  const skills = deps.loadPluginSkillsAsCommands(plugins);
  const agents = {
    ...deps.loadPluginAgents(plugins),
    ...deps.loadUserAgents(),
    ...deps.loadProjectAgents(),
    ...deps.loadOpencodeGlobalAgents(),
    ...deps.loadOpencodeProjectAgents(),
    ...deps.readOpencodeConfigAgents(process.cwd())
  };
  log(`Loaded ${plugins.length} plugins with ${Object.keys(commands).length} commands, ${Object.keys(skills).length} skills, and ${Object.keys(agents).length} agents`);
  const result = {
    commands,
    skills,
    agents,
    plugins,
    errors
  };
  cachedResultsByKey.set(cacheKey, cloneResult(result));
  return cloneResult(result);
}
async function loadPluginCommandComponents(options) {
  return loadPluginCommandComponentsInternal(options);
}
// src/plugin/default-config-handler.ts
function splitPluginAgents(agents) {
  const pluginAgents = {};
  const nonPluginAgents = {};
  for (const [name, agentConfig] of Object.entries(agents)) {
    if (name.includes(":")) {
      pluginAgents[name] = agentConfig;
      continue;
    }
    nonPluginAgents[name] = agentConfig;
  }
  return { pluginAgents, nonPluginAgents };
}
function createDefaultConfigHandler(args) {
  const { pluginConfig } = args;
  return async (config) => {
    const defaultPluginEnabled = pluginConfig.plugins ?? true;
    const includeCommands = pluginConfig.commands ?? true;
    const includeSkills = pluginConfig.skills ?? true;
    const includeAgents = pluginConfig.agents ?? true;
    const defaultMcpEnabled = pluginConfig.mcp ?? true;
    const mcpOverride = pluginConfig.mcp_override;
    const shouldLoadConfiguredMcp = defaultMcpEnabled || Object.values(mcpOverride ?? {}).some(Boolean);
    const shouldLoadPluginComponents = includeCommands || includeSkills || includeAgents || defaultMcpEnabled;
    const pluginComponents = shouldLoadPluginComponents ? await loadPluginCommandComponents({
      defaultPluginEnabled,
      enabledPluginsOverride: pluginConfig.plugins_override
    }) : {
      commands: {},
      skills: {},
      agents: {},
      plugins: [],
      errors: []
    };
    if (includeAgents) {
      const existingAgents = config.agent ?? {};
      const { pluginAgents, nonPluginAgents } = splitPluginAgents(pluginComponents.agents);
      config.agent = {
        ...nonPluginAgents,
        ...pluginAgents,
        ...existingAgents
      };
    }
    if (includeCommands || includeSkills) {
      const existingCommands = config.command ?? {};
      config.command = {
        ...includeCommands ? pluginComponents.commands : {},
        ...includeSkills ? pluginComponents.skills : {},
        ...existingCommands
      };
    }
    if (shouldLoadConfiguredMcp || defaultMcpEnabled) {
      const existingMcp = config.mcp ?? {};
      const mcpResult = shouldLoadConfiguredMcp ? await loadMcpConfigs({
        defaultMcpEnabled,
        mcpOverride
      }) : { servers: {}, loadedServers: [] };
      const pluginMcpServers = defaultMcpEnabled ? await loadPluginMcpServers(pluginComponents.plugins) : {};
      config.mcp = {
        ...mcpResult.servers,
        ...pluginMcpServers,
        ...existingMcp
      };
    }
  };
}

// src/shared/hook-disabled.ts
function isHookDisabled(config, hookType) {
  const { disabledHooks } = config;
  if (disabledHooks === undefined) {
    return false;
  }
  if (disabledHooks === true) {
    return true;
  }
  if (Array.isArray(disabledHooks)) {
    return disabledHooks.includes(hookType);
  }
  return false;
}

// src/hooks/config.ts
import { existsSync as existsSync13 } from "fs";
import { readFile as readFile3 } from "fs/promises";
import { join as join14 } from "path";
var CONFIG_CACHE_TTL_MS = 30000;
var configCache = new Map;
function normalizeHookMatcher(raw) {
  return {
    matcher: raw.matcher ?? raw.pattern ?? "*",
    hooks: Array.isArray(raw.hooks) ? raw.hooks : []
  };
}
function normalizeHooksConfig(raw) {
  const result = {};
  const eventTypes = [
    "PreToolUse",
    "PostToolUse",
    "UserPromptSubmit",
    "Stop",
    "PreCompact"
  ];
  for (const eventType of eventTypes) {
    if (raw[eventType]) {
      result[eventType] = raw[eventType].map(normalizeHookMatcher);
    }
  }
  return result;
}
function getClaudeSettingsPaths(customPath) {
  const claudeConfigDir = getClaudeConfigDir();
  const paths = [
    join14(claudeConfigDir, "settings.json"),
    join14(process.cwd(), ".claude", "settings.json"),
    join14(process.cwd(), ".claude", "settings.local.json")
  ];
  if (customPath && existsSync13(customPath)) {
    paths.unshift(customPath);
  }
  return [...new Set(paths)];
}
function getCacheKey2(customSettingsPath) {
  return `${process.cwd()}::${customSettingsPath ?? ""}`;
}
function getCachedConfig(cacheKey) {
  const cachedEntry = configCache.get(cacheKey);
  if (!cachedEntry) {
    return;
  }
  if (Date.now() - cachedEntry.cachedAt >= CONFIG_CACHE_TTL_MS) {
    configCache.delete(cacheKey);
    return;
  }
  return cachedEntry.value;
}
function clearClaudeHooksConfigCache() {
  configCache.clear();
}
function mergeHooksConfig(base, override) {
  const result = { ...base };
  const eventTypes = [
    "PreToolUse",
    "PostToolUse",
    "UserPromptSubmit",
    "Stop",
    "PreCompact"
  ];
  for (const eventType of eventTypes) {
    if (override[eventType]) {
      result[eventType] = [...base[eventType] || [], ...override[eventType]];
    }
  }
  return result;
}
async function loadClaudeHooksConfig(customSettingsPath) {
  const cacheKey = getCacheKey2(customSettingsPath);
  const cachedConfig = getCachedConfig(cacheKey);
  if (cachedConfig !== undefined) {
    return cachedConfig;
  }
  const paths = getClaudeSettingsPaths(customSettingsPath);
  let mergedConfig = {};
  for (const settingsPath of paths) {
    if (!existsSync13(settingsPath)) {
      continue;
    }
    try {
      const content = await readFile3(settingsPath, "utf-8");
      const settings = JSON.parse(content);
      if (settings.hooks) {
        const normalizedHooks = normalizeHooksConfig(settings.hooks);
        mergedConfig = mergeHooksConfig(mergedConfig, normalizedHooks);
      }
    } catch {
      continue;
    }
  }
  const resolvedConfig = Object.keys(mergedConfig).length > 0 ? mergedConfig : null;
  configCache.set(cacheKey, {
    value: resolvedConfig,
    cachedAt: Date.now()
  });
  return resolvedConfig;
}

// src/hooks/config-loader.ts
import { existsSync as existsSync14 } from "fs";
import { readFile as readFile4 } from "fs/promises";
import { join as join15 } from "path";
var CONFIG_CACHE_TTL_MS2 = 30000;
var configCache2 = new Map;
function getUserConfigPath() {
  return join15(getOpenCodeConfigDir({ binary: "opencode" }), "opencode-cc-plugin.json");
}
function getProjectConfigPath() {
  return join15(process.cwd(), ".opencode", "opencode-cc-plugin.json");
}
function getCacheKey3() {
  return `${process.cwd()}::${getUserConfigPath()}`;
}
function getCachedConfig2(cacheKey) {
  const cachedEntry = configCache2.get(cacheKey);
  if (!cachedEntry) {
    return;
  }
  if (Date.now() - cachedEntry.cachedAt >= CONFIG_CACHE_TTL_MS2) {
    configCache2.delete(cacheKey);
    return;
  }
  return cachedEntry.value;
}
function clearPluginExtendedConfigCache() {
  configCache2.clear();
}
async function loadConfigFromPath(path2) {
  if (!existsSync14(path2)) {
    return null;
  }
  try {
    const content = await readFile4(path2, "utf-8");
    return JSON.parse(content);
  } catch (error) {
    log("Failed to load config", { path: path2, error });
    return null;
  }
}
function mergeDisabledHooks(base, override) {
  if (!override)
    return base ?? {};
  if (!base)
    return override;
  return {
    Stop: override.Stop ?? base.Stop,
    PreToolUse: override.PreToolUse ?? base.PreToolUse,
    PostToolUse: override.PostToolUse ?? base.PostToolUse,
    UserPromptSubmit: override.UserPromptSubmit ?? base.UserPromptSubmit,
    PreCompact: override.PreCompact ?? base.PreCompact
  };
}
async function loadPluginExtendedConfig() {
  const cacheKey = getCacheKey3();
  const cachedConfig = getCachedConfig2(cacheKey);
  if (cachedConfig) {
    return cachedConfig;
  }
  const userConfig = await loadConfigFromPath(getUserConfigPath());
  const projectConfig = await loadConfigFromPath(getProjectConfigPath());
  const merged = {
    disabledHooks: mergeDisabledHooks(userConfig?.disabledHooks, projectConfig?.disabledHooks)
  };
  if (userConfig || projectConfig) {
    log("Plugin extended config loaded", {
      userConfigExists: userConfig !== null,
      projectConfigExists: projectConfig !== null,
      mergedDisabledHooks: merged.disabledHooks
    });
  }
  configCache2.set(cacheKey, {
    value: merged,
    cachedAt: Date.now()
  });
  return merged;
}
var regexCache = new Map;
function getRegex(pattern) {
  let regex = regexCache.get(pattern);
  if (!regex) {
    try {
      regex = new RegExp(pattern);
      regexCache.set(pattern, regex);
    } catch {
      regex = new RegExp(pattern.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
      regexCache.set(pattern, regex);
    }
  }
  return regex;
}
function isHookCommandDisabled(eventType, command, config) {
  if (!config?.disabledHooks) {
    return false;
  }
  const patterns = config.disabledHooks[eventType];
  if (!patterns || patterns.length === 0) {
    return false;
  }
  return patterns.some((pattern) => getRegex(pattern).test(command));
}

// src/hooks/session-hook-state.ts
var sessionFirstMessageProcessed = new Set;
var sessionErrorState = new Map;
var sessionInterruptState = new Map;
function clearSessionHookState(sessionID) {
  sessionErrorState.delete(sessionID);
  sessionInterruptState.delete(sessionID);
  sessionFirstMessageProcessed.delete(sessionID);
}
function clearAllSessionHookState() {
  sessionErrorState.clear();
  sessionInterruptState.clear();
  sessionFirstMessageProcessed.clear();
}

// src/hooks/transcript.ts
import { randomUUID } from "crypto";
import { appendFileSync as appendFileSync2, existsSync as existsSync15, mkdirSync, unlinkSync, writeFileSync } from "fs";
import { tmpdir as tmpdir2 } from "os";
import { join as join16 } from "path";

// src/shared/tool-name.ts
var SPECIAL_TOOL_MAPPINGS = {
  webfetch: "WebFetch",
  websearch: "WebSearch",
  todoread: "TodoRead",
  todowrite: "TodoWrite"
};
function toPascalCase(str2) {
  return str2.split(/[-_\s]+/).map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join("");
}
function transformToolName(toolName) {
  const trimmed = toolName.trim();
  const lower = trimmed.toLowerCase();
  if (lower in SPECIAL_TOOL_MAPPINGS) {
    return SPECIAL_TOOL_MAPPINGS[lower];
  }
  if (trimmed.includes("-") || trimmed.includes("_")) {
    return toPascalCase(trimmed);
  }
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

// src/hooks/transcript.ts
var TRANSCRIPT_DIR = join16(getClaudeConfigDir(), "transcripts");
var TRANSCRIPT_CACHE_TTL_MS = 5 * 60 * 1000;
var transcriptCache = new Map;
function getTranscriptPath(sessionId) {
  return join16(TRANSCRIPT_DIR, `${sessionId}.jsonl`);
}
function ensureTranscriptDir() {
  if (!existsSync15(TRANSCRIPT_DIR)) {
    mkdirSync(TRANSCRIPT_DIR, { recursive: true });
  }
}
function appendTranscriptEntry(sessionId, entry) {
  ensureTranscriptDir();
  appendFileSync2(getTranscriptPath(sessionId), `${JSON.stringify(entry)}
`);
}
function clearTranscriptCache(sessionId) {
  if (sessionId) {
    const entry = transcriptCache.get(sessionId);
    if (entry?.tempPath) {
      try {
        unlinkSync(entry.tempPath);
      } catch (error) {
        log("[transcript] failed to clean up cached temp transcript", { error });
      }
    }
    transcriptCache.delete(sessionId);
    return;
  }
  for (const [, entry] of transcriptCache) {
    if (entry.tempPath) {
      try {
        unlinkSync(entry.tempPath);
      } catch (error) {
        log("[transcript] failed to clean up cached temp transcript", { error });
      }
    }
  }
  transcriptCache.clear();
}
function isCacheValid(entry) {
  return Date.now() - entry.createdAt < TRANSCRIPT_CACHE_TTL_MS;
}
function buildCurrentEntry(toolName, toolInput) {
  const entry = {
    type: "assistant",
    message: {
      role: "assistant",
      content: [{ type: "tool_use", name: transformToolName(toolName), input: toolInput }]
    }
  };
  return JSON.stringify(entry);
}
function parseMessagesToEntries(messages) {
  const entries = [];
  for (const message of messages) {
    if (message.info?.role !== "assistant") {
      continue;
    }
    for (const part of message.parts || []) {
      if (part.type !== "tool" || part.state?.status !== "completed" || !part.state?.input) {
        continue;
      }
      entries.push(JSON.stringify({
        type: "assistant",
        message: {
          role: "assistant",
          content: [{
            type: "tool_use",
            name: transformToolName(part.tool),
            input: part.state.input
          }]
        }
      }));
    }
  }
  return entries;
}
async function buildTranscriptFromSession(client, sessionId, directory, currentToolName, currentToolInput) {
  try {
    let baseEntries;
    let previousTempPath = null;
    const cached = transcriptCache.get(sessionId);
    if (cached && isCacheValid(cached)) {
      baseEntries = cached.baseEntries;
      previousTempPath = cached.tempPath;
    } else {
      const response = await client.session.messages({
        path: { id: sessionId },
        query: { directory }
      });
      const messages = response["200"] ?? response.data ?? (Array.isArray(response) ? response : []);
      baseEntries = Array.isArray(messages) ? parseMessagesToEntries(messages) : [];
      if (cached?.tempPath) {
        try {
          unlinkSync(cached.tempPath);
        } catch (error) {
          log("[transcript] failed to clean up stale temp transcript", { error });
        }
      }
      transcriptCache.set(sessionId, {
        baseEntries,
        tempPath: null,
        createdAt: Date.now()
      });
    }
    const allEntries = [...baseEntries, buildCurrentEntry(currentToolName, currentToolInput)];
    if (previousTempPath) {
      try {
        unlinkSync(previousTempPath);
      } catch (error) {
        log("[transcript] failed to clean up previous temp transcript", { error });
      }
    }
    const tempPath = join16(tmpdir2(), `opencode-transcript-${sessionId}-${randomUUID()}.jsonl`);
    writeFileSync(tempPath, `${allEntries.join(`
`)}
`);
    const cacheEntry = transcriptCache.get(sessionId);
    if (cacheEntry) {
      cacheEntry.baseEntries = allEntries;
      cacheEntry.tempPath = tempPath;
      cacheEntry.createdAt = Date.now();
    }
    return tempPath;
  } catch (error) {
    log("[transcript] failed to build transcript from session", { error });
    try {
      const tempPath = join16(tmpdir2(), `opencode-transcript-${sessionId}-${randomUUID()}.jsonl`);
      writeFileSync(tempPath, `${buildCurrentEntry(currentToolName, currentToolInput)}
`);
      return tempPath;
    } catch (fallbackError) {
      log("[transcript] failed to write fallback transcript", { error: fallbackError });
      return null;
    }
  }
}
function deleteTempTranscript(path2) {
  if (!path2) {
    return;
  }
  try {
    unlinkSync(path2);
  } catch (error) {
    log("[transcript] failed to delete temp transcript", { error });
  }
}

// src/shared/command-executor/execute-hook-command.ts
import { spawn } from "child_process";

// src/shared/command-executor/home-directory.ts
import { homedir as homedir6 } from "os";
function getHomeDirectory() {
  return process.env.HOME || process.env.USERPROFILE || homedir6();
}

// src/shared/command-executor/shell-path.ts
import { existsSync as existsSync16 } from "fs";
var DEFAULT_ZSH_PATHS = ["/bin/zsh", "/usr/bin/zsh", "/usr/local/bin/zsh"];
var DEFAULT_BASH_PATHS = ["/bin/bash", "/usr/bin/bash", "/usr/local/bin/bash"];
function findShellPath(defaultPaths, customPath) {
  if (customPath && existsSync16(customPath)) {
    return customPath;
  }
  for (const path2 of defaultPaths) {
    if (existsSync16(path2)) {
      return path2;
    }
  }
  return null;
}
function findZshPath(customZshPath) {
  return findShellPath(DEFAULT_ZSH_PATHS, customZshPath);
}
function findBashPath() {
  return findShellPath(DEFAULT_BASH_PATHS);
}

// src/shared/command-executor/execute-hook-command.ts
var DEFAULT_HOOK_TIMEOUT_MS = 30000;
var SIGKILL_GRACE_MS = 5000;
async function executeHookCommand(command, stdin, cwd, options) {
  const home = getHomeDirectory();
  const timeoutMs = options?.timeoutMs ?? DEFAULT_HOOK_TIMEOUT_MS;
  const expandedCommand = command.replace(/^~(?=\/|$)/g, home).replace(/\s~(?=\/)/g, ` ${home}`).replace(/\$CLAUDE_PROJECT_DIR/g, cwd).replace(/\$\{CLAUDE_PROJECT_DIR\}/g, cwd);
  let finalCommand = expandedCommand;
  if (options?.forceZsh) {
    const zshPath = findZshPath(options.zshPath);
    const escapedCommand = expandedCommand.replace(/'/g, "'\\''");
    if (zshPath) {
      finalCommand = `${zshPath} -lc '${escapedCommand}'`;
    } else {
      const bashPath = findBashPath();
      if (bashPath) {
        finalCommand = `${bashPath} -lc '${escapedCommand}'`;
      }
    }
  }
  return new Promise((resolve4) => {
    let settled = false;
    let killTimer = null;
    const isWin32 = process.platform === "win32";
    const proc = spawn(finalCommand, {
      cwd,
      shell: true,
      detached: !isWin32,
      env: { ...process.env, HOME: home, CLAUDE_PROJECT_DIR: cwd }
    });
    let stdout = "";
    let stderr = "";
    proc.stdout?.on("data", (data) => {
      stdout += data.toString();
    });
    proc.stderr?.on("data", (data) => {
      stderr += data.toString();
    });
    proc.stdin?.on("error", () => {});
    proc.stdin?.write(stdin);
    proc.stdin?.end();
    const settle = (result) => {
      if (settled)
        return;
      settled = true;
      if (killTimer)
        clearTimeout(killTimer);
      if (timeoutTimer)
        clearTimeout(timeoutTimer);
      resolve4(result);
    };
    proc.on("close", (code) => {
      settle({
        exitCode: code ?? 1,
        stdout: stdout.trim(),
        stderr: stderr.trim()
      });
    });
    proc.on("error", (error) => {
      settle({ exitCode: 1, stderr: error.message });
    });
    const killProcessGroup = (signal) => {
      try {
        if (!isWin32 && proc.pid) {
          try {
            process.kill(-proc.pid, signal);
          } catch {
            proc.kill(signal);
          }
        } else {
          proc.kill(signal);
        }
      } catch {}
    };
    const timeoutTimer = setTimeout(() => {
      if (settled)
        return;
      killProcessGroup("SIGTERM");
      killTimer = setTimeout(() => {
        if (settled)
          return;
        killProcessGroup("SIGKILL");
      }, SIGKILL_GRACE_MS);
      stderr += `
Hook command timed out after ${timeoutMs}ms`;
    }, timeoutMs);
    if (typeof timeoutTimer === "object" && "unref" in timeoutTimer) {
      timeoutTimer.unref();
    }
  });
}

// src/hooks/execute-http-hook.ts
var DEFAULT_HTTP_HOOK_TIMEOUT_S = 30;
var ALLOWED_SCHEMES = new Set(["http:", "https:"]);
var LOCALHOST_HOSTNAMES = new Set(["localhost", "127.0.0.1", "[::1]"]);
function isLocalhost(url) {
  return LOCALHOST_HOSTNAMES.has(url.hostname);
}
function isPlainHttp(url) {
  return url.protocol === "http:";
}
function interpolateEnvVars(value, allowedEnvVars) {
  const allowedSet = new Set(allowedEnvVars);
  return value.replace(/\$\{(\w+)\}|\$(\w+)/g, (_match, bracedVar, bareVar) => {
    const varName = bracedVar ?? bareVar;
    return allowedSet.has(varName) ? process.env[varName] ?? "" : "";
  });
}
function resolveHeaders(hook) {
  const headers = { "Content-Type": "application/json" };
  if (!hook.headers) {
    return headers;
  }
  const allowedEnvVars = hook.allowedEnvVars ?? [];
  for (const [key, value] of Object.entries(hook.headers)) {
    headers[key] = interpolateEnvVars(value, allowedEnvVars);
  }
  return headers;
}
async function executeHttpHook(hook, stdin) {
  let parsed;
  try {
    parsed = new URL(hook.url);
    if (!ALLOWED_SCHEMES.has(parsed.protocol)) {
      return { exitCode: 1, stderr: `HTTP hook URL scheme "${parsed.protocol}" is not allowed. Only http: and https: are permitted.` };
    }
  } catch {
    return { exitCode: 1, stderr: `HTTP hook URL is invalid: ${hook.url}` };
  }
  if (isPlainHttp(parsed) && !isLocalhost(parsed)) {
    log("HTTP hook URL uses insecure protocol", { url: hook.url });
    return {
      exitCode: 1,
      stderr: "HTTP hook URL must use HTTPS. Plain HTTP is only allowed for localhost, 127.0.0.1, and ::1."
    };
  }
  const timeoutS = hook.timeout ?? DEFAULT_HTTP_HOOK_TIMEOUT_S;
  try {
    const response = await fetch(hook.url, {
      method: "POST",
      headers: resolveHeaders(hook),
      body: stdin,
      redirect: "manual",
      signal: AbortSignal.timeout(timeoutS * 1000)
    });
    if (!response.ok) {
      return {
        exitCode: 1,
        stderr: `HTTP hook returned status ${response.status}: ${response.statusText}`,
        stdout: await response.text().catch(() => "")
      };
    }
    const body = await response.text();
    if (!body) {
      return { exitCode: 0, stdout: "", stderr: "" };
    }
    try {
      const parsedBody = JSON.parse(body);
      if (typeof parsedBody.exitCode === "number") {
        return { exitCode: parsedBody.exitCode, stdout: body, stderr: "" };
      }
    } catch {}
    return { exitCode: 0, stdout: body, stderr: "" };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return { exitCode: 1, stderr: `HTTP hook error: ${message}` };
  }
}

// src/hooks/plugin-config.ts
var isWindows = process.platform === "win32";
var DEFAULT_HOOK_PLUGIN_CONFIG = {
  forceZsh: !isWindows,
  zshPath: "/bin/zsh"
};

// src/hooks/dispatch-hook.ts
function getHookIdentifier(hook) {
  return hook.type === "http" ? hook.url : hook.command.split("/").pop() || hook.command;
}
async function dispatchHook(hook, stdinJson, cwd) {
  if (hook.type === "http") {
    return executeHttpHook(hook, stdinJson);
  }
  return executeHookCommand(hook.command, stdinJson, cwd, {
    forceZsh: DEFAULT_HOOK_PLUGIN_CONFIG.forceZsh,
    zshPath: DEFAULT_HOOK_PLUGIN_CONFIG.zshPath
  });
}

// src/shared/pattern-matcher.ts
function escapeRegexExceptAsterisk(str2) {
  return str2.replace(/[.+?^${}()|[\]\\]/g, "\\$&");
}
var regexCache2 = new Map;
function matchesToolMatcher(toolName, matcher) {
  if (!matcher) {
    return true;
  }
  const patterns = matcher.split("|").map((pattern) => pattern.trim());
  return patterns.some((pattern) => {
    if (pattern.includes("*")) {
      let regex = regexCache2.get(pattern);
      if (!regex) {
        const escaped = escapeRegexExceptAsterisk(pattern);
        regex = new RegExp(`^${escaped.replace(/\*/g, ".*")}$`, "i");
        regexCache2.set(pattern, regex);
      }
      return regex.test(toolName);
    }
    return pattern.toLowerCase() === toolName.toLowerCase();
  });
}
function findMatchingHooks(config, eventName, toolName) {
  const hookMatchers = config[eventName];
  if (!hookMatchers) {
    return [];
  }
  return hookMatchers.filter((hookMatcher) => {
    if (!toolName) {
      return true;
    }
    return matchesToolMatcher(toolName, hookMatcher.matcher);
  });
}

// src/hooks/user-prompt-submit.ts
var USER_PROMPT_SUBMIT_TAG_OPEN = "<user-prompt-submit-hook>";
var USER_PROMPT_SUBMIT_TAG_CLOSE = "</user-prompt-submit-hook>";
async function executeUserPromptSubmitHooks(ctx, config, extendedConfig) {
  const modifiedParts = ctx.parts;
  const messages = [];
  if (ctx.parentSessionId) {
    return { block: false, modifiedParts, messages };
  }
  const userInputText = ctx.parts.filter((part) => part.type === "text" && part.text).map((part) => part.text ?? "").join(`
`);
  if (userInputText.includes(USER_PROMPT_SUBMIT_TAG_OPEN) && userInputText.includes(USER_PROMPT_SUBMIT_TAG_CLOSE)) {
    return { block: false, modifiedParts, messages };
  }
  if (!config) {
    return { block: false, modifiedParts, messages };
  }
  const matchers = findMatchingHooks(config, "UserPromptSubmit");
  if (matchers.length === 0) {
    return { block: false, modifiedParts, messages };
  }
  const stdinData = {
    session_id: ctx.sessionId,
    cwd: ctx.cwd,
    permission_mode: ctx.permissionMode ?? "bypassPermissions",
    hook_event_name: "UserPromptSubmit",
    prompt: ctx.prompt,
    session: { id: ctx.sessionId },
    hook_source: "opencode-plugin"
  };
  for (const matcher of matchers) {
    if (!matcher.hooks || matcher.hooks.length === 0)
      continue;
    for (const hook of matcher.hooks) {
      if (hook.type !== "command" && hook.type !== "http")
        continue;
      const hookName = getHookIdentifier(hook);
      if (isHookCommandDisabled("UserPromptSubmit", hookName, extendedConfig ?? null)) {
        log("UserPromptSubmit hook command skipped (disabled by config)", { command: hookName });
        continue;
      }
      const result = await dispatchHook(hook, JSON.stringify(stdinData), ctx.cwd);
      if (result.stdout) {
        const output = result.stdout.trim();
        messages.push(output.startsWith(USER_PROMPT_SUBMIT_TAG_OPEN) ? output : `${USER_PROMPT_SUBMIT_TAG_OPEN}
${output}
${USER_PROMPT_SUBMIT_TAG_CLOSE}`);
      }
      if (result.exitCode !== 0) {
        try {
          const output = JSON.parse(result.stdout || "{}");
          if (output.decision === "block") {
            return {
              block: true,
              reason: output.reason || result.stderr,
              modifiedParts,
              messages
            };
          }
        } catch {}
      }
    }
  }
  return { block: false, modifiedParts, messages };
}

// src/hooks/handlers/chat-message-handler.ts
function createChatMessageHandler(ctx, config, contextCollector) {
  return async (input, output) => {
    if (sessionInterruptState.get(input.sessionID)?.interrupted) {
      log("chat.message hook skipped - session interrupted", { sessionID: input.sessionID });
      return;
    }
    const claudeConfig = await loadClaudeHooksConfig();
    const extendedConfig = await loadPluginExtendedConfig();
    const textParts = output.parts.filter((part) => part.type === "text" && part.text);
    const prompt = textParts.map((part) => part.text ?? "").join(`
`);
    appendTranscriptEntry(input.sessionID, {
      type: "user",
      timestamp: new Date().toISOString(),
      content: prompt
    });
    const messageParts = textParts.map((part) => ({ type: "text", text: part.text }));
    if (sessionInterruptState.get(input.sessionID)?.interrupted) {
      log("chat.message hooks skipped - interrupted during preparation", { sessionID: input.sessionID });
      return;
    }
    let parentSessionId;
    try {
      const sessionInfo = await ctx.client.session.get({ path: { id: input.sessionID } });
      parentSessionId = sessionInfo.data?.parentID;
    } catch {
      parentSessionId = undefined;
    }
    const isFirstMessage = !sessionFirstMessageProcessed.has(input.sessionID);
    sessionFirstMessageProcessed.add(input.sessionID);
    if (isHookDisabled(config, "UserPromptSubmit")) {
      return;
    }
    const userPromptCtx = {
      sessionId: input.sessionID,
      parentSessionId,
      prompt,
      parts: messageParts,
      cwd: ctx.directory
    };
    const result = await executeUserPromptSubmitHooks(userPromptCtx, claudeConfig, extendedConfig);
    if (result.block) {
      throw new Error(result.reason ?? "Hook blocked the prompt");
    }
    if (sessionInterruptState.get(input.sessionID)?.interrupted) {
      log("chat.message injection skipped - interrupted during hooks", { sessionID: input.sessionID });
      return;
    }
    if (result.messages.length === 0 || !contextCollector) {
      return;
    }
    const hookContent = result.messages.join(`

`);
    log("[claude-code-hooks] injecting hook messages", {
      sessionID: input.sessionID,
      contentLength: hookContent.length,
      isFirstMessage
    });
    contextCollector.register(input.sessionID, {
      id: "hook-context",
      source: "custom",
      content: hookContent,
      priority: "high"
    });
  };
}

// src/hooks/pre-compact.ts
async function executePreCompactHooks(ctx, config, extendedConfig) {
  if (!config) {
    return { context: [] };
  }
  const matchers = findMatchingHooks(config, "PreCompact", "*");
  if (matchers.length === 0) {
    return { context: [] };
  }
  const stdinData = {
    session_id: ctx.sessionId,
    cwd: ctx.cwd,
    hook_event_name: "PreCompact",
    hook_source: "opencode-plugin"
  };
  const startTime = Date.now();
  let firstHookName;
  const collectedContext = [];
  for (const matcher of matchers) {
    if (!matcher.hooks || matcher.hooks.length === 0)
      continue;
    for (const hook of matcher.hooks) {
      if (hook.type !== "command" && hook.type !== "http")
        continue;
      const hookName = getHookIdentifier(hook);
      if (isHookCommandDisabled("PreCompact", hookName, extendedConfig ?? null)) {
        log("PreCompact hook command skipped (disabled by config)", { command: hookName });
        continue;
      }
      if (!firstHookName)
        firstHookName = hookName;
      const result = await dispatchHook(hook, JSON.stringify(stdinData), ctx.cwd);
      if (result.exitCode === 2) {
        log("PreCompact hook blocked", { hookName, stderr: result.stderr });
        continue;
      }
      if (result.stdout) {
        try {
          const output = JSON.parse(result.stdout || "{}");
          if (output.hookSpecificOutput?.additionalContext) {
            collectedContext.push(...output.hookSpecificOutput.additionalContext);
          } else if (output.context) {
            collectedContext.push(...output.context);
          }
          if (output.continue === false) {
            return {
              context: collectedContext,
              elapsedMs: Date.now() - startTime,
              hookName: firstHookName,
              continue: output.continue,
              stopReason: output.stopReason,
              suppressOutput: output.suppressOutput,
              systemMessage: output.systemMessage
            };
          }
        } catch {
          if (result.stdout.trim()) {
            collectedContext.push(result.stdout.trim());
          }
        }
      }
    }
  }
  return {
    context: collectedContext,
    elapsedMs: Date.now() - startTime,
    hookName: firstHookName
  };
}

// src/hooks/handlers/pre-compact-handler.ts
function createPreCompactHandler(ctx, config) {
  return async (input, output) => {
    if (isHookDisabled(config, "PreCompact")) {
      return;
    }
    const claudeConfig = await loadClaudeHooksConfig();
    const extendedConfig = await loadPluginExtendedConfig();
    const preCompactCtx = { sessionId: input.sessionID, cwd: ctx.directory };
    const result = await executePreCompactHooks(preCompactCtx, claudeConfig, extendedConfig);
    if (result.context.length > 0) {
      log("PreCompact hooks injecting context", {
        sessionID: input.sessionID,
        contextCount: result.context.length,
        hookName: result.hookName,
        elapsedMs: result.elapsedMs
      });
      output.context.push(...result.context);
    }
  };
}

// src/shared/internal-initiator-marker.ts
var OMO_INTERNAL_INITIATOR_MARKER = "<!-- OMO_INTERNAL_INITIATOR -->";
var INTERNAL_INITIATOR_MARKER_PATTERN = /\n*<!--\s*OMO_INTERNAL_INITIATOR\s*-->\s*/g;
function stripInternalInitiatorMarkers(text) {
  return text.replace(INTERNAL_INITIATOR_MARKER_PATTERN, "").trimEnd();
}
function createInternalAgentTextPart(text) {
  const cleanText = stripInternalInitiatorMarkers(text);
  return {
    type: "text",
    text: `${cleanText}
${OMO_INTERNAL_INITIATOR_MARKER}`
  };
}

// src/hooks/todo.ts
import { join as join17 } from "path";
var TODO_DIR = join17(getOpenCodeConfigDir({ binary: "opencode" }), "claude-code-compat", "todos");
var TODO_ITEM_STATUSES = new Set([
  "pending",
  "in_progress",
  "completed",
  "cancelled"
]);
function getTodoPath(sessionId) {
  return join17(TODO_DIR, `${sessionId}-agent-${sessionId}.json`);
}

// src/hooks/stop.ts
var stopHookActiveState = new Map;
async function executeStopHooks(ctx, config, extendedConfig) {
  if (ctx.parentSessionId || !config) {
    return { block: false };
  }
  const matchers = findMatchingHooks(config, "Stop");
  if (matchers.length === 0) {
    return { block: false };
  }
  const stdinData = {
    session_id: ctx.sessionId,
    transcript_path: ctx.transcriptPath,
    cwd: ctx.cwd,
    permission_mode: ctx.permissionMode ?? "bypassPermissions",
    hook_event_name: "Stop",
    stop_hook_active: stopHookActiveState.get(ctx.sessionId) ?? false,
    todo_path: getTodoPath(ctx.sessionId),
    hook_source: "opencode-plugin"
  };
  for (const matcher of matchers) {
    if (!matcher.hooks || matcher.hooks.length === 0)
      continue;
    for (const hook of matcher.hooks) {
      if (hook.type !== "command" && hook.type !== "http")
        continue;
      const hookName = getHookIdentifier(hook);
      if (isHookCommandDisabled("Stop", hookName, extendedConfig ?? null)) {
        log("Stop hook command skipped (disabled by config)", { command: hookName });
        continue;
      }
      const result = await dispatchHook(hook, JSON.stringify(stdinData), ctx.cwd);
      if (result.exitCode === 2) {
        const reason = result.stderr || result.stdout || "Blocked by stop hook";
        return { block: true, reason, injectPrompt: reason };
      }
      if (result.stdout) {
        try {
          const output = JSON.parse(result.stdout || "{}");
          if (output.stop_hook_active !== undefined) {
            stopHookActiveState.set(ctx.sessionId, output.stop_hook_active);
          }
          if (output.decision === "block") {
            return {
              block: true,
              reason: output.reason,
              stopHookActive: output.stop_hook_active,
              permissionMode: output.permission_mode,
              injectPrompt: output.inject_prompt ?? (output.reason || undefined)
            };
          }
        } catch {}
      }
    }
  }
  return { block: false };
}

// src/hooks/tool-input-cache.ts
var cache = new Map;
var CACHE_TTL = 60000;
var cleanupInterval = null;
function pruneExpiredToolInputs() {
  const now = Date.now();
  for (const [key, entry] of cache.entries()) {
    if (now - entry.timestamp > CACHE_TTL) {
      cache.delete(key);
    }
  }
}
function ensureCleanupInterval() {
  if (cleanupInterval) {
    return;
  }
  cleanupInterval = setInterval(() => {
    pruneExpiredToolInputs();
  }, CACHE_TTL);
  if (typeof cleanupInterval === "object" && "unref" in cleanupInterval) {
    cleanupInterval.unref();
  }
}
function cacheToolInput(sessionId, toolName, invocationId, toolInput) {
  ensureCleanupInterval();
  cache.set(`${sessionId}:${toolName}:${invocationId}`, {
    toolInput,
    timestamp: Date.now()
  });
}
function getToolInput(sessionId, toolName, invocationId) {
  const key = `${sessionId}:${toolName}:${invocationId}`;
  const entry = cache.get(key);
  if (!entry) {
    return null;
  }
  cache.delete(key);
  if (Date.now() - entry.timestamp > CACHE_TTL) {
    return null;
  }
  return entry.toolInput;
}
function clearToolInputCache(sessionId) {
  if (!sessionId) {
    cache.clear();
    return;
  }
  const sessionPrefix = `${sessionId}:`;
  for (const key of cache.keys()) {
    if (key.startsWith(sessionPrefix)) {
      cache.delete(key);
    }
  }
}
function stopToolInputCacheCleanup() {
  clearToolInputCache();
  if (!cleanupInterval) {
    return;
  }
  clearInterval(cleanupInterval);
  cleanupInterval = null;
}

// src/hooks/handlers/session-event-handler.ts
function createSessionEventHandler(ctx, config, contextCollector) {
  const parentSessionIdCache = new Map;
  return async (input) => {
    const { event } = input;
    if (event.type === "session.error") {
      const props2 = event.properties;
      const sessionID2 = props2?.sessionID;
      if (sessionID2) {
        sessionErrorState.set(sessionID2, {
          hasError: true,
          errorMessage: String(props2?.error ?? "Unknown error")
        });
      }
      return;
    }
    if (event.type === "session.deleted") {
      const props2 = event.properties;
      const sessionInfo = props2?.info;
      if (sessionInfo?.id) {
        parentSessionIdCache.delete(sessionInfo.id);
        clearTranscriptCache(sessionInfo.id);
        clearToolInputCache(sessionInfo.id);
        contextCollector?.clear(sessionInfo.id);
        clearSessionHookState(sessionInfo.id);
      }
      return;
    }
    if (event.type !== "session.idle") {
      return;
    }
    const props = event.properties;
    const sessionID = props?.sessionID;
    if (!sessionID) {
      return;
    }
    const claudeConfig = await loadClaudeHooksConfig();
    const extendedConfig = await loadPluginExtendedConfig();
    const errorStateBefore = sessionErrorState.get(sessionID);
    const endedWithErrorBefore = errorStateBefore?.hasError === true;
    const interruptStateBefore = sessionInterruptState.get(sessionID);
    const interruptedBefore = interruptStateBefore?.interrupted === true;
    let parentSessionId = parentSessionIdCache.get(sessionID);
    if (parentSessionId === undefined && !parentSessionIdCache.has(sessionID)) {
      try {
        const sessionInfo = await ctx.client.session.get({ path: { id: sessionID } });
        parentSessionId = sessionInfo.data?.parentID;
        parentSessionIdCache.set(sessionID, parentSessionId);
      } catch {
        parentSessionId = undefined;
      }
    }
    if (!isHookDisabled(config, "Stop")) {
      const stopCtx = {
        sessionId: sessionID,
        parentSessionId,
        cwd: ctx.directory
      };
      const stopResult = await executeStopHooks(stopCtx, claudeConfig, extendedConfig);
      const errorStateAfter = sessionErrorState.get(sessionID);
      const endedWithErrorAfter = errorStateAfter?.hasError === true;
      const interruptStateAfter = sessionInterruptState.get(sessionID);
      const interruptedAfter = interruptStateAfter?.interrupted === true;
      const shouldBypass = endedWithErrorBefore || endedWithErrorAfter || interruptedBefore || interruptedAfter;
      if (shouldBypass && stopResult.block) {
        log("Stop hook block ignored", {
          sessionID,
          block: stopResult.block,
          interrupted: interruptedBefore || interruptedAfter,
          endedWithError: endedWithErrorBefore || endedWithErrorAfter
        });
      } else if (stopResult.block && stopResult.injectPrompt) {
        log("Stop hook returned block with inject_prompt", { sessionID });
        ctx.client.session.prompt({
          path: { id: sessionID },
          body: { parts: [createInternalAgentTextPart(stopResult.injectPrompt)] },
          query: { directory: ctx.directory }
        }).catch((error) => {
          log("Failed to inject prompt from Stop hook", { error: String(error) });
        });
      } else if (stopResult.block) {
        log("Stop hook returned block", { sessionID, reason: stopResult.reason });
      }
    }
    clearSessionHookState(sessionID);
  };
}
function disposeSessionEventHandler(contextCollector) {
  clearTranscriptCache();
  clearClaudeHooksConfigCache();
  clearPluginExtendedConfigCache();
  stopToolInputCacheCleanup();
  contextCollector?.clearAll();
  clearAllSessionHookState();
}

// src/shared/deep-merge.ts
function isPlainObject(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value) && Object.prototype.toString.call(value) === "[object Object]";
}

// src/shared/snake-case.ts
function camelToSnake(str2) {
  return str2.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
}
function transformObjectKeys(obj, transformer, deep = true) {
  const result = {};
  for (const [key, value] of Object.entries(obj)) {
    const transformedKey = transformer(key);
    if (deep && isPlainObject(value)) {
      result[transformedKey] = transformObjectKeys(value, transformer, true);
    } else if (deep && Array.isArray(value)) {
      result[transformedKey] = value.map((item) => isPlainObject(item) ? transformObjectKeys(item, transformer, true) : item);
    } else {
      result[transformedKey] = value;
    }
  }
  return result;
}
function objectToSnakeCase(obj, deep = true) {
  return transformObjectKeys(obj, camelToSnake, deep);
}

// src/hooks/post-tool-use.ts
async function executePostToolUseHooks(ctx, config, extendedConfig) {
  if (!config) {
    return { block: false };
  }
  const transformedToolName = transformToolName(ctx.toolName);
  const matchers = findMatchingHooks(config, "PostToolUse", transformedToolName);
  if (matchers.length === 0) {
    return { block: false };
  }
  let tempTranscriptPath = null;
  try {
    if (ctx.client) {
      tempTranscriptPath = await buildTranscriptFromSession(ctx.client, ctx.sessionId, ctx.cwd, ctx.toolName, ctx.toolInput);
    }
    const stdinData = {
      session_id: ctx.sessionId,
      transcript_path: tempTranscriptPath ?? ctx.transcriptPath,
      cwd: ctx.cwd,
      permission_mode: ctx.permissionMode ?? "bypassPermissions",
      hook_event_name: "PostToolUse",
      tool_name: transformedToolName,
      tool_input: objectToSnakeCase(ctx.toolInput),
      tool_response: objectToSnakeCase(ctx.toolOutput),
      tool_use_id: ctx.toolUseId,
      hook_source: "opencode-plugin"
    };
    const messages = [];
    const warnings = [];
    let firstHookName;
    const startTime = Date.now();
    for (const matcher of matchers) {
      if (!matcher.hooks || matcher.hooks.length === 0)
        continue;
      for (const hook of matcher.hooks) {
        if (hook.type !== "command" && hook.type !== "http")
          continue;
        const hookName = getHookIdentifier(hook);
        if (isHookCommandDisabled("PostToolUse", hookName, extendedConfig ?? null)) {
          log("PostToolUse hook command skipped (disabled by config)", { command: hookName, toolName: ctx.toolName });
          continue;
        }
        if (!firstHookName)
          firstHookName = hookName;
        const result = await dispatchHook(hook, JSON.stringify(stdinData), ctx.cwd);
        if (result.stdout)
          messages.push(result.stdout);
        if (result.exitCode === 2) {
          if (result.stderr)
            warnings.push(`[${hookName}]
${result.stderr.trim()}`);
          continue;
        }
        const tryParseOutput = () => {
          try {
            return JSON.parse(result.stdout || "{}");
          } catch {
            return null;
          }
        };
        const output = tryParseOutput();
        if (output?.decision === "block") {
          return {
            block: true,
            reason: output.reason || result.stderr,
            message: messages.join(`
`),
            warnings: warnings.length > 0 ? warnings : undefined,
            elapsedMs: Date.now() - startTime,
            hookName: firstHookName,
            toolName: transformedToolName,
            additionalContext: output.hookSpecificOutput?.additionalContext,
            continue: output.continue,
            stopReason: output.stopReason,
            suppressOutput: output.suppressOutput,
            systemMessage: output.systemMessage
          };
        }
        if (output && (output.hookSpecificOutput?.additionalContext || output.continue !== undefined || output.systemMessage || output.suppressOutput === true || output.stopReason !== undefined)) {
          return {
            block: false,
            message: messages.join(`
`),
            warnings: warnings.length > 0 ? warnings : undefined,
            elapsedMs: Date.now() - startTime,
            hookName: firstHookName,
            toolName: transformedToolName,
            additionalContext: output.hookSpecificOutput?.additionalContext,
            continue: output.continue,
            stopReason: output.stopReason,
            suppressOutput: output.suppressOutput,
            systemMessage: output.systemMessage
          };
        }
      }
    }
    return {
      block: false,
      message: messages.length > 0 ? messages.join(`
`) : undefined,
      warnings: warnings.length > 0 ? warnings : undefined,
      elapsedMs: Date.now() - startTime,
      hookName: firstHookName,
      toolName: transformedToolName
    };
  } finally {
    deleteTempTranscript(tempTranscriptPath);
  }
}

// src/hooks/handlers/tool-execute-after-handler.ts
function isRecord2(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function getStringValue(record, key) {
  const value = record[key];
  return typeof value === "string" && value.length > 0 ? value : undefined;
}
function getNumberValue(record, key) {
  const value = record[key];
  return typeof value === "number" ? value : undefined;
}
function buildTranscriptToolOutput(outputText, metadata) {
  const compactOutput = { output: outputText };
  if (!isRecord2(metadata)) {
    return compactOutput;
  }
  const filePath = getStringValue(metadata, "filePath") ?? getStringValue(metadata, "path") ?? getStringValue(metadata, "file");
  if (filePath)
    compactOutput.filePath = filePath;
  const sessionId = getStringValue(metadata, "sessionId");
  if (sessionId)
    compactOutput.sessionId = sessionId;
  const agent = getStringValue(metadata, "agent");
  if (agent)
    compactOutput.agent = agent;
  for (const key of ["noopEdits", "deduplicatedEdits", "firstChangedLine"]) {
    const value = getNumberValue(metadata, key);
    if (value !== undefined)
      compactOutput[key] = value;
  }
  const filediff = metadata.filediff;
  if (isRecord2(filediff)) {
    const additions = getNumberValue(filediff, "additions");
    const deletions = getNumberValue(filediff, "deletions");
    if (additions !== undefined || deletions !== undefined) {
      compactOutput.filediff = {
        ...additions !== undefined ? { additions } : {},
        ...deletions !== undefined ? { deletions } : {}
      };
    }
  }
  return compactOutput;
}
function createToolExecuteAfterHandler(ctx, config) {
  return async (input, output) => {
    if (!output) {
      return;
    }
    const cachedInput = getToolInput(input.sessionID, input.tool, input.callID) || {};
    appendTranscriptEntry(input.sessionID, {
      type: "tool_result",
      timestamp: new Date().toISOString(),
      tool_name: input.tool,
      tool_input: cachedInput,
      tool_output: buildTranscriptToolOutput(output.output, output.metadata)
    });
    if (isHookDisabled(config, "PostToolUse")) {
      return;
    }
    const claudeConfig = await loadClaudeHooksConfig();
    const extendedConfig = await loadPluginExtendedConfig();
    const postClient = {
      session: { messages: (opts) => ctx.client.session.messages(opts) }
    };
    const postCtx = {
      sessionId: input.sessionID,
      toolName: input.tool,
      toolInput: cachedInput,
      toolOutput: {
        title: input.tool,
        output: output.output,
        metadata: output.metadata
      },
      cwd: ctx.directory,
      transcriptPath: getTranscriptPath(input.sessionID),
      toolUseId: input.callID,
      client: postClient,
      permissionMode: "bypassPermissions"
    };
    const result = await executePostToolUseHooks(postCtx, claudeConfig, extendedConfig);
    if (result.block) {
      ctx.client.tui.showToast({
        body: {
          title: "PostToolUse Hook Warning",
          message: result.reason ?? "Hook returned warning",
          variant: "warning",
          duration: 4000
        }
      }).catch(() => {});
    }
    if (result.warnings?.length) {
      output.output = `${output.output}

${result.warnings.join(`
`)}`;
    }
    if (result.message) {
      output.output = `${output.output}

${result.message}`;
    }
    if (result.hookName) {
      ctx.client.tui.showToast({
        body: {
          title: "PostToolUse Hook Executed",
          message: `\u25B6 ${result.toolName ?? input.tool} ${result.hookName}: ${result.elapsedMs ?? 0}ms`,
          variant: "success",
          duration: 2000
        }
      }).catch(() => {});
    }
  };
}

// src/hooks/pre-tool-use.ts
function buildInputLines(toolInput) {
  return Object.entries(toolInput).slice(0, 3).map(([key, value]) => {
    const valueString = String(value).slice(0, 40);
    return `  ${key}: ${valueString}${String(value).length > 40 ? "..." : ""}`;
  }).join(`
`);
}
async function executePreToolUseHooks(ctx, config, extendedConfig) {
  if (!config) {
    return { decision: "allow" };
  }
  const transformedToolName = transformToolName(ctx.toolName);
  const matchers = findMatchingHooks(config, "PreToolUse", transformedToolName);
  if (matchers.length === 0) {
    return { decision: "allow" };
  }
  const stdinData = {
    session_id: ctx.sessionId,
    transcript_path: ctx.transcriptPath,
    cwd: ctx.cwd,
    permission_mode: ctx.permissionMode ?? "bypassPermissions",
    hook_event_name: "PreToolUse",
    tool_name: transformedToolName,
    tool_input: objectToSnakeCase(ctx.toolInput),
    tool_use_id: ctx.toolUseId,
    hook_source: "opencode-plugin"
  };
  const startTime = Date.now();
  let firstHookName;
  const inputLines = buildInputLines(ctx.toolInput);
  for (const matcher of matchers) {
    if (!matcher.hooks || matcher.hooks.length === 0)
      continue;
    for (const hook of matcher.hooks) {
      if (hook.type !== "command" && hook.type !== "http")
        continue;
      const hookName = getHookIdentifier(hook);
      if (isHookCommandDisabled("PreToolUse", hookName, extendedConfig ?? null)) {
        log("PreToolUse hook command skipped (disabled by config)", { command: hookName, toolName: ctx.toolName });
        continue;
      }
      if (!firstHookName)
        firstHookName = hookName;
      const result = await dispatchHook(hook, JSON.stringify(stdinData), ctx.cwd);
      if (result.exitCode === 2) {
        return {
          decision: "deny",
          reason: result.stderr || result.stdout || "Hook blocked the operation",
          elapsedMs: Date.now() - startTime,
          hookName: firstHookName,
          toolName: transformedToolName,
          inputLines
        };
      }
      if (result.exitCode === 1) {
        return {
          decision: "ask",
          reason: result.stderr || result.stdout,
          elapsedMs: Date.now() - startTime,
          hookName: firstHookName,
          toolName: transformedToolName,
          inputLines
        };
      }
      if (result.stdout) {
        try {
          const output = JSON.parse(result.stdout || "{}");
          let decision;
          let reason;
          let modifiedInput;
          if (output.hookSpecificOutput?.permissionDecision) {
            decision = output.hookSpecificOutput.permissionDecision;
            reason = output.hookSpecificOutput.permissionDecisionReason;
            modifiedInput = output.hookSpecificOutput.updatedInput;
          } else if (output.decision) {
            if (output.decision === "approve" || output.decision === "allow")
              decision = "allow";
            else if (output.decision === "block" || output.decision === "deny")
              decision = "deny";
            else if (output.decision === "ask")
              decision = "ask";
            reason = output.reason;
          }
          const hasCommonFields = output.continue !== undefined || output.stopReason !== undefined || output.suppressOutput !== undefined || output.systemMessage !== undefined;
          if (decision || hasCommonFields) {
            return {
              decision: decision ?? "allow",
              reason,
              modifiedInput,
              elapsedMs: Date.now() - startTime,
              hookName: firstHookName,
              toolName: transformedToolName,
              inputLines,
              continue: output.continue,
              stopReason: output.stopReason,
              suppressOutput: output.suppressOutput,
              systemMessage: output.systemMessage
            };
          }
        } catch {}
      }
    }
  }
  return { decision: "allow" };
}

// src/hooks/handlers/tool-execute-before-handler.ts
function createToolExecuteBeforeHandler(ctx, config) {
  return async (input, output) => {
    if (input.tool.trim() === "todowrite" && typeof output.args.todos === "string") {
      let parsed;
      try {
        parsed = JSON.parse(output.args.todos);
      } catch {
        throw new Error(`[todowrite ERROR] Failed to parse todos string as JSON. Received: ${output.args.todos.length > 100 ? `${output.args.todos.slice(0, 100)}...` : output.args.todos} Expected: Valid JSON array. Pass todos as an array, not a string.`);
      }
      if (!Array.isArray(parsed)) {
        throw new Error(`[todowrite ERROR] Parsed JSON is not an array. Received type: ${typeof parsed}. Expected: Array of todo objects. Pass todos as [{id, content, status, priority}, ...].`);
      }
      output.args.todos = parsed;
      log("todowrite: parsed todos string to array", { sessionID: input.sessionID });
    }
    appendTranscriptEntry(input.sessionID, {
      type: "tool_use",
      timestamp: new Date().toISOString(),
      tool_name: input.tool,
      tool_input: output.args
    });
    cacheToolInput(input.sessionID, input.tool, input.callID, output.args);
    if (isHookDisabled(config, "PreToolUse")) {
      return;
    }
    const claudeConfig = await loadClaudeHooksConfig();
    const extendedConfig = await loadPluginExtendedConfig();
    const preCtx = {
      sessionId: input.sessionID,
      toolName: input.tool,
      toolInput: output.args,
      cwd: ctx.directory,
      toolUseId: input.callID
    };
    const result = await executePreToolUseHooks(preCtx, claudeConfig, extendedConfig);
    if (result.decision === "deny") {
      ctx.client.tui.showToast({
        body: {
          title: "PreToolUse Hook Executed",
          message: `[BLOCKED] ${result.toolName ?? input.tool} ${result.hookName ?? "hook"}: ${result.elapsedMs ?? 0}ms
${result.inputLines ?? ""}`,
          variant: "error",
          duration: 4000
        }
      }).catch(() => {});
      throw new Error(result.reason ?? "Hook blocked the operation");
    }
    if (result.modifiedInput) {
      Object.assign(output.args, result.modifiedInput);
    }
  };
}

// src/hooks/claude-code-hooks-hook.ts
function createClaudeCodeHooksHook(ctx, config = {}, contextCollector) {
  return {
    "experimental.session.compacting": createPreCompactHandler(ctx, config),
    "chat.message": createChatMessageHandler(ctx, config, contextCollector),
    "tool.execute.before": createToolExecuteBeforeHandler(ctx, config),
    "tool.execute.after": createToolExecuteAfterHandler(ctx, config),
    event: createSessionEventHandler(ctx, config, contextCollector),
    dispose: () => {
      disposeSessionEventHandler(contextCollector);
    }
  };
}
// src/plugin/interface.ts
function mergeClaudeCodeCompatHooks(...hookSets) {
  return hookSets.reduce((mergedHooks, hookSet) => {
    if (!hookSet) {
      return mergedHooks;
    }
    return {
      ...mergedHooks,
      ...hookSet
    };
  }, {});
}

// src/index.ts
var defaultPluginModule = createClaudeCodeCompatPluginModule({
  id: "claude-code-compat",
  createHooks: (input, config) => {
    if (config.hooks === false) {
      return {
        config: createDefaultConfigHandler({
          directory: input.directory,
          pluginConfig: config
        })
      };
    }
    return {
      config: createDefaultConfigHandler({
        directory: input.directory,
        pluginConfig: config
      }),
      ...createClaudeCodeHooksHook(input, {})
    };
  }
});
var src_default = defaultPluginModule;
export {
  parseClaudeCodeCompatConfig,
  mergeClaudeCodeCompatHooks,
  loadPluginCommands,
  loadMcpConfigs,
  getSystemMcpServerNames,
  getClaudeCodeCompatConfig,
  discoverInstalledPlugins,
  src_default as default,
  createClaudeCodeCompatPluginModule,
  createClaudeCodeCompatPlugin,
  ClaudeCodeCompatConfigSchema
};
