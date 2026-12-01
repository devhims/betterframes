import assert from 'node:assert/strict';
import test from 'node:test';
import {componentName} from './component-name.ts';

test('a component id becomes its exported React name', () => {
  assert.equal(componentName('ripple-text-reveal'), 'RippleTextReveal');
});

test('an id starting with a digit still gives a valid identifier', () => {
  assert.equal(componentName('3d-laptop-product-reveal'), 'ThreeDLaptopProductReveal');
  assert.equal(componentName('3d-voxel-logo-assembly'), 'ThreeDVoxelLogoAssembly');
});

test('an id that cannot become an identifier stops the build', () => {
  assert.throws(() => componentName('bad_id'));
  assert.throws(() => componentName('a--b'));
});
