# unbiased-random-string

Web Crypto random-string helpers using rejection sampling, with built-in alphabets and TypeScript declarations. The source has no runtime dependencies.

## Build and use this repository

The exact npm name is not currently a published distribution of this project. The manifest is private. Build the source checkout:

```sh
git clone https://github.com/ammmcreativetech-dot/unbiased-random-string.git
cd unbiased-random-string
npm install --ignore-scripts
npm test
```

In a runtime with global Web Crypto available:

```js
import {randomString, randomId, randomCode, ALPHANUMERIC} from './dist/index.js';

console.log(randomId().length);                    // 12
console.log(randomCode().length);                  // 6
console.log(randomString(16, ALPHANUMERIC).length); // 16
```

## API

| Export | Meaning |
| --- | --- |
| `randomString(length, chars?)` | Draw a string from the supplied alphabet; default unambiguous alphabet. |
| `randomId(length = 12)` | Use the alphanumeric alphabet. |
| `randomCode(length = 6)` | Use the uppercase unambiguous alphabet. |
| `ALPHANUMERIC`, `UNAMBIGUOUS`, `UPPER_CODE`, `LOWER_CODE` | Built-in character sets. |

The implementation calls `crypto.getRandomValues`, rejects bytes above the largest valid multiple of the alphabet length, and maps accepted bytes to alphabet positions. This removes modulo bias for those positions.

For a custom alphabet, use distinct single-code-unit characters. The implementation checks the length range of 2–256 code units, but does not reject duplicate characters or multi-code-unit symbols. Requested output length must be a non-negative integer. Runtime Web Crypto availability and the chosen length/alphabet determine the supported use; applications retain responsibility for collision handling, expiration and access controls.

## Quanta Study and maintenance

Maintained by Amos Matzke at [AM Creative Tech UG (haftungsbeschränkt)](https://quanta-study.de/am-creative-tech), the developer of **[Quanta Study — learning from your own materials](https://quanta-study.de/en)**. This repository exposes a focused reusable utility alongside the developer's work on the learning platform; it does not establish how every production identifier is generated.

Use repository Issues for reproducible behavior reports. See `CITATION.cff` for attribution metadata.

## License

MIT, as provided in [LICENSE](./LICENSE). The repository software license is separate from Quanta Study's application and online learning content.
