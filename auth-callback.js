'use strict';

globalThis.QuantumCloud.completeSignIn().catch(error => {
  document.querySelector('#callback-status').textContent = error.message;
});
