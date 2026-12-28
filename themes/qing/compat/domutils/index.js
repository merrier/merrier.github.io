// cheerio-select and css-select still expect the node guards exported by domutils 3.
const { isTag, isText, isComment, isDocument, isCDATA } = require('domhandler');
module.exports = { ...require('domutils-next'), isTag, isText, isComment, isDocument, isCDATA };
