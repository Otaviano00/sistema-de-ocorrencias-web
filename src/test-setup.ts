import {TestBed} from '@angular/core/testing';
import {afterEach} from 'vitest';

afterEach(() => TestBed.resetTestingModule());

// jsdom has no native modal dialog implementation.
if (!HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
    this.dispatchEvent(new Event('close'));
  };
}
