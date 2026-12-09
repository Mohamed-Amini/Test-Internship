const name = '[a-z][a-z0-9]*(?:-[a-z0-9]+)*';
const bem = new RegExp(`^${name}(?:__${name})?(?:--${name})?$`);

export default {
  extends: ['stylelint-config-standard-scss'],
  rules: {
    'selector-class-pattern': [
      bem,
      {
        resolveNestedSelectors: true,
        message: (selector) => `Expected "${selector}" to follow BEM: block__element--modifier`,
      },
    ],
    'selector-max-id': 0,
    'selector-max-type': [0, { ignore: ['child', 'descendant', 'compounded'] }],
    'declaration-no-important': true,
    'max-nesting-depth': [3, { ignoreAtRules: ['include', 'media', 'supports'] }],
    'scss/no-global-function-names': true,
    'scss/at-mixin-pattern': '^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$',
  },
  overrides: [
    {
      files: ['src/styles/base/**/*.scss'],
      rules: { 'selector-max-type': null },
    },
    {
      files: ['src/styles/abstracts/_tokens.scss'],
      rules: { 'scss/dollar-variable-empty-line-before': null },
    },
  ],
};
