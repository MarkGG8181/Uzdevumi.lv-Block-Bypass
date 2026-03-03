// ==UserScript==
// @name         Uzdevumi.lv - Enable Text Selection & Right Click
// @namespace    http://tampermonkey.net/
// @version      2.0
// @description  Removes text selection blocking and restores context menu on Uzdevumi.lv
// @author       You
// @match        https://www.uzdevumi.lv/*
// @match        https://uzdevumi.lv/*
// @grant        none
// @run-at       document-start
// ==/UserScript==

(function() {
    'use strict';

    // Method 1: Block the anti-cheating script completely
    // Override Yk before it gets defined
    Object.defineProperty(window, 'Yk', {
        get: function() {
            return this._Yk;
        },
        set: function(value) {
            console.log('Yk being set:', value);
            if (value && value.antiCheating) {
                const originalInit = value.antiCheating.init;
                value.antiCheating.init = function(config) {
                    return null;
                };
            }
            this._Yk = value;
        },
        configurable: true
    });

    document.addEventListener('contextmenu', function(e) {
        e.stopPropagation();
        return true;
    }, true);

    document.addEventListener('selectstart', function(e) {
        e.stopPropagation();
        return true;
    }, true);

    document.addEventListener('mousedown', function(e) {
        e.stopPropagation();
        return true;
    }, true);

    document.addEventListener('mouseup', function(e) {
        e.stopPropagation();
        return true;
    }, true);

    function enableSelectionAndContextMenu() {
        const style = document.createElement('style');
        style.id = 'userscript-enable-selection';
        style.textContent = `
            *:not(input):not(textarea) {
                -webkit-user-select: text !important;
                -moz-user-select: text !important;
                -ms-user-select: text !important;
                user-select: text !important;
                -webkit-touch-callout: default !important;
            }
        `;
        document.head.appendChild(style);

        document.querySelectorAll('*').forEach(el => {
            if (el.style) {
                el.style.userSelect = '';
                el.style.webkitUserSelect = '';
                el.style.mozUserSelect = '';
                el.style.msUserSelect = '';
                el.style.webkitTouchCallout = '';
            }

            if (el.hasAttribute('oncontextmenu')) {
                el.removeAttribute('oncontextmenu');
            }
        });
    }

    const originalAddEventListener = EventTarget.prototype.addEventListener;
    EventTarget.prototype.addEventListener = function(type, listener, options) {
        if (type === 'contextmenu' || type === 'selectstart' || type === 'mousedown') {
            return;
        }
        return originalAddEventListener.call(this, type, listener, options);
    };

    function removeAntiCheatingScripts() {
        const scripts = document.querySelectorAll('script[src*="cheatProtection"]');
        scripts.forEach(script => {
            script.remove();
        });
    }

    if (document.documentElement) {
        enableSelectionAndContextMenu();
        removeAntiCheatingScripts();
    }

    document.addEventListener('DOMContentLoaded', function() {
        enableSelectionAndContextMenu();
        removeAntiCheatingScripts();
    });

    window.addEventListener('load', function() {
        enableSelectionAndContextMenu();
        removeAntiCheatingScripts();
    });

    const observer = new MutationObserver(function(mutations) {
        mutations.forEach(function(mutation) {
            // Check for added scripts
            if (mutation.addedNodes.length) {
                mutation.addedNodes.forEach(node => {
                    if (node.nodeName === 'SCRIPT' &&
                        node.src &&
                        node.src.includes('cheatProtection')) {
                        node.remove();
                    }
                });

                setTimeout(enableSelectionAndContextMenu, 50);
            }

            if (mutation.type === 'attributes') {
                if (mutation.attributeName === 'style' ||
                    mutation.attributeName === 'class' ||
                    mutation.attributeName === 'oncontextmenu') {
                    setTimeout(enableSelectionAndContextMenu, 10);
                }
            }
        });
    });

    observer.observe(document.documentElement, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['style', 'class', 'oncontextmenu']
    });

    console.log('Uzdevumi.lv unlocker script loaded');
})();
