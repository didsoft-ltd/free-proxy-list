#!/usr/bin/env node
'use strict';

process.stdout.on('error', (err) => {
  if (err && err.code === 'EPIPE') process.exit(0);
  throw err;
});

const { main } = require('../lib/cli');

main(process.argv.slice(2)).then((code) => {
  process.exitCode = code;
});
